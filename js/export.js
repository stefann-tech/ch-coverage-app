// export.js
// Download of the map as a PNG image (backlog #20):
// - "whole": all of Switzerland, rendered on a hidden second map at a fixed resolution
// - "visible": exactly what the map shows right now (in screen resolution)
// Below the map, a white band shows the scenario name, the number of squares,
// the date and the required "© swisstopo" attribution.

import { map, gridSource, selectedSquaresSource, createBaseLayer, createGridLayer, createSquaresLayer } from './map.js';
import { getSwissExtent } from './grid.js';
import { toSafeFileName, todayString } from './fileio.js';
import { PROJECTION_CODE, EXPORT_RESOLUTION, EXPORT_MARGIN, EXPORT_LINE_LEVEL } from './config.js';

const RENDER_TIMEOUT_MS = 60000;
const FONT = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif';

// Copies all layer canvases of a map into one canvas (as in the OpenLayers export example).
// ratio: output pixels per CSS pixel.
function composeMapCanvas(olMap, ratio) {
    const [width, height] = olMap.getSize();
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    olMap.getViewport().querySelectorAll('.ol-layer canvas, canvas.ol-layer').forEach((layerCanvas) => {
        if (layerCanvas.width === 0) return;

        // Layer transparency (e.g. the grid) is set on the layer element
        const opacity = layerCanvas.parentNode.style.opacity || layerCanvas.style.opacity;
        ctx.globalAlpha = opacity === '' ? 1 : Number(opacity);

        let matrix = null;
        const match = layerCanvas.style.transform.match(/^matrix\(([^(]*)\)$/);
        if (match) {
            matrix = match[1].split(',').map(Number);
        } else {
            matrix = [
                parseFloat(layerCanvas.style.width) / layerCanvas.width, 0, 0,
                parseFloat(layerCanvas.style.height) / layerCanvas.height, 0, 0
            ];
        }
        ctx.setTransform(...matrix.map((value) => value * ratio));
        ctx.drawImage(layerCanvas, 0, 0);
    });

    ctx.globalAlpha = 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    return canvas;
}

// Waits until the map has finished rendering (all tiles loaded), with a time limit
function whenRendered(olMap) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Rendering timed out')), RENDER_TIMEOUT_MS);
        olMap.once('rendercomplete', () => {
            clearTimeout(timer);
            resolve();
        });
        olMap.render();
    });
}

// Image of the visible section: the main map as it is shown right now
async function renderVisibleSection() {
    await whenRendered(map);
    return composeMapCanvas(map, window.devicePixelRatio || 1);
}

// Image of the whole map: a hidden second map showing all of Switzerland.
// It uses the same squares (same sources) but its own layers with fixed line widths.
async function renderWholeMap(gridSize) {
    const [minX, minY, maxX, maxY] = getSwissExtent(gridSize);
    const width = Math.round((maxX - minX + 2 * EXPORT_MARGIN) / EXPORT_RESOLUTION);
    const height = Math.round((maxY - minY + 2 * EXPORT_MARGIN) / EXPORT_RESOLUTION);

    // Outside the visible area, but with a real size so the map can render
    const container = document.createElement('div');
    container.style.cssText =
        `position: fixed; top: 0; left: ${-width - 100}px; width: ${width}px; height: ${height}px;`;
    document.body.appendChild(container);

    const exportMap = new ol.Map({
        target: container,
        pixelRatio: 1,
        controls: [],
        interactions: [],
        layers: [
            createBaseLayer(),
            createGridLayer(gridSource, EXPORT_LINE_LEVEL),
            createSquaresLayer(selectedSquaresSource, EXPORT_LINE_LEVEL)
        ],
        view: new ol.View({
            projection: ol.proj.get(PROJECTION_CODE),
            center: [(minX + maxX) / 2, (minY + maxY) / 2],
            resolution: EXPORT_RESOLUTION
        })
    });

    try {
        await whenRendered(exportMap);
        return composeMapCanvas(exportMap, 1);
    } finally {
        exportMap.setTarget(null);
        container.remove();
    }
}

// Adds the white band with title and attribution below the map image.
// info: { title, details, date, attribution } (texts already translated)
function addFooter(mapCanvas, info) {
    const scale = Math.max(1, mapCanvas.width / 1400);
    const bandHeight = Math.round(58 * scale);
    const padding = 16 * scale;

    const canvas = document.createElement('canvas');
    canvas.width = mapCanvas.width;
    canvas.height = mapCanvas.height + bandHeight;
    const ctx = canvas.getContext('2d');

    ctx.drawImage(mapCanvas, 0, 0);

    // White band with a thin line on top
    const top = mapCanvas.height;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, top, canvas.width, bandHeight);
    ctx.fillStyle = '#d9d9d9';
    ctx.fillRect(0, top, canvas.width, Math.max(1, Math.round(scale)));

    const line1 = top + 25 * scale;
    const line2 = top + 45 * scale;

    // Left: scenario name and number of squares
    ctx.textAlign = 'left';
    ctx.fillStyle = '#222222';
    ctx.font = `600 ${18 * scale}px ${FONT}`;
    ctx.fillText(info.title, padding, line1, canvas.width * 0.6);
    ctx.fillStyle = '#555555';
    ctx.font = `${13 * scale}px ${FONT}`;
    ctx.fillText(info.details, padding, line2, canvas.width * 0.6);

    // Right: app name with date, map attribution
    ctx.textAlign = 'right';
    ctx.fillStyle = '#555555';
    ctx.fillText(info.date, canvas.width - padding, line1);
    ctx.fillText(info.attribution, canvas.width - padding, line2);

    return canvas;
}

// Lets the browser download a canvas as PNG
function downloadCanvas(canvas, fileName) {
    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (!blob) {
                reject(new Error('Image could not be created'));
                return;
            }
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            resolve();
        }, 'image/png');
    });
}

let busy = false;

/**
 * Creates and downloads the map image.
 * kind: "whole" or "visible".
 * options: { scenarioName (or null), gridSize, footer: { title, details, date, attribution } }
 * Returns the file name. Throws an error if the image could not be created
 * or if another image is still being created.
 */
export async function downloadMapImage(kind, options) {
    if (busy) throw new Error('busy');
    busy = true;

    try {
        const mapCanvas = kind === 'whole'
            ? await renderWholeMap(options.gridSize)
            : await renderVisibleSection();

        const canvas = addFooter(mapCanvas, options.footer);
        const base = options.scenarioName ? toSafeFileName(options.scenarioName) : 'draft';
        const fileName = `${base}-${kind === 'whole' ? 'switzerland' : 'section'}-${todayString()}.png`;

        await downloadCanvas(canvas, fileName);
        return fileName;
    } finally {
        busy = false;
    }
}

export function isImageExportBusy() {
    return busy;
}
