# CH Coverage App

An interactive map of Switzerland with a grid of squares (4, 5, 10 or 20 km). Click squares to color them and save your selections as named scenarios.

**Live app:** https://stefann-tech.github.io/ch-coverage-app/

## Features

- Official swisstopo map of Switzerland with a grid overlay
- Only squares that touch Swiss territory are shown (border lakes up to the border; Liechtenstein counts as abroad)
- Square size of 4, 5, 10 or 20 km
- Click a square to color it; click again to remove it; six colors to choose from
- Counter showing selected squares out of all Swiss squares
- Start with an unsaved **draft**: choose the square size freely and try things out
- **Save as scenario** to keep it under a name; from then on every change is saved automatically and the square size is fixed
- **New** starts an empty draft; load, rename or delete scenarios at any time
- Download the map as a PNG image: all of Switzerland or the visible section (with name, number of squares, date and © swisstopo)
- Download a scenario as a JSON file and upload it again later (also in another browser or on another device)
- Works on desktop and smartphone (the menu becomes a panel at the bottom of the screen)
- German and English (chosen from the browser language on the first visit, switch DE / EN in the panel)

## Shared progress (read-only view)

The intro links to the author's own progress: `index.html?view=shared` opens the map in a new tab
with the scenario stored in `shared/SN_SQ4_p.json` (read-only, no menu, no editing). Visitors'
own scenarios are not touched.

To update it:

1. In the app, load the scenario and choose **Download → Scenario data**. The file has the same
   name (`SN_SQ4_p.json`) as long as the scenario keeps its name.
2. On github.com, open the folder `shared/`, choose **Add file → Upload files**, drop the file
   and commit. GitHub Pages is updated after about a minute.

If the file name changes, adjust `SHARED_SCENARIO_FILE` in `js/config.js`.

## Privacy and storage

Scenarios are stored only in your own browser (`localStorage`). Nothing is sent to a server, and other users cannot see your scenarios. Clearing your browser data deletes them.

To keep a backup, or to move a scenario to another browser or device, use **Download → Scenario data** and later **Manage scenarios → Load scenario → Upload from file**.

## Scenario file format

Downloaded scenarios are JSON files:

```json
{
  "app": "swiss-grid-app",
  "formatVersion": 1,
  "name": "My scenario",
  "gridSize": 4000,
  "exportedAt": "2026-11-16T12:00:00.000Z",
  "squares": [
    ["2600/1200", "col1"],
    ["2604/1200", "col3"]
  ]
}
```

`gridSize` is the square size in metres (4000, 5000, 10000 or 20000; files without it count as 4000). Each square is stored as `[id, colorId]`. The ID is the lower-left corner of the square in kilometres (Swiss coordinates, EPSG:2056), the color IDs are defined in `js/config.js`.

## Run locally

Requires [Python 3](https://www.python.org/) and an internet connection (the map tiles and libraries are loaded online).

1. Double-click `start-server.bat` (Windows), or run `python -m http.server 8000` in the project folder.
2. Open http://localhost:8000 in your browser.

The app must be served through a local web server; opening `index.html` directly does not work because it uses JavaScript modules.

## Project structure

```
ch-coverage-app/
├── index.html          Main HTML page
├── style.css           Styling
├── start-server.bat    Starts a local web server (Windows)
├── BACKLOG.md          Open change proposals
├── shared/            Author's scenario for the read-only view
└── js/
    ├── main.js         App start and coordination
    ├── config.js       Constants and configuration
    ├── map.js          Map initialization and layers
    ├── grid.js         Grid drawing
    ├── selection.js    Square selection
    ├── storage.js      Scenario management (localStorage)
    ├── fileio.js       Download and upload of scenario files
    ├── export.js       Download of the map as a PNG image
    ├── swiss-squares.js  Generated list of squares that touch Switzerland
    ├── i18n.js         All texts in German and English, language choice
    ├── shared.js       Read-only view of the shared scenario (?view=shared)
    └── ui.js           Side panel (bottom sheet on mobile) and pop-ups
tools/
└── build_swiss_squares.py  Generates js/swiss-squares.js from swisstopo data
```

## Swiss squares (`js/swiss-squares.js`)

The list of valid squares per square size is generated once from the official Swiss
border (swissBOUNDARIES3D by swisstopo; Lake Constance up to the middle of the lake) and committed. A square
is included if any part of its area lies in Switzerland. To regenerate it, download the
GeoPackage as described at the top of `tools/build_swiss_squares.py`, unzip it into
`tools/data/` (not committed) and run `python tools/build_swiss_squares.py`.
Manual corrections go into `MANUAL_ADD` / `MANUAL_REMOVE` in the script.

## Built with

- [OpenLayers](https://openlayers.org/) – map display
- [proj4js](https://github.com/proj4js/proj4js) – Swiss coordinate system (EPSG:2056)
- Map data © [swisstopo](https://www.swisstopo.admin.ch/)
