// ui.js
// Side panel (desktop) / bottom sheet (mobile) and all pop-ups.
//
// The panel is rebuilt from HTML templates whenever something changes (renderPanel).
// Clicks are handled in one place via data-action attributes.
// Styling lives in style.css, texts in i18n.js.
//
// Draft / scenario:
// - Draft (no active scenario): not saved; the square size can be changed freely.
// - Scenario (active): every change is saved automatically; the square size is fixed.

import {
    saveScenario, getActiveScenarioName, listScenarioSummaries, loadScenario,
    deleteScenario, renameScenario, scenarioExists, closeScenario
} from './storage.js';
import {
    loadSquares, setCurrentColor, getCurrentColor, resetCurrentColor,
    selectedSquares, getSquaresAsArray, clearAllSquares
} from './selection.js';
import { getGridSize, setGridSize, filterSwissSquares, getSwissSquareCount } from './grid.js';
import { downloadScenario, getDownloadFileName, parseScenarioFile } from './fileio.js';
import { downloadMapImage, isImageExportBusy } from './export.js';
import { COLORS, GRID_SIZES, OWNER_PROFILE_URL } from './config.js';
import { t, getLanguage, setLanguage, LANGUAGES } from './i18n.js';

let panel = null;

// Which sections are open, and whether the mobile sheet is collapsed
const panelState = {
    open: { info: true, draw: true, manage: false, download: false },
    collapsed: window.matchMedia('(max-width: 700px)').matches
};

// ---------------------------------------------------------
// Small helpers
// ---------------------------------------------------------

// Escapes text for use inside HTML (scenario names are user input)
function esc(value) {
    return String(value).replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

const fmt = (n) => n.toLocaleString('de-CH');
const isDraft = () => !getActiveScenarioName();
const getSquareCount = () => Object.keys(selectedSquares).length;
const sizeText = (size) => `${size / 1000} km`;
const squaresText = (n) => (n === 1 ? t('squares1') : t('squaresN', { n: fmt(n) }));

// Icons (inline SVG, drawn in the current text color)
const ICON_PATHS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
    folder: '<path d="M3 6h6l2 2h10v11H3z"/>',
    pencil: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    file: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>',
    frame: '<path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>'
};

function icon(name) {
    return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[name]}</svg>`;
}

// ---------------------------------------------------------
// Panel
// ---------------------------------------------------------

export function createPanel() {
    panel = document.createElement('aside');
    panel.className = 'panel';
    panel.setAttribute('aria-label', t('menu'));
    document.body.appendChild(panel);

    // One click handler for all buttons in the panel
    panel.addEventListener('click', (e) => {
        const element = e.target.closest('[data-action]');
        if (!element || element.disabled) return;
        panelActions[element.dataset.action]?.(element);
    });

    // Remember which sections are open (the toggle event does not bubble, hence capture)
    panel.addEventListener('toggle', (e) => {
        const section = e.target.dataset?.sec;
        if (section) panelState.open[section] = e.target.open;
    }, true);

    renderPanel();
}

// Rebuilds the panel content (called after every change, also by main.js after a map click)
export function renderPanel() {
    if (!panel) return;

    panel.classList.toggle('collapsed', panelState.collapsed);
    panel.setAttribute('aria-label', t('menu'));
    panel.innerHTML =
        headerHtml() +
        '<div class="panel-body">' +
        sectionHtml('info', infoHtml()) +
        sectionHtml('draw', drawHtml()) +
        sectionHtml('manage', manageHtml(), true) +
        sectionHtml('download', downloadHtml(), true) +
        '</div>';
}

function sectionHtml(id, body, isList = false) {
    return `
        <details class="sec" data-sec="${id}" ${panelState.open[id] ? 'open' : ''}>
            <summary>${t('sec_' + id)}</summary>
            <div class="sec-body${isList ? ' list' : ''}">${body}</div>
        </details>`;
}

function headerHtml() {
    const status = isDraft()
        ? `<span class="dot warn"></span>${t('draft')}`
        : `<span class="dot ok"></span>${esc(getActiveScenarioName())}`;

    return `
        <div class="panel-head">
            <button class="sheet-toggle" data-action="sheet" aria-label="${t('menu')}"
                aria-expanded="${!panelState.collapsed}">
                <span class="grab"></span>
                <span class="sheet-summary">${status} · ${fmt(getSquareCount())} / ${fmt(getSwissSquareCount())}</span>
                <span class="chevron ${panelState.collapsed ? 'up' : 'down'}"></span>
            </button>
            <div class="head-top">
                <h1>${t('appTitle')}</h1>
                <div class="lang" role="group" aria-label="${t('language')}">
                    ${LANGUAGES.map((code) => `
                        <button data-action="lang" data-lang="${code}" class="${code === getLanguage() ? 'on' : ''}"
                            aria-pressed="${code === getLanguage()}">${code.toUpperCase()}</button>`).join('')}
                </div>
            </div>
            <div class="head-links">
                <button class="btn small" data-action="about">${t('about')}</button>
                <button class="btn small" data-action="howto">${t('howTo')}</button>
            </div>
        </div>`;
}

function infoHtml() {
    const name = getActiveScenarioName();
    const scenario = name
        ? `<span class="name" title="${esc(name)}">${esc(name)}</span>
           <button class="icon-btn" data-action="rename" title="${t('renameTitle')}"
               aria-label="${t('renameTitle')}">${icon('pencil')}</button>`
        : `<em class="muted">${t('draft')}</em>`;

    const status = name
        ? `<div class="status ok">✓ ${t('autoSaved')}</div>`
        : `<div class="status warn">⚠ ${t('notSaved')}</div>
           <button class="btn primary full" data-action="save">${icon('save')}${t('saveAs')}</button>`;

    return `
        <dl class="info">
            <dt>${t('scenario')}</dt><dd>${scenario}</dd>
            <dt>${t('squareSize')}</dt><dd>${sizeText(getGridSize())}</dd>
            <dt>${t('selSquares')}</dt><dd>${fmt(getSquareCount())} / ${fmt(getSwissSquareCount())}</dd>
        </dl>
        ${status}`;
}

function drawHtml() {
    let html = '';

    // The square size can only be chosen in a draft
    if (isDraft()) {
        html += `
            <div class="field-label">${t('squareSize')}</div>
            <div class="seg" role="group" aria-label="${t('squareSize')}">
                ${GRID_SIZES.map((size) => `
                    <button data-action="size" data-size="${size}"
                        class="${size === getGridSize() ? 'on' : ''}">${sizeText(size)}</button>`).join('')}
            </div>`;
    }

    // Color swatches look like a square on the map: fill color with a border in the stroke color
    html += `
        <div class="field-label">${t('color')}</div>
        <div class="colors">
            ${Object.keys(COLORS).map((id) => `
                <button class="color ${id === getCurrentColor() ? 'on' : ''}" data-action="color" data-color="${id}"
                    style="--fill: ${COLORS[id].fill}; --stroke: ${COLORS[id].stroke}"
                    title="${t('color_' + id)}" aria-label="${t('color_' + id)}"></button>`).join('')}
        </div>`;

    return html;
}

// A row in "Manage scenarios" / "Download"
function rowHtml(action, iconName, title, subtitle, extraClass = '', disabled = false) {
    return `
        <button class="row ${extraClass}" data-action="${action}" ${disabled ? 'disabled' : ''}>
            ${icon(iconName)}
            <span class="row-text">
                <span class="row-title">${title}</span>
                ${subtitle ? `<span class="row-sub">${subtitle}</span>` : ''}
            </span>
        </button>`;
}

function manageHtml() {
    const name = getActiveScenarioName();
    return (
        rowHtml('new', 'plus', t('newTitle'), t('newSub')) +
        (name ? '' : rowHtml('save', 'save', t('saveAs'), t('saveSub'))) +
        rowHtml('load', 'folder', t('load'), t('loadSub')) +
        (name ? rowHtml('rename', 'pencil', t('rename'), t('renameSub')) : '') +
        rowHtml('delete', 'trash', t('del'), name ? esc(name) : t('delSubDraft'), 'danger', !name)
    );
}

function downloadHtml() {
    return (
        rowHtml('download-whole', 'image', t('dlWhole'), t('dlWholeSub')) +
        rowHtml('download-visible', 'frame', t('dlVisible'), t('dlVisibleSub')) +
        rowHtml('download-json', 'file', t('dlJson'), t('dlJsonSub'))
    );
}

// ---------------------------------------------------------
// Panel actions (data-action="...")
// ---------------------------------------------------------

const panelActions = {
    lang: (element) => {
        setLanguage(element.dataset.lang);
        renderPanel();
    },
    sheet: () => {
        panelState.collapsed = !panelState.collapsed;
        renderPanel();
    },
    about: () => openIntroPopup(),
    howto: () => openTextPopup(t('howTo'), t('howToText')),
    save: () => openSavePopup(),
    rename: () => openRenamePopup(),
    new: () => startNewDraft(),
    load: () => openLoadPopup(),
    delete: () => openDeletePopup(),
    size: (element) => changeGridSize(Number(element.dataset.size)),
    color: (element) => {
        setCurrentColor(element.dataset.color);
        renderPanel();
    },
    'download-whole': () => downloadImage('whole'),
    'download-visible': () => downloadImage('visible'),
    'download-json': () => downloadJson()
};

// Shows the given squares on the map after switching scenarios
function showSquares(squares, gridSize) {
    setGridSize(gridSize); // must be set before the squares are drawn
    loadSquares(squares);
    resetCurrentColor();
    renderPanel();
}

// "New": leaves the active scenario (it stays saved) or discards the draft
function startNewDraft() {
    const run = () => {
        closeScenario();
        clearAllSquares();
        resetCurrentColor();
        renderPanel();
        showToast(t('newToast'));
    };

    // Only an unsaved draft with squares needs a confirmation
    if (isDraft() && getSquareCount() > 0) {
        openConfirmPopup(t('discardTitle'), t('discardText', { n: squaresText(getSquareCount()) }),
            t('discardOk'), run, true);
    } else {
        run();
    }
}

// Square size change in a draft (with confirmation if squares would be lost)
function changeGridSize(size) {
    if (size === getGridSize() || !isDraft()) return;

    const run = () => {
        clearAllSquares();
        setGridSize(size);
        renderPanel();
    };

    if (getSquareCount() > 0) {
        openConfirmPopup(t('changeSizeTitle'),
            t('changeSizeText', { size: sizeText(size), n: squaresText(getSquareCount()) }),
            t('changeOk'), run);
    } else {
        run();
    }
}

function downloadJson() {
    const name = getActiveScenarioName();

    if (!name && getSquareCount() === 0) {
        openTextPopup(t('sec_download'), `<p>${t('nothingToDownload')}</p>`);
        return;
    }

    downloadScenario(name, getSquaresAsArray(), getGridSize());
    showToast(t('downloadedToast', { file: getDownloadFileName(name) }));
}

// Map image (PNG): "whole" = all of Switzerland, "visible" = the current map section
async function downloadImage(kind) {
    if (isImageExportBusy()) return;

    const name = getActiveScenarioName();
    const count = getSquareCount();
    const date = new Date().toLocaleDateString('de-CH');

    showToast(t('imageBusy'), 0);
    try {
        const fileName = await downloadMapImage(kind, {
            scenarioName: name,
            gridSize: getGridSize(),
            footer: {
                title: name || t('draft'),
                details: `${squaresText(count)} / ${fmt(getSwissSquareCount())} · ${sizeText(getGridSize())}`,
                date: `${t('appTitle')} · ${date}`,
                attribution: t('imageAttribution')
            }
        });
        showToast(t('downloadedToast', { file: fileName }));
    } catch (e) {
        console.error('Map image could not be created:', e);
        showToast(t('imageError'));
    }
}

// ---------------------------------------------------------
// Pop-up frame shared by all pop-ups
// Returns { box, close }. Closes with Escape, a click on the dark background
// or a click on an element with data-close.
// ---------------------------------------------------------

function openPopup(html, extraClass = '') {
    const overlay = document.createElement('div');
    overlay.className = 'popup-overlay';
    overlay.innerHTML = `<div class="popup ${extraClass}" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(overlay);
    const box = overlay.firstElementChild;

    function onKeyDown(e) {
        if (e.key === 'Escape') close();
    }

    function close() {
        document.removeEventListener('keydown', onKeyDown);
        overlay.remove();
    }

    document.addEventListener('keydown', onKeyDown);
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay || e.target.closest('[data-close]')) close();
    });

    return { box, close };
}

// Buttons at the bottom of a pop-up: cancel (closes) and an optional main button
function popupButtonsHtml(okLabel, okClass = 'primary') {
    return `
        <div class="popup-actions">
            <button class="btn" data-close>${t('cancel')}</button>
            ${okLabel ? `<button class="btn ${okClass}" data-ok>${okLabel}</button>` : ''}
        </div>`;
}

// Pop-up with a title, text (HTML) and one button that closes it
// leftHtml: optional content on the left of the button row (e.g. a small link)
function openTextPopup(title, html, buttonLabel = t('ok'), leftHtml = '') {
    const popup = openPopup(`
        <h2>${title}</h2>
        <div class="prose">${html}</div>
        <div class="popup-actions${leftHtml ? ' spread' : ''}">
            ${leftHtml}
            <button class="btn primary" data-close>${buttonLabel}</button>
        </div>`, 'wide');
    popup.box.querySelector('[data-close]').focus();
    return popup;
}

// Intro: shown on every start (main.js) and via "About the app".
// The link to the owner's progress opens the shared view in a new tab.
export function openIntroPopup() {
    const privacyLink = `<a href="#" class="text-link small" data-privacy>${t('privacyTitle')}</a>`;
    const { box, close } = openTextPopup(t('appTitle'), t('aboutText'), t('start'), privacyLink);

    // The privacy notice replaces the intro (no pop-up on top of another pop-up)
    box.querySelector('[data-privacy]').onclick = (e) => {
        e.preventDefault();
        close();
        openTextPopup(t('privacyTitle'), t('privacyText', { url: OWNER_PROFILE_URL }));
    };
}

// Confirmation pop-up; onOk runs after the pop-up has closed
function openConfirmPopup(title, text, okLabel, onOk, danger = false) {
    const { box, close } = openPopup(`
        <h2>${title}</h2>
        <p>${text}</p>
        ${popupButtonsHtml(okLabel, danger ? 'danger' : 'primary')}`);

    box.querySelector('[data-ok]').onclick = () => {
        close();
        onOk();
    };
    box.querySelector('[data-close]').focus();
}

// Name input pop-up (save, rename, upload name conflict).
// onSubmit(name) returns an error text, or nothing on success.
function openNamePopup(title, introHtml, value, hintHtml, onSubmit) {
    const { box, close } = openPopup(`
        <h2>${title}</h2>
        ${introHtml}
        <label class="field-label" for="popup-name">${t('nameLabel')}</label>
        <input id="popup-name" class="input" type="text" autocomplete="off">
        ${hintHtml}
        <div class="error"></div>
        ${popupButtonsHtml(t('save'))}`);

    const input = box.querySelector('.input');
    const errorMsg = box.querySelector('.error');
    input.value = value;

    const submit = () => {
        const name = input.value.trim();
        if (!name) {
            errorMsg.textContent = t('enterName');
            return;
        }
        const error = onSubmit(name);
        if (error) {
            errorMsg.textContent = error;
        } else {
            close();
        }
    };

    box.querySelector('[data-ok]').onclick = submit;
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') submit();
    });
    input.focus();
    input.select();
}

// ---------------------------------------------------------
// Pop-ups: save, rename, delete
// ---------------------------------------------------------

function openSavePopup() {
    const hint = `<p class="muted small">${t('saveFixed', { size: sizeText(getGridSize()) })}</p>`;

    openNamePopup(t('saveTitle'), '', '', hint, (name) => {
        if (scenarioExists(name)) return t('nameExists', { name });

        const result = saveScenario(name, getSquaresAsArray(), getGridSize());
        if (!result.success) return result.error;

        renderPanel();
        showToast(t('savedToast', { name: result.name }));
    });
}

function openRenamePopup() {
    const activeName = getActiveScenarioName();
    if (!activeName) return;

    openNamePopup(t('renameTitle'), '', activeName, '', (name) => {
        if (name !== activeName && scenarioExists(name)) return t('nameExists', { name });

        const result = renameScenario(activeName, name);
        if (!result.success) return result.error;

        renderPanel();
    });
}

function openDeletePopup() {
    const activeName = getActiveScenarioName();
    if (!activeName) return;

    openConfirmPopup(t('deleteTitle'), t('deleteText', { name: esc(activeName) }), t('deleteOk'), () => {
        deleteScenario(activeName);
        clearAllSquares();
        resetCurrentColor();
        renderPanel();
        showToast(t('deletedToast'));
    }, true);
}

// ---------------------------------------------------------
// Pop-up: load a scenario from this browser or from a file (upload)
// ---------------------------------------------------------

function openLoadPopup() {
    const scenarios = listScenarioSummaries().sort((a, b) => a.name.localeCompare(b.name));
    const activeName = getActiveScenarioName();

    // Loading replaces an unsaved draft
    const draftWarning = !activeName && getSquareCount() > 0
        ? `<div class="status warn popup-status">${t('loadDiscardDraft', { n: squaresText(getSquareCount()) })}</div>`
        : '';

    const list = scenarios.length
        ? `<div class="pick-list">${scenarios.map((s, index) => `
            <button class="pick ${s.name === activeName ? 'on' : ''}" data-index="${index}">
                <span class="row-title">${esc(s.name)}</span>
                <span class="row-sub">${sizeText(s.gridSize)} · ${squaresText(s.squareCount)}</span>
            </button>`).join('')}</div>`
        : `<p class="muted">${t('loadNone')}</p>`;

    const { box, close } = openPopup(`
        <h2>${t('loadTitle')}</h2>
        ${draftWarning}
        <div class="field-label">${t('loadBrowser')}</div>
        ${list}
        <div class="field-label spaced">${t('loadOr')}</div>
        <input type="file" accept=".json,application/json" hidden>
        <button class="btn full" data-upload>${icon('upload')}${t('upload')}</button>
        <div class="error"></div>
        ${popupButtonsHtml(null)}`);

    const errorMsg = box.querySelector('.error');

    // Part 1: scenarios saved in this browser
    box.querySelectorAll('[data-index]').forEach((button) => {
        button.onclick = () => {
            const result = loadScenario(scenarios[Number(button.dataset.index)].name);
            if (!result.success) {
                errorMsg.textContent = result.error;
                return;
            }
            close();
            showSquares(result.squares, result.gridSize);
        };
    });

    // Part 2: upload from a file
    const fileInput = box.querySelector('input[type=file]');
    box.querySelector('[data-upload]').onclick = () => {
        errorMsg.textContent = '';
        fileInput.click();
    };

    fileInput.onchange = async () => {
        const file = fileInput.files[0];
        fileInput.value = ''; // allows choosing the same file again
        if (!file) return;

        let text;
        try {
            text = await file.text();
        } catch (e) {
            errorMsg.textContent = t('uploadReadError');
            return;
        }

        const parsed = parseScenarioFile(text, file.name);
        if (!parsed.success) {
            errorMsg.textContent = t(parsed.errorKey);
            return;
        }

        close();

        if (scenarioExists(parsed.name)) {
            openUploadNameConflictPopup(parsed);
        } else {
            saveUploadedScenario(parsed.name, parsed);
        }
    };
}

// Saves an uploaded scenario in the browser, makes it active and shows it.
// Returns an error text, or nothing on success.
function saveUploadedScenario(name, parsed) {
    // Squares outside Switzerland are not taken over
    const squares = filterSwissSquares(parsed.squares, parsed.gridSize);
    const result = saveScenario(name, squares, parsed.gridSize);
    if (!result.success) return result.error;

    showSquares(squares, parsed.gridSize);
    showToast(t('savedToast', { name: result.name }));
}

// Suggests a free name: "Name (2)", "Name (3)", ...
function suggestFreeName(baseName) {
    let number = 2;
    while (scenarioExists(`${baseName} (${number})`)) {
        number++;
    }
    return `${baseName} (${number})`;
}

function openUploadNameConflictPopup(parsed) {
    const intro = `<p>${t('conflictText', { name: esc(parsed.name) })}</p>`;

    openNamePopup(t('conflictTitle'), intro, suggestFreeName(parsed.name), '', (name) => {
        if (scenarioExists(name)) return t('nameExists', { name });
        return saveUploadedScenario(name, parsed);
    });
}

// ---------------------------------------------------------
// Toast: short message at the top that disappears by itself
// ---------------------------------------------------------

let toastTimer = null;

// duration in ms; 0 = stays until the next toast replaces it
function showToast(text, duration = 2600) {
    let toast = document.querySelector('.toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast';
        toast.setAttribute('role', 'status');
        document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    if (duration > 0) {
        toastTimer = setTimeout(() => toast.classList.remove('show'), duration);
    }
}
