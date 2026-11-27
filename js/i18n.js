// i18n.js
// All texts shown in the panel and in the pop-ups.
// For now English only; German follows (backlog #16).
//
// Placeholders like {name} are replaced by t(). Texts may contain HTML,
// so values inserted into HTML must be escaped by the caller.

const TEXTS = {
  en: {
    appTitle: 'Swiss Grid App',
    menu: 'Menu',
    about: 'About the app',
    howTo: 'How to use',

    // Section bars
    sec_info: 'Information',
    sec_draw: 'Drawing',
    sec_manage: 'Manage scenarios',
    sec_download: 'Download',

    // Information
    scenario: 'Scenario',
    draft: 'Draft',
    squareSize: 'Square size',
    selSquares: 'Selected squares',
    notSaved: 'Not saved',
    autoSaved: 'Saved automatically',
    saveAs: 'Save as scenario …',

    // Drawing
    color: 'Color',

    // Manage scenarios
    newTitle: 'New',
    newSub: 'Start an empty draft',
    saveSub: 'Keep your drawing under a name',
    load: 'Load scenario …',
    loadSub: 'From this browser or from a file',
    rename: 'Rename …',
    renameSub: 'Change the name of the active scenario',
    del: 'Delete active scenario',
    delSubDraft: 'No scenario is active',

    // Download
    dlJson: 'Scenario data',
    dlJsonSub: 'JSON file, to upload again later',
    nothingToDownload: 'There is nothing to download yet. Color some squares or load a scenario first.',
    downloadedToast: 'Downloaded "{file}"',

    // General buttons
    cancel: 'Cancel',
    save: 'Save',
    ok: 'OK',

    // Squares
    squares1: '1 square',
    squaresN: '{n} squares',

    // Save / rename
    nameLabel: 'Name of the scenario',
    enterName: 'Please enter a name.',
    nameExists: 'A scenario named "{name}" already exists.',
    saveTitle: 'Save as scenario',
    saveFixed: 'After saving, every change in this scenario is saved automatically. ' +
      'The square size ({size}) cannot be changed.',
    savedToast: 'Saved as "{name}"',
    renameTitle: 'Rename scenario',

    // Load / upload
    loadTitle: 'Load scenario',
    loadBrowser: 'Saved in this browser',
    loadNone: 'There are no saved scenarios in this browser yet.',
    loadDiscardDraft: 'Your unsaved draft ({n}) will be replaced.',
    loadOr: 'Or load a downloaded scenario file (.json)',
    upload: 'Upload from file …',
    uploadReadError: 'The file could not be read.',
    conflictTitle: 'Name already exists',
    conflictText: 'A scenario named "{name}" already exists in this browser. ' +
      'Please choose a different name for the uploaded scenario.',

    // Delete / new / square size
    deleteTitle: 'Delete scenario',
    deleteText: 'Do you really want to delete the scenario "{name}"? This cannot be undone.',
    deleteOk: 'Delete',
    deletedToast: 'Scenario deleted',
    discardTitle: 'Discard draft?',
    discardText: 'Your draft ({n}) is not saved and will be lost.',
    discardOk: 'Discard',
    newToast: 'New empty draft',
    changeSizeTitle: 'Change square size?',
    changeSizeText: 'Changing the square size to {size} removes your current drawing ({n}).',
    changeOk: 'Change',

    // About / how to use (final texts follow with #13 / #14)
    aboutText:
      '<p>Mark the parts of Switzerland you have visited on a grid of squares (4 to 20 km). ' +
      'Draw freely, save your map as a scenario and download it as a file.</p>' +
      '<p>I built this app as a personal project. My own goal: <strong>visit every ' +
      '4 km square in Switzerland.</strong></p>',
    howToText:
      '<h3>Draw</h3><p>Click a square to color it, click again to remove it. ' +
      'Choose the color under "Drawing" first. Only squares that touch Switzerland are shown.</p>' +
      '<h3>Draft and scenario</h3><p>When you start, you are working on a <strong>draft</strong>. ' +
      'You can change the square size freely, but the draft is not saved.</p>' +
      '<p>A <strong>scenario</strong> is a saved map with a name. Click "Save as scenario" to keep ' +
      'your draft. From then on, every change is saved automatically. The square size is fixed ' +
      'for a scenario.</p>' +
      '<h3>Manage</h3><p>"New" starts an empty draft. Load, rename or delete scenarios under ' +
      '"Manage scenarios".</p>' +
      '<h3>Where is my data?</h3><p>Scenarios are stored only in this browser on this device. ' +
      'Download a scenario as a file to keep a copy or to move it to another device, and load it ' +
      'again with "Load scenario" → "Upload from file".</p>'
  }
};

let lang = 'en';

// Returns the text for a key, with {placeholders} replaced
export function t(key, params = {}) {
  let text = TEXTS[lang][key] ?? TEXTS.en[key] ?? key;
  Object.keys(params).forEach((name) => {
    text = text.replaceAll(`{${name}}`, params[name]);
  });
  return text;
}
