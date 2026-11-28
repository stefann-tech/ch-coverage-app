// Main file: coordinates all modules and starts the app

import { initMap, map } from './map.js';
import { updateGrid } from './grid.js';
import { toggleSquare } from './selection.js';
import { createPanel, renderPanel, openIntroPopup } from './ui.js';
import { isSharedView, initSharedView } from './shared.js';

// Initialize app
function initApp() {
  // Initialize map
  initMap();

  // Draw grid (outlines of all squares that touch Switzerland)
  updateGrid();

  // Read-only view of the owner's scenario: no panel, no clicks, no intro
  if (isSharedView()) {
    initSharedView();
    return;
  }

  // Create the side panel (bottom sheet on mobile)
  createPanel();

  // Click event on the map: toggle the square and update the counter in the panel
  map.on("click", function (event) {
    const [x, y] = event.coordinate;

    if (toggleSquare(x, y)) {
      renderPanel();
    }
  });

  // Intro on every start
  openIntroPopup();
}

// Start app as soon as the DOM is loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
