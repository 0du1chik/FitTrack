import { readText } from './form-values.js';
import { isCategoryFilter, isSortKey } from './guards.js';
import { DEFAULT_STATE } from './types/filter-state.js';
export { DEFAULT_STATE };
export function readFilterState(data) {
    const rawCategory = readText(data, 'category');
    const rawSort = readText(data, 'sort');
    return {
        query: readText(data, 'query'),
        category: isCategoryFilter(rawCategory) ? rawCategory : DEFAULT_STATE.category,
        sort: isSortKey(rawSort) ? rawSort : DEFAULT_STATE.sort,
    };
}
export function readStateFromUrl(search = window.location.search) {
    const params = new URLSearchParams(search);
    const rawQuery = params.get('query');
    const rawCategory = params.get('category');
    const rawSort = params.get('sort');
    return {
        query: rawQuery !== null ? rawQuery : DEFAULT_STATE.query,
        category: rawCategory !== null && isCategoryFilter(rawCategory)
            ? rawCategory
            : DEFAULT_STATE.category,
        sort: rawSort !== null && isSortKey(rawSort) ? rawSort : DEFAULT_STATE.sort,
    };
}
export function applyStateToForm(form, state) {
    const queryInput = form.elements.namedItem('query');
    if (queryInput instanceof HTMLInputElement) {
        queryInput.value = state.query;
    }
    const categoryRadios = form.querySelectorAll('input[name="category"]');
    for (const radio of categoryRadios) {
        if (radio instanceof HTMLInputElement) {
            radio.checked = radio.value === state.category;
        }
    }
    const sortSelect = form.elements.namedItem('sort');
    if (sortSelect instanceof HTMLSelectElement) {
        sortSelect.value = state.sort;
    }
}
export function syncStateToUrl(state) {
    const url = new URL(window.location.href);
    if (state.query.trim() === '') {
        url.searchParams.delete('query');
    }
    else {
        url.searchParams.set('query', state.query);
    }
    if (state.category === DEFAULT_STATE.category) {
        url.searchParams.delete('category');
    }
    else {
        url.searchParams.set('category', state.category);
    }
    if (state.sort === DEFAULT_STATE.sort) {
        url.searchParams.delete('sort');
    }
    else {
        url.searchParams.set('sort', state.sort);
    }
    window.history.replaceState(null, '', url.toString());
}
//# sourceMappingURL=filters.js.map