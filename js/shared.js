// shared.js
// Read-only view of the owner's scenario (index.html?view=shared, backlog #9).
// Shows the map with the colored squares and a small info card; no panel, no clicking,
// no saving. The visitor's own scenarios in localStorage are not read or changed.

import { SHARED_SCENARIO_FILE } from './config.js';
import { setGridSize, getSwissSquareCount, filterSwissSquares } from './grid.js';
import { loadSquares } from './selection.js';
import { parseScenarioFile } from './fileio.js';
import { t, getLanguage } from './i18n.js';

// True if the app was opened with ?view=shared
export function isSharedView() {
    return new URLSearchParams(window.location.search).get('view') === 'shared';
}

const fmt = (n) => n.toLocaleString('de-CH');

// "28. November 2026" / "28 November 2026"
function dateText(isoDate) {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleDateString(getLanguage() === 'de' ? 'de-CH' : 'en-GB', {
        day: 'numeric', month: 'long', year: 'numeric'
    });
}

export async function initSharedView() {
    document.title = t('sharedTitle');

    const card = document.createElement('div');
    card.className = 'shared-card';
    card.innerHTML = `<h1>${t('sharedTitle')}</h1><p class="muted">${t('sharedLoading')}</p>`;
    document.body.appendChild(card);

    try {
        // Cache-busting parameter: visitors always get the latest version of the file
        const response = await fetch(`${SHARED_SCENARIO_FILE}?v=${Date.now()}`, { cache: 'no-store' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const parsed = parseScenarioFile(await response.text(), SHARED_SCENARIO_FILE);
        if (!parsed.success) throw new Error(parsed.errorKey);

        setGridSize(parsed.gridSize); // must be set before the squares are drawn
        const squares = filterSwissSquares(parsed.squares, parsed.gridSize);
        loadSquares(squares);

        const total = getSwissSquareCount(parsed.gridSize);
        const percent = Math.round((squares.length / total) * 100);
        const asOf = parsed.exportedAt ? dateText(parsed.exportedAt) : null;

        card.innerHTML = `
            <h1>${t('sharedTitle')}</h1>
            <p class="shared-goal">${t('sharedGoal')}</p>
            <div class="shared-count">
                <strong>${fmt(squares.length)}</strong> / ${fmt(total)}
                <span class="shared-percent">${percent} %</span>
            </div>
            <div class="muted">${t('sharedVisited')}</div>
            ${asOf ? `<div class="muted small shared-date">${t('sharedAsOf', { date: asOf })}</div>` : ''}`;
    } catch (e) {
        console.error('Shared scenario could not be loaded:', e);
        card.innerHTML = `<h1>${t('sharedTitle')}</h1><p class="error">${t('sharedError')}</p>`;
    }
}
