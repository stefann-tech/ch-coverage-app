// Map initialization and layer management.
// The layer factories are also used by export.js for the image of the whole map.

import {
  RESOLUTIONS,
  EXTENT,
  PROJECTION_CODE,
  PROJECTION_DEF,
  PIXELKARTE_CONFIG,
  COLORS,
  DEFAULT_COLOR_ID,
  LINE_LEVELS
} from './config.js';

// Global variables
export let map;
export let gridSource;
export let gridLayer;
export let selectedSquaresSource;
export let selectedSquaresLayer;

// Register projection
function setupProjection() {
  const olProj4 = ol.proj.proj4;
  proj4.defs(PROJECTION_CODE, PROJECTION_DEF);
  olProj4.register(proj4);

  const projection = ol.proj.get(PROJECTION_CODE);
  projection.setExtent(EXTENT);
  return projection;
}

// Creates the swisstopo base map layer (WMTS)
export function createBaseLayer(layerConfig = PIXELKARTE_CONFIG) {
  const matrixIds = RESOLUTIONS.map((_, i) => i.toString());

  return new ol.layer.Tile({
    source: new ol.source.WMTS({
      layer: layerConfig.serverLayerName,
      crossOrigin: "anonymous", // needed so the map can be saved as an image
      url:
        "https://wmts.geo.admin.ch/1.0.0/{Layer}/default/current/2056/{TileMatrix}/{TileCol}/{TileRow}.jpeg",
      projection: ol.proj.get(PROJECTION_CODE),
      matrixSet: "swissgrid",
      format: layerConfig.format,
      tileGrid: new ol.tilegrid.WMTS({
        origin: ol.extent.getTopLeft(EXTENT),
        extent: EXTENT,
        resolutions: RESOLUTIONS,
        matrixIds: matrixIds
      }),
      requestEncoding: "REST"
    })
  });
}

// Index of the line level (LINE_LEVELS in config.js) for a map resolution
export function getLineLevel(resolution) {
  const index = LINE_LEVELS.findIndex((level) => resolution <= level.maxResolution);
  return index === -1 ? LINE_LEVELS.length - 1 : index;
}

// Grid styles per line level (created once)
const gridStyles = LINE_LEVELS.map((level) => new ol.style.Style({
  stroke: new ol.style.Stroke({
    color: "rgb(0, 0, 139)", // dark blue
    width: level.grid
  })
}));

// Creates a grid layer for the given source.
// Each square is drawn as its own outline, so neighbouring squares share edges.
// The stroke is opaque and the transparency is set on the whole layer;
// that way shared edges do not look darker than outer edges.
// Line width and transparency depend on the zoom level (see LINE_LEVELS),
// unless a fixed line level is given (used for the image of the whole map).
export function createGridLayer(source, fixedLevel = null) {
  return new ol.layer.Vector({
    source: source,
    opacity: LINE_LEVELS[fixedLevel ?? 0].gridOpacity,
    style: (feature, resolution) => gridStyles[fixedLevel ?? getLineLevel(resolution)]
  });
}

// Precomputed styles per color ID and line level, so that no new style object
// has to be created on every render.
const squareStyles = {};
function getSquareStyle(colorId, lineLevel) {
  const key = colorId && COLORS[colorId] ? colorId : DEFAULT_COLOR_ID;
  const colorDef = COLORS[key];
  const cacheKey = `${key}-${lineLevel}`;

  if (!squareStyles[cacheKey]) {
    squareStyles[cacheKey] = new ol.style.Style({
      fill: new ol.style.Fill({
        color: colorDef.fill
      }),
      stroke: new ol.style.Stroke({
        color: colorDef.stroke,
        width: LINE_LEVELS[lineLevel].square
      })
    });
  }

  return squareStyles[cacheKey];
}

// Creates a layer for the colored squares of the given source.
// Style function instead of a fixed style: reads the color ID from the feature;
// the border width depends on the zoom level unless a fixed line level is given.
export function createSquaresLayer(source, fixedLevel = null) {
  return new ol.layer.Vector({
    source: source,
    style: (feature, resolution) =>
      getSquareStyle(feature.get('colorId'), fixedLevel ?? getLineLevel(resolution))
  });
}

// Initialize map
export function initMap() {
  const projection = setupProjection();

  gridSource = new ol.source.Vector();
  selectedSquaresSource = new ol.source.Vector();
  gridLayer = createGridLayer(gridSource);
  selectedSquaresLayer = createSquaresLayer(selectedSquaresSource);

  map = new ol.Map({
    target: "map",
    layers: [createBaseLayer(), gridLayer, selectedSquaresLayer],
    view: new ol.View({
      center: [2660000, 1190000],
      projection: projection,
      resolution: 10,
      extent: EXTENT
    })
  });

  // Grid transparency per zoom level (the layer opacity cannot be set in the style function)
  const view = map.getView();
  const updateGridOpacity = () => {
    gridLayer.setOpacity(LINE_LEVELS[getLineLevel(view.getResolution())].gridOpacity);
  };
  view.on('change:resolution', updateGridOpacity);
  updateGridOpacity();

  return map;
}
