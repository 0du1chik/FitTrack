import { handleCatalogClick } from './actions.js';
import { renderCatalog } from './catalog.js';
import { applyFilters, calculateStats, countByCategory } from './collection.js';
import { exercises } from './data.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { applyStateToForm, DEFAULT_STATE, readFilterState, readStateFromUrl, syncStateToUrl, } from './filters.js';
import { EXERCISE_FORMS, formatFavoritesCounter, formatNumber, pluralize } from './format.js';
import { renderStats } from './stats.js';
const filterForm = requireElement('.filter-form', HTMLFormElement);
const catalogList = requireElement('.exercise-list', HTMLUListElement);
const cardTemplate = requireElement('#exercise-card-template', HTMLTemplateElement);
const statsContainer = requireElement('#stats-grid', HTMLElement);
const resultsStatus = requireElement('#catalog-status', HTMLElement);
const favoritesCounterEl = document.querySelector('#favorites-counter');
const favoritesCounter = favoritesCounterEl instanceof HTMLElement ? favoritesCounterEl : null;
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
    state = readFilterState(new FormData(filterForm));
    updatePage();
}, 250);
filterForm.addEventListener('input', (event) => {
    if (event.target instanceof HTMLInputElement && event.target.name === 'query') {
        handleDebouncedSearch();
    }
});
filterForm.addEventListener('change', (event) => {
    if (!(event.target instanceof HTMLInputElement && event.target.name === 'query')) {
        state = readFilterState(new FormData(filterForm));
        updatePage();
    }
});
filterForm.addEventListener('submit', (event) => {
    event.preventDefault();
    state = readFilterState(new FormData(filterForm));
    updatePage();
});
filterForm.addEventListener('reset', () => {
    state = { ...DEFAULT_STATE };
    updatePage();
});
catalogList.addEventListener('click', (event) => {
    handleCatalogClick(event, catalogList, favoritesCounter);
});
updatePage();
//# sourceMappingURL=main.js.map