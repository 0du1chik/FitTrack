import { createCatalogClickHandler } from './actions.js';
import { renderCatalog } from './catalog.js';
import { applyFilters, calculateStats, countByCategory } from './collection.js';
import { exercises } from './data.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { DEFAULT_STATE, applyStateToForm, readFilterState, readStateFromUrl, syncStateToUrl, } from './filters.js';
import { EXERCISE_FORMS, formatFavoritesCounter, formatNumber, pluralize } from './format.js';
import { renderStats } from './stats.js';
const filterForm = requireElement('.filter-form');
const catalogList = requireElement('.exercise-list');
const cardTemplate = requireElement('#exercise-card-template');
const statsContainer = requireElement('#stats-grid');
const resultsStatus = requireElement('#catalog-status');
const favoritesCounter = document.querySelector('#favorites-counter');
let state = readStateFromUrl();
applyStateToForm(filterForm, state);
function updatePage() {
    const filtered = applyFilters(exercises, state);
    const stats = calculateStats(filtered);
    const categoryCounts = countByCategory(filtered);
    renderCatalog(filtered, catalogList, cardTemplate, {
        query: state.query,
        category: state.category,
        hasData: exercises.length > 0,
        onReset: () => {
            filterForm.reset();
        },
    });
    renderStats(stats, categoryCounts, statsContainer);
    resultsStatus.textContent = `Показано ${formatNumber(filtered.length)} ${pluralize(filtered.length, EXERCISE_FORMS)} із ${formatNumber(exercises.length)}`;
    if (favoritesCounter !== null) {
        favoritesCounter.textContent = formatFavoritesCounter(0);
    }
    syncStateToUrl(state);
}
const handleDebouncedSearch = debounce(() => {
    state = readFilterState(filterForm);
    updatePage();
}, 250);
filterForm.addEventListener('input', (event) => {
    if (event.target.name === 'query') {
        handleDebouncedSearch();
    }
});
filterForm.addEventListener('change', (event) => {
    if (event.target.name !== 'query') {
        state = readFilterState(filterForm);
        updatePage();
    }
});
filterForm.addEventListener('submit', (event) => {
    event.preventDefault();
    state = readFilterState(filterForm);
    updatePage();
});
filterForm.addEventListener('reset', () => {
    state = { ...DEFAULT_STATE };
    updatePage();
});
catalogList.addEventListener('click', createCatalogClickHandler(favoritesCounter));
updatePage();
//# sourceMappingURL=main.js.map