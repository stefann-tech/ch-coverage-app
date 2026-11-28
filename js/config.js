// Configuration and constants

export const RESOLUTIONS = [
  4000, 3750, 3500, 3250, 3000, 2750, 2500, 2250, 2000, 1750, 1500, 1250,
  1000, 750, 650, 500, 250, 100, 50, 20, 10, 5, 2.5, 2, 1.5, 1, 0.5, 0.25, 0.1
];

export const EXTENT = [2420000, 1030000, 2900000, 1350000];

// Grid settings
// Available square sizes in meters. All sizes share the same origin.
export const GRID_SIZES = [4000, 5000, 10000, 20000];
// Size used on app start and for scenarios saved without a size
export const DEFAULT_GRID_SIZE = 4000;
export const GRID_ORIGIN = [2600000, 1200000];

// Projection for the Swiss coordinate system
export const PROJECTION_CODE = "EPSG:2056";
export const PROJECTION_DEF =
  "+proj=somerc +lat_0=46.9524055555556 +lon_0=7.43958333333333 +k_0=1 +x_0=2600000 +y_0=1200000 +ellps=bessel +towgs84=674.374,15.056,405.346,0,0,0,0 +units=m +no_defs +type=crs";

// Map layer configuration
export const PIXELKARTE_CONFIG = {
  attribution: "swisstopo",
  format: "jpeg",
  serverLayerName: "ch.swisstopo.pixelkarte-farbe",
  attributionUrl: "https://www.swisstopo.admin.ch/",
  label: "Pixelkarte"
};

// Line widths depending on the zoom level, so the map does not look heavy when zoomed out.
// resolution = meters per screen pixel (10 = start view, 50 ≈ 1:200'000 map, 100+ ≈ 1:500'000).
// The first level whose maxResolution is >= the current resolution is used.
// grid = grid line width (px), gridOpacity = opacity of the grid layer,
// square = border width of colored squares (px).
export const LINE_LEVELS = [
  { maxResolution: 30,       grid: 1.5, gridOpacity: 0.7, square: 2 },   // 1:100'000 and closer
  { maxResolution: 75,       grid: 1,   gridOpacity: 0.7, square: 1 },   // around 1:200'000
  { maxResolution: Infinity, grid: 0.5, gridOpacity: 0.5, square: 0.5 }  // 1:500'000 and farther
];

// Image of the whole map (export.js):
// resolution in meters per image pixel (100 = native swisstopo zoom level, sharp tiles;
// gives an image of about 3700 x 2400 px), margin around Switzerland in meters,
// and the line level (index in LINE_LEVELS) used for grid and square borders.
export const EXPORT_RESOLUTION = 100;
export const EXPORT_MARGIN = 8000;
export const EXPORT_LINE_LEVEL = 1;

// Color palette for square selection
// Extensible: simply append another object with a new ID.
export const COLORS = {
  col1: { label: "Red",       fill: "rgba(255, 0, 0, 0.3)",   stroke: "rgba(255, 0, 0, 0.7)" },
  col2: { label: "Dark red",  fill: "rgba(139, 0, 0, 0.3)",   stroke: "rgba(139, 0, 0, 0.7)" },
  col3: { label: "Grey",      fill: "rgba(100, 100, 100, 0.5)", stroke: "rgba(100, 100, 100, 0.7)" },
  col4: { label: "Yellow",    fill: "rgba(255, 215, 0, 0.3)", stroke: "rgba(255, 215, 0, 0.7)" },
  col5: { label: "Orange",    fill: "rgba(255, 140, 0, 0.3)", stroke: "rgba(255, 140, 0, 0.7)" },
  col6: { label: "Blue",      fill: "rgba(0, 153, 255, 0.3)",   stroke: "rgba(0, 0, 255, 0.7)" }
};

// Owner's GitHub profile, linked as contact in the privacy notice
export const OWNER_PROFILE_URL = "https://github.com/stefann-tech";

// Owner's scenario, shown read-only with index.html?view=shared (linked from the intro).
// To update it: download the scenario in the app (the file gets the same name) and replace
// this file in the repository, e.g. on github.com via "Add file" → "Upload files".
export const SHARED_SCENARIO_FILE = "shared/SN_SQ4_p.json";

// Default color, active on app start and when loading a new scenario
export const DEFAULT_COLOR_ID = "col1";