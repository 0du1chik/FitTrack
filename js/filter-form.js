import { readCatalogQuery } from './catalog-query.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
export function readQueryFromForm(form) {
    const data = new FormData(form);
    const params = new URLSearchParams();
    const q = data.get('q');
    const category = data.get('category');
    const difficulty = data.get('difficulty');
    const sort = data.get('sort');
    if (typeof q === 'string' && q.trim() !== '')
        params.set('q', q.trim());
    if (typeof category === 'string' && category !== '')
        params.set('category', category);
    if (typeof difficulty === 'string' && difficulty !== '')
        params.set('difficulty', difficulty);
    if (typeof sort === 'string' && sort !== '')
        params.set('sort', sort);
    return {
        ...readCatalogQuery(params),
        page: DEFAULT_QUERY.page,
    };
}
export function fillFilterForm(form, query) {
    const searchInput = form.elements.namedItem('q');
    if (searchInput instanceof HTMLInputElement) {
        searchInput.value = query.query;
    }
    const categorySelect = form.elements.namedItem('category');
    if (categorySelect instanceof HTMLSelectElement || categorySelect instanceof HTMLInputElement) {
        categorySelect.value = query.category;
    }
    const difficultySelect = form.elements.namedItem('difficulty');
    if (difficultySelect instanceof HTMLSelectElement || difficultySelect instanceof HTMLInputElement) {
        difficultySelect.value = query.difficulty;
    }
    const sortSelect = form.elements.namedItem('sort');
    if (sortSelect instanceof HTMLSelectElement) {
        sortSelect.value = query.sort;
    }
}
export function isValidSortKey(value) {
    return (value === 'title-asc' ||
        value === 'title-desc' ||
        value === 'difficulty-asc' ||
        value === 'difficulty-desc');
}
//# sourceMappingURL=filter-form.js.map