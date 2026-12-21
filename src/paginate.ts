import type { Page } from './types/catalog-query.js';

export function paginate<T>(
  items: readonly T[],
  requestedPage: number,
  perPage: number,
): Page<T> {
  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Number.isFinite(requestedPage)
    ? Math.min(Math.max(1, Math.trunc(requestedPage)), pages)
    : 1;
  const start = (safePage - 1) * perPage;
  return {
    data: items.slice(start, start + perPage),
    page: safePage,
    pages,
    total,
  };
}
