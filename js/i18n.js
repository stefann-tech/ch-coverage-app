// i18n.js
// All texts shown in the panel and in the pop-ups, in English and German.
//
// Language: on the first visit taken from the browser setting (German if the browser
// language is German, otherwise English); after a switch, the choice is remembered
// in localStorage under its own key (not inside the scenarios).
//
// Placeholders like {name} are replaced by t(). Texts may contain HTML,
// so values inserted into HTML must be escaped by the caller.

export const LANGUAGES = ['de', 'en'];

const LANGUAGE_KEY = 'swissGridLanguage';

const TEXTS = {
  en: {
    appTitle: 'CH Coverage App',
    menu: 'Menu',
    language: 'Language',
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
    color_col1: 'Red',
    color_col2: 'Dark red',
    color_col3: 'Grey',
    color_col4: 'Yellow',
    color_col5: 'Orange',
    color_col6: 'Blue',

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
    dlWhole: 'Image of the whole map',
    dlWholeSub: 'All of Switzerland, PNG',
    dlVisible: 'Image of the visible section',
    dlVisibleSub: 'What you see right now, PNG',
    imageBusy: 'Creating image …',
    imageError: 'The image could not be created. Please try again.',
    imageAttribution: 'Map: © swisstopo',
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
    fileNoJson: 'The file is not a valid scenario file (no valid JSON).',
    fileNoSquares: 'The file is not a valid scenario file (no squares found).',
    fileNewer: 'The file was created with a newer version of the app.',
    fileBadSize: 'The file uses an unsupported square size.',
    fileBadSquares: 'The file contains invalid squares.',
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

    // Read-only view of the owner's scenario (?view=shared)
    sharedTitle: 'Stefan Naef – my progress',
    sharedGoal: 'Goal: visit every 4 km square in Switzerland',
    sharedVisited: 'squares visited',
    sharedAsOf: 'As of {date}',
    sharedLoading: 'Loading …',
    sharedError: 'The progress could not be loaded. Please try again later.',

    // Privacy notice (opened from the intro)
    privacyTitle: 'Privacy',
    privacyText:
      '<p>When you use this app, the following applies:</p>' +
      '<ul>' +
      '<li>No accounts are created, there is no tracking and there are no cookies.</li>' +
      '<li>All data (selected areas, scenarios, language choice) stays in your browser only.</li>' +
      '<li>swisstopo, jsDelivr and GitHub see the IP address of visitors.</li>' +
      '<li>Contact: <a class="text-link" href="{url}" target="_blank" rel="noopener">GitHub profile</a></li>' +
      '</ul>',

    // About (intro on every start) / how to use
    start: 'Start',
    aboutText:
      '<p>Mark the parts of Switzerland you have visited on a grid of squares (4 to 20 km). ' +
      'Draw freely, save your map as a scenario and download it as an image.</p>' +
      '<h3>About the author</h3>' +
      '<p>My name is Stefan Naef, and I built this app as a personal project. My own goal: ' +
      '<strong>visit every 4 km square in Switzerland.</strong> ' +
      '<a class="text-link" href="?view=shared" target="_blank" rel="noopener">See my progress</a></p>',
    howToText:
      '<h3>Draw</h3><p>Click a square to color it, click again to remove it. ' +
      'Choose the color under "Drawing" first. Only squares that touch Switzerland are shown.</p>' +
      '<h3>Draft and scenario</h3><p>When you start, you are working on a <strong>draft</strong>. ' +
      'You can change the square size freely, but the draft is not saved.</p>' +
      '<p>A <strong>scenario</strong> is a saved map with a name. Click "Save as scenario" to keep ' +
      'your draft. From then on, every change is saved automatically. The square size is fixed ' +
      'for a scenario.</p>' +
      '<h3>Manage scenarios</h3><p>"New" starts an empty draft. You can also load, rename or ' +
      'delete saved scenarios here.</p>' +
      '<h3>Download</h3><p>Save the map as an image (PNG): either all of Switzerland or the section ' +
      'you see right now.</p>' +
      '<h3>Where is my data?</h3><p>Scenarios are stored only in this browser on this device. ' +
      'Download a scenario as a file to keep a copy or to move it to another device, and load it ' +
      'again with "Load scenario" → "Upload from file".</p>'
  },

  de: {
    appTitle: 'CH Coverage App',
    menu: 'Menü',
    language: 'Sprache',
    about: 'Über die App',
    howTo: 'Anleitung',

    // Section bars
    sec_info: 'Information',
    sec_draw: 'Zeichnen',
    sec_manage: 'Szenarien verwalten',
    sec_download: 'Herunterladen',

    // Information
    scenario: 'Szenario',
    draft: 'Entwurf',
    squareSize: 'Quadratgrösse',
    selSquares: 'Ausgewählte Quadrate',
    notSaved: 'Nicht gespeichert',
    autoSaved: 'Wird automatisch gespeichert',
    saveAs: 'Als Szenario speichern …',

    // Drawing
    color: 'Farbe',
    color_col1: 'Rot',
    color_col2: 'Dunkelrot',
    color_col3: 'Grau',
    color_col4: 'Gelb',
    color_col5: 'Orange',
    color_col6: 'Blau',

    // Manage scenarios
    newTitle: 'Neu',
    newSub: 'Leeren Entwurf beginnen',
    saveSub: 'Zeichnung unter einem Namen behalten',
    load: 'Szenario laden …',
    loadSub: 'Aus diesem Browser oder aus einer Datei',
    rename: 'Umbenennen …',
    renameSub: 'Namen des aktiven Szenarios ändern',
    del: 'Aktives Szenario löschen',
    delSubDraft: 'Kein Szenario aktiv',

    // Download
    dlWhole: 'Bild der ganzen Karte',
    dlWholeSub: 'Ganze Schweiz, PNG',
    dlVisible: 'Bild des sichtbaren Ausschnitts',
    dlVisibleSub: 'Was du gerade siehst, PNG',
    imageBusy: 'Bild wird erstellt …',
    imageError: 'Das Bild konnte nicht erstellt werden. Bitte versuche es nochmals.',
    imageAttribution: 'Karte: © swisstopo',
    dlJson: 'Szenario-Daten',
    dlJsonSub: 'JSON-Datei, zum späteren Hochladen',
    nothingToDownload: 'Es gibt noch nichts herunterzuladen. Färbe zuerst Quadrate ein oder lade ein Szenario.',
    downloadedToast: '«{file}» heruntergeladen',

    // General buttons
    cancel: 'Abbrechen',
    save: 'Speichern',
    ok: 'OK',

    // Squares
    squares1: '1 Quadrat',
    squaresN: '{n} Quadrate',

    // Save / rename
    nameLabel: 'Name des Szenarios',
    enterName: 'Bitte einen Namen eingeben.',
    nameExists: 'Ein Szenario mit dem Namen «{name}» gibt es bereits.',
    saveTitle: 'Als Szenario speichern',
    saveFixed: 'Nach dem Speichern wird jede Änderung in diesem Szenario automatisch gespeichert. ' +
      'Die Quadratgrösse ({size}) kann nicht geändert werden.',
    savedToast: 'Gespeichert als «{name}»',
    renameTitle: 'Szenario umbenennen',

    // Load / upload
    loadTitle: 'Szenario laden',
    loadBrowser: 'In diesem Browser gespeichert',
    loadNone: 'In diesem Browser sind noch keine Szenarien gespeichert.',
    loadDiscardDraft: 'Dein nicht gespeicherter Entwurf ({n}) wird ersetzt.',
    loadOr: 'Oder eine heruntergeladene Szenario-Datei (.json) laden',
    upload: 'Aus Datei hochladen …',
    uploadReadError: 'Die Datei konnte nicht gelesen werden.',
    fileNoJson: 'Die Datei ist keine gültige Szenario-Datei (kein gültiges JSON).',
    fileNoSquares: 'Die Datei ist keine gültige Szenario-Datei (keine Quadrate gefunden).',
    fileNewer: 'Die Datei wurde mit einer neueren Version der App erstellt.',
    fileBadSize: 'Die Datei verwendet eine nicht unterstützte Quadratgrösse.',
    fileBadSquares: 'Die Datei enthält ungültige Quadrate.',
    conflictTitle: 'Name bereits vorhanden',
    conflictText: 'In diesem Browser gibt es bereits ein Szenario mit dem Namen «{name}». ' +
      'Bitte wähle einen anderen Namen für das hochgeladene Szenario.',

    // Delete / new / square size
    deleteTitle: 'Szenario löschen',
    deleteText: 'Möchtest du das Szenario «{name}» wirklich löschen? Das kann nicht rückgängig gemacht werden.',
    deleteOk: 'Löschen',
    deletedToast: 'Szenario gelöscht',
    discardTitle: 'Entwurf verwerfen?',
    discardText: 'Dein Entwurf ({n}) ist nicht gespeichert und geht verloren.',
    discardOk: 'Verwerfen',
    newToast: 'Neuer leerer Entwurf',
    changeSizeTitle: 'Quadratgrösse ändern?',
    changeSizeText: 'Wenn du die Quadratgrösse auf {size} änderst, wird deine aktuelle Zeichnung entfernt ({n}).',
    changeOk: 'Ändern',

    // Read-only view of the owner's scenario (?view=shared)
    sharedTitle: 'Stefan Naef – mein Fortschritt',
    sharedGoal: 'Ziel: jedes 4-km-Quadrat der Schweiz besuchen',
    sharedVisited: 'Quadrate besucht',
    sharedAsOf: 'Stand: {date}',
    sharedLoading: 'Wird geladen …',
    sharedError: 'Der Fortschritt konnte nicht geladen werden. Bitte versuche es später nochmals.',

    // Privacy notice (opened from the intro)
    privacyTitle: 'Datenschutz',
    privacyText:
      '<p>Bei der Benutzung dieser App gilt Folgendes:</p>' +
      '<ul>' +
      '<li>Es werden keine Konten erstellt, es gibt kein Tracking und keine Cookies.</li>' +
      '<li>Alle Daten (ausgewählte Flächen, Szenarien, Sprachwahl) bleiben nur in deinem Browser.</li>' +
      '<li>swisstopo, jsDelivr und GitHub sehen die IP-Adresse der Besucher.</li>' +
      '<li>Kontakt: <a class="text-link" href="{url}" target="_blank" rel="noopener">GitHub-Profil</a></li>' +
      '</ul>',

    // About (intro on every start) / how to use
    start: 'Los geht’s',
    aboutText:
      '<p>Markiere die Teile der Schweiz, die du besucht hast, auf einem Raster aus Quadraten ' +
      '(4 bis 20 km). Zeichne frei, speichere deine Karte als Szenario und lade sie als Bild herunter.</p>' +
      '<h3>Über den Autor</h3>' +
      '<p>Mein Name ist Stefan Naef, ich habe diese App als persönliches Projekt gebaut. ' +
      'Mein eigenes Ziel: <strong>jedes 4-km-Quadrat der Schweiz besuchen.</strong> ' +
      '<a class="text-link" href="?view=shared" target="_blank" rel="noopener">Meinen Fortschritt ansehen</a></p>',
    howToText:
      '<h3>Zeichnen</h3><p>Klicke auf ein Quadrat, um es einzufärben, und nochmals, um es zu ' +
      'entfernen. Die Farbe wählst du vorher unter «Zeichnen». Es werden nur Quadrate angezeigt, ' +
      'die die Schweiz berühren.</p>' +
      '<h3>Entwurf und Szenario</h3><p>Zu Beginn arbeitest du an einem <strong>Entwurf</strong>. ' +
      'Die Quadratgrösse kannst du frei wechseln, aber der Entwurf wird nicht gespeichert.</p>' +
      '<p>Ein <strong>Szenario</strong> ist eine gespeicherte Karte mit Namen. Klicke auf «Als ' +
      'Szenario speichern», um deinen Entwurf zu behalten. Ab dann wird jede Änderung automatisch ' +
      'gespeichert. Die Quadratgrösse ist bei einem Szenario fest.</p>' +
      '<h3>Szenarien verwalten</h3><p>«Neu» beginnt einen leeren Entwurf. Ausserdem kannst du ' +
      'hier gespeicherte Szenarien laden, umbenennen oder löschen.</p>' +
      '<h3>Herunterladen</h3><p>Speichere die Karte als Bild (PNG): entweder die ganze Schweiz oder ' +
      'den Ausschnitt, den du gerade siehst.</p>' +
      '<h3>Wo sind meine Daten?</h3><p>Szenarien werden nur in diesem Browser auf diesem Gerät ' +
      'gespeichert. Lade ein Szenario als Datei herunter, um eine Kopie zu behalten oder es auf ' +
      'ein anderes Gerät zu bringen, und lade es mit «Szenario laden» → «Aus Datei hochladen» ' +
      'wieder hoch.</p>'
  }
};

// Remembered choice, otherwise the browser language
function initialLanguage() {
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    if (LANGUAGES.includes(saved)) return saved;
  } catch (e) {
    // localStorage not available: fall back to the browser language
  }
  return (navigator.language || 'en').toLowerCase().startsWith('de') ? 'de' : 'en';
}

let lang = initialLanguage();
document.documentElement.lang = lang;

export function getLanguage() {
  return lang;
}

// Switches the language and remembers the choice
export function setLanguage(newLang) {
  if (!LANGUAGES.includes(newLang)) return;
  lang = newLang;
  document.documentElement.lang = lang;
  try {
    localStorage.setItem(LANGUAGE_KEY, lang);
  } catch (e) {
    // Not remembered, but the switch still works for this visit
  }
}

// Returns the text for a key, with {placeholders} replaced
export function t(key, params = {}) {
  let text = TEXTS[lang][key] ?? TEXTS.en[key] ?? key;
  Object.keys(params).forEach((name) => {
    text = text.replaceAll(`{${name}}`, params[name]);
  });
  return text;
}
