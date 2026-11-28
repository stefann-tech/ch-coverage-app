# Backlog

Open change proposals. Move items to "Done" once implemented, tested and committed.
Effort: S = small (under 1 h), M = medium (a few hours), L = large (one or more sessions).

## Goal of the current package (#9, #13–#20)

The app will be linked in the owner's CV. Visitors who do not know the owner must understand
quickly what the app does, it must look polished, and it must work on a smartphone.

## Recommended order

1. ~~Phase 1 – Clean-up and foundation: #7, #3 (incl. #2), #5~~ (done)
2. ~~Phase 2 – Scenario management: #6, #12, #8, #1~~ (done)
3. ~~Phase 3 – Grid: #11, #10~~ (done)
4. ~~Phase 4 – Look and usability: #15 design, #18 mobile, #16 DE/EN~~ (done)
5. ~~Phase 5 – For CV visitors: #13 intro, #14 info/how-to buttons, #9 shared scenario~~ (done)
6. ~~Phase 6 – Display and image download: #21 line widths per zoom level, #20 image download~~ (done)
7. Phase 7 – Name and rename: #17 (finish the how-to text after it)
8. Phase 8 – Commune mode: #19 (least important, comes last)

## Open

### 17. GitHub username, repository name and app title (S, but data risk)
- The owner changes the GitHub username (currently `lepti99-tech`, odd in a CV URL);
  possibly also the repository name (`swiss-map-app`).
- New displayed app title (currently "Swiss Grid App"; should also fit the commune mode #19).
- **Risk:** localStorage is stored per domain. A new username means a new domain
  (`<new>.github.io`), so the owner's scenario is no longer visible there and GitHub does
  not redirect the old Pages URL. **Download the scenario as JSON before renaming** and
  upload it again afterwards. Renaming only the repository keeps the domain (no data loss).
- Update README, title, git remote (`git remote set-url`).
- Afterwards: owner reviews the how-to text (`howToText` in `js/i18n.js`) and the intro;
  extend the how-to for the image download (#20) and later the commune mode (#19).
- Optional alternative: own domain (e.g. `firstname-lastname.ch`) for a URL that stays stable.

### 19. Commune mode (L, 2–3 sessions)
Additional mode next to the grid mode; the grid mode stays and remains the default.
- A scenario is either a grid scenario or a commune scenario (chosen when starting it,
  fixed like the square size).
- Commune mode shows the commune borders instead of the grid; click colors a commune.
- UI (as in the design prototype, see git history commit 2ce1d8a, `prototype/`): in a draft
  the Drawing section gets a segmented control "Grid / Communes"; the square size is hidden
  in commune mode; "Information" shows "Mode: Grid · 4 km" or "Mode: Communes" and
  "Selected communes: x / 2,110"; save text: "The mode cannot be changed."
- Data: swissBOUNDARIES3D layer `tlm_hoheitsgebiet` (2,123 communes, already in
  `tools/data/`). A build script simplifies the borders without gaps between neighbouring
  communes (target approx. 1–2 MB) and is loaded only in commune mode.
- Communes are stored by BFS number; storage and file format are extended in a
  backward-compatible way (existing scenarios = grid mode).
- Limitation: commune mergers change BFS numbers every year. The data is fixed to one
  version (e.g. 2026); moving to a newer version needs a mapping old -> new.
- Lake areas without a commune are not clickable; Liechtenstein is abroad.

## Done

- Pin library versions in `index.html` (OpenLayers 10.11.0, proj4 2.22.0)
- #2 Escape and click on the dark background close every pop-up
- #3 Styles moved from ui.js to style.css; shared pop-up helper `openPopup()`
- #5 Delete pop-up shows "No scenario is active." right away
- #7 Debug messages removed from the console
- #1 Hint pop-up when squares are selected without an active scenario (once per page load);
  "Start new scenario" takes over an unsaved selection
- #6 Download scenario as JSON (`js/fileio.js`, format version 1 incl. square size)
- #8 Load pop-up with dropdown and "Upload from file", incl. name conflict handling
- #12 Rename the active scenario via pencil icon
- #11 Selectable square size (4, 5, 10, 20 km): chosen in "Start new scenario", stored per
  scenario (`gridSize`, missing = 4 km), slider in the menu without active scenario
- #10 Only squares that touch Switzerland are drawn and clickable: list generated from
  swissBOUNDARIES3D (`tools/build_swiss_squares.py` -> `js/swiss-squares.js`), border lakes
  incl. Lake Constance up to the border, Liechtenstein abroad; grid drawn as square outlines
- #15 New design: floating side panel with collapsible sections (Information, Drawing, Manage
  scenarios, Download), list rows with icons, segmented buttons for the square size, color
  swatches like map squares; draft / new / save concept (unsaved draft with free square size
  vs. saved scenario with auto-save and fixed size); hint pop-up #1 dropped
- #18 Mobile: viewport meta; bottom sheet up to 700 px width, collapsible with status line
- #16 German / English: all texts in `js/i18n.js`, DE/EN switch, browser language on the first
  visit, choice remembered in localStorage (`swissGridLanguage`)
- Design prototype `prototype/` removed after Phase 4 (still in git history, commit 2ce1d8a)
- #13 Intro pop-up on every start ("About the app" opens it again): what the app does, section
  "About the author" with a text link to the owner's progress; no "Don't show again"
- #14 Buttons "About the app" and "How to use" in the panel head; how-to explains draft and
  scenario (to be reviewed again after #17 / #20)
- #9 Shared owner scenario: `index.html?view=shared` shows `shared/SN_SQ4_p.json` read-only
  (map with squares, info card with count, percentage and "as of" date; no panel, no clicks,
  visitors' scenarios untouched); updated by replacing the file on github.com (see README)
- #21 Thinner lines when zoomed out: line width of grid and square borders and grid
  transparency depend on the zoom level (`LINE_LEVELS` in `js/config.js`, three levels)
- #20 Download the map as a PNG image (`js/export.js`): whole map (all of Switzerland on a
  hidden second map, 100 m/px, approx. 3700 x 2400 px) or visible section (screen
  resolution); white band with scenario name, number of squares, size, date and
  "© swisstopo"; JSON download stays
