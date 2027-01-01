import { readCatalogQuery } from './catalog-query.js';
import {
  type CatalogQuery,
  DEFAULT_QUERY,
  type SortKey,
} from './types/catalog-query.js';

export function readQueryFromForm(form: HTMLFormElement): CatalogQuery {
  const data = new FormData(form);
  const params = new URLSearchParams();
  const q = data.get('query');
  const category = data.get('category');
  const difficulty = data.get('difficulty');
  const sort = data.get('sort');

  if (typeof q === 'string' && q.trim() !== '') params.set('query', q.trim());
  if (typeof category === 'string' && category !== '')
    params.set('category', category);
  if (typeof difficulty === 'string' && difficulty !== '')
    params.set('difficulty', difficulty);
  if (typeof sort === 'string' && sort !== '') params.set('sort', sort);

  return {
    ...readCatalogQuery(params),
    page: DEFAULT_QUERY.page,
  };
}

export function fillFilterForm(
  form: HTMLFormElement,
  query: CatalogQuery,
): void {
  const searchInput = form.elements.namedItem('query');
  if (searchInput instanceof HTMLInputElement) {
    searchInput.value = query.query;
  }

  const categoryRadios = form.querySelectorAll('input[name="category"]');
  for (const radio of categoryRadios) {
    if (radio instanceof HTMLInputElement) {
      radio.checked = radio.value === query.category;
    }
  }

  const difficultySelect = form.elements.namedItem('difficulty');
  if (
    difficultySelect instanceof HTMLSelectElement ||
    difficultySelect instanceof HTMLInputElement
  ) {
    difficultySelect.value = query.difficulty;
  }

  const sortSelect = form.elements.namedItem('sort');
  if (sortSelect instanceof HTMLSelectElement) {
    sortSelect.value = query.sort;
  }
}

export function isValidSortKey(value: string): value is SortKey {
  return (
    value === 'title-asc' ||
    value === 'reps-asc' ||
    value === 'reps-desc' ||
    value === 'date-desc' ||
    value === 'difficulty-asc'
  );
}
