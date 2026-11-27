// prototype.js
// Clickable prototype of the new panel (backlog #15 design, #18 mobile, #16 DE/EN)
// with the "Draft / New / Save" concept.
//
// Uses the real map, grid and square selection of the app.
// NOTHING is written to localStorage: "Save", "Rename" and "Delete" only change the
// prototype's state in memory. "Load" reads the scenarios saved in this browser (read-only).

import { initMap, map, gridLayer } from '../js/map.js';
import { updateGrid, setGridSize, getGridSize } from '../js/grid.js';
import {
  toggleSquare, clearAllSquares, loadSquares, selectedSquares,
  setCurrentColor, getCurrentColor, resetCurrentColor, getSquaresAsArray
} from '../js/selection.js';
import { downloadScenario } from '../js/fileio.js';
import { COLORS, GRID_SIZES, DEFAULT_GRID_SIZE } from '../js/config.js';
import { SWISS_SQUARES } from '../js/swiss-squares.js';

// Number of Swiss communes (swissBOUNDARIES3D, icc = CH)
const COMMUNE_COUNT = 2110;

// ---------------------------------------------------------
// Texts (DE / EN)
// ---------------------------------------------------------

const TEXTS = {
  en: {
    banner: 'Prototype – nothing is saved',
    about: 'About the app',
    howTo: 'How to use',
    sec_info: 'Information',
    sec_draw: 'Drawing',
    sec_manage: 'Manage scenarios',
    sec_download: 'Download',
    scenario: 'Scenario',
    draft: 'Draft',
    mode: 'Mode',
    grid: 'Grid',
    communes: 'Communes',
    selSquares: 'Selected squares',
    selCommunes: 'Selected communes',
    notSaved: 'Not saved',
    autoSaved: 'Saved automatically',
    saveAs: 'Save as scenario …',
    squareSize: 'Square size',
    color: 'Color',
    newTitle: 'New',
    newSub: 'Start an empty draft',
    saveSub: 'Keep your drawing under a name',
    load: 'Load scenario …',
    loadSub: 'From this browser or from a file',
    rename: 'Rename …',
    renameSub: 'Change the name of the active scenario',
    del: 'Delete active scenario',
    delSubDraft: 'No scenario is active',
    dlFull: 'Image of the whole map',
    dlFullSub: 'All of Switzerland, PNG',
    dlVisible: 'Image of the visible section',
    dlVisibleSub: 'What you see right now, PNG',
    dlJson: 'Scenario data',
    dlJsonSub: 'JSON file, to upload again later',
    cancel: 'Cancel',
    save: 'Save',
    ok: 'OK',
    nameLabel: 'Name of the scenario',
    enterName: 'Please enter a name.',
    saveTitle: 'Save as scenario',
    saveFixedGrid: 'After saving, every change in this scenario is saved automatically. The square size ({size}) cannot be changed.',
    saveFixedCommunes: 'After saving, every change in this scenario is saved automatically. The mode cannot be changed.',
    savedToast: 'Saved as "{name}"',
    renameTitle: 'Rename scenario',
    loadTitle: 'Load scenario',
    loadBrowser: 'Saved in this browser',
    loadNone: 'There are no saved scenarios in this browser yet.',
    loadOr: 'Or load a downloaded scenario file (.json)',
    upload: 'Upload from file …',
    deleteTitle: 'Delete scenario',
    deleteText: 'Do you really want to delete the scenario "{name}"? This cannot be undone.',
    deleteOk: 'Delete',
    deletedToast: 'Scenario deleted',
    discardTitle: 'Discard draft?',
    discardText: 'Your draft ({n}) is not saved and will be lost.',
    discardOk: 'Discard',
    newToast: 'New empty draft',
    changeTitle: 'Change setting?',
    changeText: 'Changing this removes your current drawing ({n}).',
    changeOk: 'Change',
    squaresN: '{n} squares',
    communeToast: 'Prototype: the commune borders come later (#19).',
    notYet: 'Prototype: not built yet ({nr}).',
    protoOnly: 'Prototype: changes are not saved.',
    progressToast: 'Prototype: opens your progress in a new tab (#9).',
    aboutTitle: 'Switzerland Coverage App',
    aboutText:
      '<p>Mark the parts of Switzerland you have visited – on a grid of squares ' +
      '(4 to 20 km) or by commune. Draw freely, save your map as a scenario, and download ' +
      'it as an image.</p>' +
      '<p>I built this app as a personal project. My own goal: <strong>visit every ' +
      '4 km square in Switzerland.</strong> ' +
      '<a href="#" class="text-link" data-progress>See my progress</a></p>',
    dontShow: 'Don\'t show again',
    start: 'Start',
    howToText:
      '<h3>Draw</h3><p>Click a square to color it, click again to remove it. ' +
      'Choose the color under "Drawing" first.</p>' +
      '<h3>Draft and scenario</h3><p>When you start, you are working on a <strong>draft</strong>. ' +
      'You can change the mode and the square size freely, but the draft is not saved.</p>' +
      '<p>A <strong>scenario</strong> is a saved map with a name. Click "Save as scenario" to keep ' +
      'your draft. From then on, every change is saved automatically. Mode and square size ' +
      'are fixed for a scenario.</p>' +
      '<h3>Manage</h3><p>"New" starts an empty draft. Load, rename or delete scenarios under ' +
      '"Manage scenarios".</p>' +
      '<h3>Where is my data?</h3><p>Scenarios are stored only in this browser on this device. ' +
      'Download them as a file to keep a copy or to move them to another device.</p>'
  },
  de: {
    banner: 'Prototyp – nichts wird gespeichert',
    about: 'Über die App',
    howTo: 'Anleitung',
    sec_info: 'Information',
    sec_draw: 'Zeichnen',
    sec_manage: 'Szenarien verwalten',
    sec_download: 'Herunterladen',
    scenario: 'Szenario',
    draft: 'Entwurf',
    mode: 'Modus',
    grid: 'Raster',
    communes: 'Gemeinden',
    selSquares: 'Ausgewählte Quadrate',
    selCommunes: 'Ausgewählte Gemeinden',
    notSaved: 'Nicht gespeichert',
    autoSaved: 'Wird automatisch gespeichert',
    saveAs: 'Als Szenario speichern …',
    squareSize: 'Quadratgrösse',
    color: 'Farbe',
    newTitle: 'Neu',
    newSub: 'Leeren Entwurf beginnen',
    saveSub: 'Zeichnung unter einem Namen behalten',
    load: 'Szenario laden …',
    loadSub: 'Aus diesem Browser oder aus einer Datei',
    rename: 'Umbenennen …',
    renameSub: 'Namen des aktiven Szenarios ändern',
    del: 'Aktives Szenario löschen',
    delSubDraft: 'Kein Szenario aktiv',
    dlFull: 'Bild der ganzen Karte',
    dlFullSub: 'Ganze Schweiz, PNG',
    dlVisible: 'Bild des sichtbaren Ausschnitts',
    dlVisibleSub: 'Was du gerade siehst, PNG',
    dlJson: 'Szenario-Daten',
    dlJsonSub: 'JSON-Datei, zum späteren Hochladen',
    cancel: 'Abbrechen',
    save: 'Speichern',
    ok: 'OK',
    nameLabel: 'Name des Szenarios',
    enterName: 'Bitte einen Namen eingeben.',
    saveTitle: 'Als Szenario speichern',
    saveFixedGrid: 'Nach dem Speichern wird jede Änderung in diesem Szenario automatisch gespeichert. Die Quadratgrösse ({size}) kann nicht geändert werden.',
    saveFixedCommunes: 'Nach dem Speichern wird jede Änderung in diesem Szenario automatisch gespeichert. Der Modus kann nicht geändert werden.',
    savedToast: 'Gespeichert als «{name}»',
    renameTitle: 'Szenario umbenennen',
    loadTitle: 'Szenario laden',
    loadBrowser: 'In diesem Browser gespeichert',
    loadNone: 'In diesem Browser sind noch keine Szenarien gespeichert.',
    loadOr: 'Oder eine heruntergeladene Szenario-Datei (.json) laden',
    upload: 'Aus Datei hochladen …',
    deleteTitle: 'Szenario löschen',
    deleteText: 'Möchtest du das Szenario «{name}» wirklich löschen? Das kann nicht rückgängig gemacht werden.',
    deleteOk: 'Löschen',
    deletedToast: 'Szenario gelöscht',
    discardTitle: 'Entwurf verwerfen?',
    discardText: 'Dein Entwurf ({n}) ist nicht gespeichert und geht verloren.',
    discardOk: 'Verwerfen',
    newToast: 'Neuer leerer Entwurf',
    changeTitle: 'Einstellung ändern?',
    changeText: 'Dadurch wird deine aktuelle Zeichnung entfernt ({n}).',
    changeOk: 'Ändern',
    squaresN: '{n} Quadrate',
    communeToast: 'Prototyp: Die Gemeindegrenzen kommen später (#19).',
    notYet: 'Prototyp: noch nicht gebaut ({nr}).',
    protoOnly: 'Prototyp: Änderungen werden nicht gespeichert.',
    progressToast: 'Prototyp: öffnet deinen Fortschritt in einem neuen Tab (#9).',
    aboutTitle: 'Switzerland Coverage App',
    aboutText:
      '<p>Markiere die Teile der Schweiz, die du besucht hast – auf einem Raster aus Quadraten ' +
      '(4 bis 20 km) oder nach Gemeinden. Zeichne frei, speichere deine Karte als Szenario ' +
      'und lade sie als Bild herunter.</p>' +
      '<p>Ich habe diese App als persönliches Projekt gebaut. Mein eigenes Ziel: <strong>jedes ' +
      '4-km-Quadrat der Schweiz besuchen.</strong> ' +
      '<a href="#" class="text-link" data-progress>Meinen Fortschritt ansehen</a></p>',
    dontShow: 'Nicht mehr anzeigen',
    start: 'Los geht\'s',
    howToText:
      '<h3>Zeichnen</h3><p>Klicke auf ein Quadrat, um es einzufärben, und nochmals, um es zu ' +
      'entfernen. Die Farbe wählst du vorher unter «Zeichnen».</p>' +
      '<h3>Entwurf und Szenario</h3><p>Zu Beginn arbeitest du an einem <strong>Entwurf</strong>. ' +
      'Modus und Quadratgrösse kannst du frei wechseln, aber der Entwurf wird nicht gespeichert.</p>' +
      '<p>Ein <strong>Szenario</strong> ist eine gespeicherte Karte mit Namen. Klicke auf «Als ' +
      'Szenario speichern», um deinen Entwurf zu behalten. Ab dann wird jede Änderung automatisch ' +
      'gespeichert. Modus und Quadratgrösse sind bei einem Szenario fest.</p>' +
      '<h3>Verwalten</h3><p>«Neu» beginnt einen leeren Entwurf. Unter «Szenarien verwalten» ' +
      'kannst du Szenarien laden, umbenennen oder löschen.</p>' +
      '<h3>Wo sind meine Daten?</h3><p>Szenarien werden nur in diesem Browser auf diesem Gerät ' +
      'gespeichert. Lade sie als Datei herunter, um eine Kopie zu behalten oder sie auf ein ' +
      'anderes Gerät zu bringen.</p>'
  }
};

// ---------------------------------------------------------
// State (prototype only, in memory)
// ---------------------------------------------------------

const state = {
  lang: (navigator.language || 'en').toLowerCase().startsWith('de') ? 'de' : 'en',
  name: null,             // null = draft
  mode: 'grid',           // 'grid' | 'communes'
  open: { info: true, draw: true, manage: false, download: false },
  collapsed: window.matchMedia('(max-width: 700px)').matches, // mobile: sheet starts collapsed
  hideIntro: false
};

function t(key, params = {}) {
  let text = TEXTS[state.lang][key] ?? TEXTS.en[key] ?? key;
  Object.keys(params).forEach((k) => { text = text.replaceAll(`{${k}}`, params[k]); });
  return text;
}

function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

const fmt = (n) => n.toLocaleString('de-CH');
const isDraft = () => !state.name;
const count = () => Object.keys(selectedSquares).length;
const total = () => state.mode === 'grid' ? (SWISS_SQUARES[getGridSize()] || []).length : COMMUNE_COUNT;
const sizeText = (size) => `${size / 1000} km`;
const modeText = () => state.mode === 'grid' ? `${t('grid')} · ${sizeText(getGridSize())}` : t('communes');

// ---------------------------------------------------------
// Icons (inline SVG, stroke = current text color)
// ---------------------------------------------------------

const ICON_PATHS = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
  folder: '<path d="M3 6h6l2 2h10v11H3z"/>',
  pencil: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>',
  frame: '<path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5"/>',
  file: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>'
};

function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[name]}</svg>`;
}

// ---------------------------------------------------------
// Panel rendering (the whole panel is rebuilt on every change)
// ---------------------------------------------------------

const panel = document.getElementById('panel');

function render() {
  document.documentElement.lang = state.lang;
  document.getElementById('proto-banner').textContent = t('banner');

  panel.classList.toggle('collapsed', state.collapsed);
  panel.innerHTML =
    headerHtml() +
    '<div class="panel-body">' +
    section('info', infoHtml()) +
    section('draw', drawHtml()) +
    section('manage', manageHtml(), true) +
    section('download', downloadHtml(), true) +
    '</div>';
}

function section(id, body, isList = false) {
  return `
    <details class="sec" data-sec="${id}" ${state.open[id] ? 'open' : ''}>
      <summary>${t('sec_' + id)}</summary>
      <div class="sec-body${isList ? ' list' : ''}">${body}</div>
    </details>`;
}

function headerHtml() {
  const status = isDraft()
    ? `<span class="dot warn"></span>${t('draft')}`
    : `<span class="dot ok"></span>${esc(state.name)}`;

  return `
    <div class="panel-head">
      <button class="sheet-toggle" data-action="sheet" aria-label="Menu">
        <span class="grab"></span>
        <span class="sheet-summary">${status} · ${fmt(count())} / ${fmt(total())}</span>
        <span class="chevron ${state.collapsed ? 'up' : 'down'}"></span>
      </button>
      <div class="head-top">
        <h1>Switzerland Coverage App</h1>
        <div class="lang" role="group" aria-label="Language">
          <button data-action="lang" data-lang="de" class="${state.lang === 'de' ? 'on' : ''}">DE</button>
          <button data-action="lang" data-lang="en" class="${state.lang === 'en' ? 'on' : ''}">EN</button>
        </div>
      </div>
      <div class="head-links">
        <button class="btn small" data-action="about">${t('about')}</button>
        <button class="btn small" data-action="howto">${t('howTo')}</button>
      </div>
    </div>`;
}

function infoHtml() {
  const scenario = isDraft()
    ? `<em class="muted">${t('draft')}</em>`
    : `<span class="name">${esc(state.name)}</span>
       <button class="icon-btn" data-action="rename" title="${t('rename')}" aria-label="${t('rename')}">${icon('pencil')}</button>`;

  const status = isDraft()
    ? `<div class="status warn">⚠ ${t('notSaved')}</div>
       <button class="btn primary full" data-action="save">${icon('save')}${t('saveAs')}</button>`
    : `<div class="status ok">✓ ${t('autoSaved')}</div>`;

  return `
    <dl class="info">
      <dt>${t('scenario')}</dt><dd>${scenario}</dd>
      <dt>${t('mode')}</dt><dd>${modeText()}</dd>
      <dt>${state.mode === 'grid' ? t('selSquares') : t('selCommunes')}</dt>
      <dd>${fmt(count())} / ${fmt(total())}</dd>
    </dl>
    ${status}`;
}

function drawHtml() {
  let html = '';

  // Mode and square size only in a draft
  if (isDraft()) {
    html += `
      <div class="field-label">${t('mode')}</div>
      <div class="seg">
        <button data-action="mode" data-mode="grid" class="${state.mode === 'grid' ? 'on' : ''}">${t('grid')}</button>
        <button data-action="mode" data-mode="communes" class="${state.mode === 'communes' ? 'on' : ''}">${t('communes')}</button>
      </div>`;

    if (state.mode === 'grid') {
      html += `
        <div class="field-label">${t('squareSize')}</div>
        <div class="seg">
          ${GRID_SIZES.map((size) => `
            <button data-action="size" data-size="${size}" class="${size === getGridSize() ? 'on' : ''}">${sizeText(size)}</button>`).join('')}
        </div>`;
    }
  }

  html += `
    <div class="field-label">${t('color')}</div>
    <div class="colors">
      ${Object.keys(COLORS).map((id) => `
        <button class="color ${id === getCurrentColor() ? 'on' : ''}" data-action="color" data-color="${id}"
          style="--fill: ${COLORS[id].fill}; --stroke: ${COLORS[id].stroke}" title="${COLORS[id].label}" aria-label="${COLORS[id].label}"></button>`).join('')}
    </div>`;

  return html;
}

function row(action, iconName, title, sub, extraClass = '', disabled = false) {
  return `
    <button class="row ${extraClass}" data-action="${action}" ${disabled ? 'disabled' : ''}>
      ${icon(iconName)}
      <span class="row-text">
        <span class="row-title">${title}</span>
        ${sub ? `<span class="row-sub">${sub}</span>` : ''}
      </span>
    </button>`;
}

function manageHtml() {
  return (
    row('new', 'plus', t('newTitle'), t('newSub')) +
    (isDraft() ? row('save', 'save', t('saveAs'), t('saveSub')) : '') +
    row('load', 'folder', t('load'), t('loadSub')) +
    (isDraft() ? '' : row('rename', 'pencil', t('rename'), t('renameSub'))) +
    row('delete', 'trash', t('del'), isDraft() ? t('delSubDraft') : esc(state.name), 'danger', isDraft())
  );
}

function downloadHtml() {
  return (
    row('dl-full', 'image', t('dlFull'), t('dlFullSub')) +
    row('dl-visible', 'frame', t('dlVisible'), t('dlVisibleSub')) +
    row('dl-json', 'file', t('dlJson'), t('dlJsonSub'))
  );
}

// ---------------------------------------------------------
// Actions
// ---------------------------------------------------------

const actions = {
  lang: (el) => { state.lang = el.dataset.lang; render(); },
  sheet: () => { state.collapsed = !state.collapsed; render(); },
  about: () => openAbout(),
  howto: () => openHowTo(),
  save: () => openNamePopup(t('saveTitle'), '', (name) => {
    state.name = name;
    toast(t('savedToast', { name }));
  }, true),
  rename: () => openNamePopup(t('renameTitle'), state.name, (name) => { state.name = name; }),
  new: () => doNew(),
  load: () => openLoad(),
  delete: () => openConfirm(t('deleteTitle'), t('deleteText', { name: esc(state.name) }), t('deleteOk'), () => {
    clearAllSquares();
    state.name = null;
    resetCurrentColor();
    toast(t('deletedToast'));
  }, true),
  mode: (el) => changeSetting(() => {
    state.mode = el.dataset.mode;
    gridLayer.setVisible(state.mode === 'grid');
    if (state.mode === 'communes') toast(t('communeToast'));
  }, el.dataset.mode === state.mode),
  size: (el) => {
    const size = Number(el.dataset.size);
    changeSetting(() => setGridSize(size), size === getGridSize());
  },
  color: (el) => { setCurrentColor(el.dataset.color); render(); },
  'dl-full': () => toast(t('notYet', { nr: '#20' })),
  'dl-visible': () => toast(t('notYet', { nr: '#20' })),
  'dl-json': () => downloadScenario(state.name, getSquaresAsArray(), getGridSize())
};

panel.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  actions[el.dataset.action]?.(el);
});

// Remember which sections are open (the toggle event does not bubble, hence capture)
panel.addEventListener('toggle', (e) => {
  const sec = e.target.dataset?.sec;
  if (sec) state.open[sec] = e.target.open;
}, true);

// Mode or size change in a draft: confirmation if the drawing would be lost
function changeSetting(apply, unchanged) {
  if (unchanged) return;
  const run = () => { clearAllSquares(); apply(); render(); };
  if (count() > 0) {
    openConfirm(t('changeTitle'), t('changeText', { n: t('squaresN', { n: fmt(count()) }) }), t('changeOk'), run);
  } else {
    run();
  }
}

function doNew() {
  const run = () => {
    clearAllSquares();
    state.name = null;
    resetCurrentColor();
    render();
    toast(t('newToast'));
  };
  // A scenario is saved anyway; only an unsaved draft with squares needs a confirmation
  if (isDraft() && count() > 0) {
    openConfirm(t('discardTitle'), t('discardText', { n: t('squaresN', { n: fmt(count()) }) }), t('discardOk'), run, true);
  } else {
    run();
  }
}

// ---------------------------------------------------------
// Pop-ups
// ---------------------------------------------------------

function openPopup(html, extraClass = '') {
  const overlay = document.createElement('div');
  overlay.className = 'popup-overlay';
  overlay.innerHTML = `<div class="popup ${extraClass}" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(overlay);
  const box = overlay.firstElementChild;

  const onKey = (e) => { if (e.key === 'Escape') close(); };
  function close() {
    document.removeEventListener('keydown', onKey);
    overlay.remove();
  }
  document.addEventListener('keydown', onKey);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || e.target.closest('[data-close]')) close();
  });

  return { box, close };
}

function openConfirm(title, text, okLabel, onOk, danger = false) {
  const { box, close } = openPopup(`
    <h2>${title}</h2>
    <p>${text}</p>
    <div class="popup-actions">
      <button class="btn" data-close>${t('cancel')}</button>
      <button class="btn ${danger ? 'danger' : 'primary'}" data-ok>${okLabel}</button>
    </div>`);
  box.querySelector('[data-ok]').onclick = () => { close(); onOk(); render(); };
  box.querySelector('[data-close]').focus();
}

// Name input for "Save as scenario" and "Rename"
function openNamePopup(title, value, onSave, showFixedHint = false) {
  const { box, close } = openPopup(`
    <h2>${title}</h2>
    <label class="field-label" for="p-name">${t('nameLabel')}</label>
    <input id="p-name" class="input" type="text" autocomplete="off">
    ${showFixedHint ? `<p class="muted small">${state.mode === 'grid'
      ? t('saveFixedGrid', { size: sizeText(getGridSize()) })
      : t('saveFixedCommunes')}</p>` : ''}
    <p class="small proto-note">${t('protoOnly')}</p>
    <div class="error"></div>
    <div class="popup-actions">
      <button class="btn" data-close>${t('cancel')}</button>
      <button class="btn primary" data-ok>${t('save')}</button>
    </div>`);

  const input = box.querySelector('input');
  input.value = value || '';
  const save = () => {
    const name = input.value.trim();
    if (!name) {
      box.querySelector('.error').textContent = t('enterName');
      return;
    }
    close();
    onSave(name);
    render();
  };
  box.querySelector('[data-ok]').onclick = save;
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
  input.focus();
  input.select();
}

// Reads the scenarios saved in this browser (read-only, never written)
function readStoredScenarios() {
  try {
    const data = JSON.parse(localStorage.getItem('swissGridScenarios'));
    return data && typeof data === 'object' ? data : {};
  } catch (e) {
    return {};
  }
}

function openLoad() {
  const stored = readStoredScenarios();
  const names = Object.keys(stored).sort((a, b) => a.localeCompare(b));

  const list = names.length
    ? `<div class="pick-list">${names.map((name, i) => {
        const s = stored[name];
        const size = s.gridSize || DEFAULT_GRID_SIZE;
        const n = Array.isArray(s.squares) ? s.squares.length : 0;
        return `<button class="pick" data-idx="${i}">
          <span class="row-title">${esc(name)}</span>
          <span class="row-sub">${t('grid')} · ${sizeText(size)} · ${t('squaresN', { n: fmt(n) })}</span>
        </button>`;
      }).join('')}</div>`
    : `<p class="muted">${t('loadNone')}</p>`;

  const { box, close } = openPopup(`
    <h2>${t('loadTitle')}</h2>
    <div class="field-label">${t('loadBrowser')}</div>
    ${list}
    <div class="field-label spaced">${t('loadOr')}</div>
    <button class="btn full" data-upload>${icon('upload')}${t('upload')}</button>
    <div class="popup-actions">
      <button class="btn" data-close>${t('cancel')}</button>
    </div>`);

  box.querySelectorAll('[data-idx]').forEach((button) => {
    button.onclick = () => {
      const name = names[Number(button.dataset.idx)];
      const s = stored[name];
      state.mode = 'grid';
      gridLayer.setVisible(true);
      setGridSize(s.gridSize || DEFAULT_GRID_SIZE);
      loadSquares(Array.isArray(s.squares) ? s.squares : []);
      resetCurrentColor();
      state.name = name;
      close();
      render();
    };
  });
  box.querySelector('[data-upload]').onclick = () => toast(t('notYet', { nr: 'upload' }));
}

function openAbout() {
  const { box, close } = openPopup(`
    <h2>${t('aboutTitle')}</h2>
    <div class="prose">${t('aboutText')}</div>
    <div class="popup-actions">
      <!-- "Don't show again" disabled for now (the intro is also opened via "About the app",
           where the option makes no sense). Kept in case we need it again:
      <label class="check"><input type="checkbox"> ${t('dontShow')}</label>
      -->
      <button class="btn primary" data-close>${t('start')}</button>
    </div>`, 'wide');
  // In the real app: a normal link to the shared scenario with target="_blank" (#9)
  box.querySelector('[data-progress]').onclick = (e) => {
    e.preventDefault();
    toast(t('progressToast'));
  };
  box.querySelector('[data-close]').focus();
  return close;
}

function openHowTo() {
  const { box } = openPopup(`
    <h2>${t('howTo')}</h2>
    <div class="prose">${t('howToText')}</div>
    <div class="popup-actions">
      <button class="btn primary" data-close>${t('ok')}</button>
    </div>`, 'wide');
  box.querySelector('[data-close]').focus();
}

// ---------------------------------------------------------
// Toast (short message at the top)
// ---------------------------------------------------------

let toastTimer = null;
function toast(text) {
  let el = document.querySelector('.toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

// ---------------------------------------------------------
// Start
// ---------------------------------------------------------

initMap();
updateGrid();
render();

map.on('click', (event) => {
  if (state.mode !== 'grid') return;
  const [x, y] = event.coordinate;
  if (toggleSquare(x, y)) render();
});

// Intro on every start (in the real app unless "Don't show again" was chosen)
openAbout();
