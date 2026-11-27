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
4. Phase 4 – Look and usability: #15 design, #18 mobile, #16 DE/EN
   (done together: all three rebuild the menu and touch every text).
   Steps: (1) new panel + draft/save + mobile, English only, texts collected in one place;
   (2) DE/EN; then Phase 5.
5. Phase 5 – For CV visitors: #13 intro, #14 info/how-to buttons, #9 shared scenario
6. Phase 6 – Image download: #20
7. Phase 7 – Name and rename: #17 (finish the how-to text after it)
8. Phase 8 – Commune mode: #19 (least important, comes last)

## Open

### 15. More elegant design (M–L)
The app currently looks "hand-built". Inspiration: map.geo.admin.ch (inspiration only, do
not copy the federal corporate design or logos).
**Agreed design: clickable prototype in `prototype/`** (open `/prototype/` on the local
server; delete the folder once #15/#16/#18 are done).
- Floating panel on the left (320 px, rounded corners, shadow, compact: whole panel fits on
  a normal screen without scrolling; scrollbar space always reserved, title on one line).
- Head: title, DE/EN switch, buttons "About the app" and "How to use".
- Collapsible sections with dark grey bars: "Information" and "Drawing" open by default,
  "Manage scenarios" and "Download" closed.
- Manage and download: vertical rows with icon, title and short subtitle;
  "Delete active scenario" separated and red.
- Mode and square size as segmented buttons (no slider); color swatches drawn like a map
  square (fill color with border in stroke color).
- Map zoom buttons move to the right.

**Draft / New / Save concept** (replaces "Start new scenario"):
- Draft (start state, after "New"): status "Not saved", button "Save as scenario …";
  the Drawing section shows mode, square size and color, all freely selectable
  (confirmation if changing mode/size would remove drawn squares).
- Saved scenario: status "Saved automatically", pencil to rename; the Drawing section shows
  only the color; mode and size are shown read-only in "Information".
- "New" starts an empty draft (confirmation only if an unsaved draft has squares).
- "Save as scenario" asks only for the name; mode and size are taken from the draft.
  Text: "After saving, every change in this scenario is saved automatically.
  The square size (4 km) cannot be changed."
- Counter shows selected / total ("312 / 2'688").
- The one-time hint pop-up for selections without a scenario (#1) is dropped (the status is
  always visible).
- Storage format unchanged (backward compatible with existing scenarios).

### 18. Mobile friendly (S for the basic fix, M for a good version)
Today the menu disappears after the first zoom on a smartphone.
- Cause: `index.html` has no `<meta name="viewport">`, so the phone zooms the whole page
  instead of the map. Adding it is the basic fix.
- Good version (agreed, see prototype): up to 700 px width the panel becomes a bottom sheet
  (max. 60 % of the screen height). Collapsed it shows a handle, the title and a status line
  ("Draft · 12 / 2'688"); tap to expand. Pop-ups fit the screen width, touch targets
  slightly larger than on desktop.
- Done together with #15, because the layout is rebuilt anyway.

### 16. German / English (M)
- All texts in a translation table (e.g. `js/i18n.js`), no texts hard-coded in `ui.js`.
- Language switch DE / EN in the top part of the panel.
- First visit: language from the browser setting; afterwards the choice is remembered
  (own localStorage key, not inside `swissGridScenarios`).
- Done together with #15, so new texts are written in both languages right away.

### 13. Intro pop-up on every start (S)
- Shown every time the app starts.
- Content: what the app does; that the owner built it; the owner's project to visit all
  4 km squares; link to the owner's current progress (#9).
- Link to the progress as a blue text link at the end of the text, no button.
- No "Don't show again" option for now (prepared but commented out in the prototype):
  the same pop-up opens via "About the app" (#14), where the option makes no sense.
- Not shown in the shared read-only view (#9).
- Text provided by the owner, in DE and EN.

### 14. Buttons "Info about the app" and "How to use" (S)
- Replace the "i" button next to the title with two small buttons.
- "About the app" opens the intro pop-up (#13).
- "How to use" opens the instructions as a pop-up (structured in short sections).
- Instructions are rewritten: explain what a "scenario" is, and cover the new features
  (image download #20, later commune mode #19). Final text after #17; extend after #19.

### 9. Shared owner scenario, read-only (M)
- Linked from the intro pop-up (#13), opens in a new browser tab
  (e.g. `index.html?view=shared`).
- Loads a JSON file stored in the repository (e.g. `shared/progress.json`, same format as
  the scenario download).
- Shows the scenario like a picture: map with the colored squares, same zoom and pan as in
  the app, but no menu, no clicking on squares, no editing, no taking over as own scenario.
  At most a small title, number of squares and "status as of <date>" (from `exportedAt`).
- Must not read or change the visitor's own scenarios in localStorage.
- Easy update by the owner (regular updates): download the scenario in the app, then
  replace the file on github.com via "Add file → Upload files" (no git needed).
  GitHub Pages is online again after about a minute; loading uses a cache-busting
  parameter so visitors see the new state.

### 20. Download the map as an image (M)
- Choice in the download dialog: "Image of the whole map" (all of Switzerland) or
  "Image of the visible section".
- PNG with the base map and all colored areas, plus title / scenario name, number of
  squares, date and the required "© swisstopo" attribution.
- Whole map: rendered in the background at a fixed large size (approx. 3000–4000 px wide),
  independent of the current window.
- The existing JSON download stays.

### 17. GitHub username, repository name and app title (S, but data risk)
- The owner changes the GitHub username (currently `lepti99-tech`, odd in a CV URL);
  possibly also the repository name (`swiss-map-app`).
- New displayed app title (currently "Swiss Grid App"; should also fit the commune mode #19).
- **Risk:** localStorage is stored per domain. A new username means a new domain
  (`<new>.github.io`), so the owner's scenario is no longer visible there and GitHub does
  not redirect the old Pages URL. **Download the scenario as JSON before renaming** and
  upload it again afterwards. Renaming only the repository keeps the domain (no data loss).
- Update README, title, git remote (`git remote set-url`).
- Optional alternative: own domain (e.g. `firstname-lastname.ch`) for a URL that stays stable.

### 19. Commune mode (L, 2–3 sessions)
Additional mode next to the grid mode; the grid mode stays and remains the default.
- A scenario is either a grid scenario or a commune scenario (chosen when starting it,
  fixed like the square size).
- Commune mode shows the commune borders instead of the grid; click colors a commune.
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
