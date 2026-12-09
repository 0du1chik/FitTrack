export const DEFAULT_STATE = Object.freeze({
    query: '',
    category: 'all',
    sort: 'title-asc',
});
const ALLOWED_CATEGORIES = new Set(['all', 'chest', 'back', 'legs', 'shoulders', 'core', 'cardio']);
const ALLOWED_SORTS = new Set(['title-asc', 'reps-asc', 'reps-desc', 'date-desc', 'difficulty-asc']);
export const CATEGORY_LABELS = Object.freeze({
    all: 'Усі групи',
    chest: 'Грудні',
    back: 'Спина',
    legs: 'Ноги',
    shoulders: 'Плечі',
    core: "М'язи кору",
    cardio: 'Кардіо',
});
export function readFilterState(form) {
    const data = new FormData(form);
    const rawCategory = String(data.get('category') ?? DEFAULT_STATE.category);
    const rawSort = String(data.get('sort') ?? DEFAULT_STATE.sort);
    return {
        query: String(data.get('query') ?? DEFAULT_STATE.query),
        category: ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : DEFAULT_STATE.category,
        sort: ALLOWED_SORTS.has(rawSort) ? rawSort : DEFAULT_STATE.sort,
    };
}
export function readStateFromUrl(search = window.location.search) {
    const params = new URLSearchParams(search);
    const rawQuery = params.get('query');
    const rawCategory = params.get('category');
    const rawSort = params.get('sort');
    return {
        query: rawQuery !== null ? rawQuery : DEFAULT_STATE.query,
        category: rawCategory !== null && ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : DEFAULT_STATE.category,
        sort: rawSort !== null && ALLOWED_SORTS.has(rawSort) ? rawSort : DEFAULT_STATE.sort,
    };
}
export function applyStateToForm(form, state) {
    const queryInput = form.elements.namedItem('query');
    if (queryInput !== null) {
        queryInput.value = state.query;
    }
    const categoryRadios = form.querySelectorAll('input[name="category"]');
    for (const radio of categoryRadios) {
        radio.checked = radio.value === state.category;
    }
    const sortSelect = form.elements.namedItem('sort');
    if (sortSelect !== null) {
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