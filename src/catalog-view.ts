import { renderCatalog } from './catalog.js';
import { calculateStats, countByCategory } from './collection.js';
import { formatFoundCounter } from './format.js';
import type { LoadState } from './load-state.js';
import { renderStats } from './stats.js';
import type { Exercise } from './types/exercise.js';

export interface CatalogView {
  readonly list: HTMLUListElement;
  readonly status: HTMLElement;
  readonly stats: HTMLElement;
  readonly template: HTMLTemplateElement;
  readonly emptyBox: HTMLElement | null;
  readonly errorBox: HTMLElement | null;
  readonly errorText: HTMLElement | null;
  readonly retryButton: HTMLButtonElement | null;
}

const SKELETON_COUNT = 6;
const SKELETON_CLASSES = [
  'skeleton-line skeleton-title',
  'skeleton-media',
  'skeleton-line',
  'skeleton-line skeleton-short',
] as const;

function renderSkeletons(list: HTMLUListElement): void {
  const items: HTMLLIElement[] = [];
  for (let i = 0; i < SKELETON_COUNT; i += 1) {
    const li = document.createElement('li');
    li.className = 'exercise-card skeleton-card';
    li.setAttribute('aria-hidden', 'true');
    const blocks = SKELETON_CLASSES.map((className) => {
      const div = document.createElement('div');
      div.className = className;
      return div;
    });
    li.append(...blocks);
    items.push(li);
  }
  list.replaceChildren(...items);
}

export function renderCatalogState(
  view: CatalogView,
  state: LoadState<readonly Exercise[]>,
  query: string,
): void {
  switch (state.status) {
    case 'loading':
      view.list.setAttribute('aria-busy', 'true');
      view.status.textContent = 'Завантаження…';
      if (view.emptyBox) view.emptyBox.hidden = true;
      if (view.errorBox) view.errorBox.hidden = true;
      renderSkeletons(view.list);
      break;

    case 'success':
      view.list.removeAttribute('aria-busy');
      if (view.emptyBox) view.emptyBox.hidden = true;
      if (view.errorBox) view.errorBox.hidden = true;
      renderCatalog(state.data, view.list, view.template);
      renderStats(
        calculateStats(state.data),
        countByCategory(state.data),
        view.stats,
      );
      view.status.textContent = formatFoundCounter(state.data.length);
      break;

    case 'empty':
      view.list.removeAttribute('aria-busy');
      view.list.replaceChildren();
      renderStats(calculateStats([]), countByCategory([]), view.stats);
      if (view.errorBox) view.errorBox.hidden = true;
      if (view.emptyBox) {
        view.emptyBox.hidden = false;
        const trimmed = query.trim();
        view.status.textContent = trimmed
          ? `Нічого не знайдено за запитом «${trimmed}»`
          : 'У каталозі поки немає вправ';
      }
      break;

    case 'error':
      view.list.removeAttribute('aria-busy');
      view.list.replaceChildren();
      if (view.emptyBox) view.emptyBox.hidden = true;
      view.status.textContent = state.message;
      if (view.errorBox) view.errorBox.hidden = false;
      if (view.errorText) view.errorText.textContent = state.message;
      if (view.retryButton) view.retryButton.hidden = !state.canRetry;
      break;
  }
}
