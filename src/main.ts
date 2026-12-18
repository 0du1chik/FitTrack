import { handleCatalogClick } from './actions.js';
import { renderCatalog } from './catalog.js';
import { applyFilters, calculateStats, countByCategory } from './collection.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { isAbortError } from './errors.js';
import type { ExerciseService } from './exercise-service.js';
import { applyStateToForm, readFilterState } from './filters.js';
import { formatFoundCounter } from './format.js';
import { createLatestRequest, withTimeout } from './latest-request.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { renderStats } from './stats.js';
import { DEFAULT_STATE, type FilterState } from './types/filter-state.js';

const REQUEST_TIMEOUT_MS = 5000;

interface CatalogView {
  readonly list: HTMLUListElement;
  readonly status: HTMLElement;
  readonly stats: HTMLElement;
  readonly template: HTMLTemplateElement;
}

const form = requireElement('#filters form', HTMLFormElement);
const list = requireElement('.exercise-list', HTMLUListElement);
const status = requireElement('#catalog-status', HTMLElement);
const stats = requireElement('#stats-grid', HTMLElement);
const template = requireElement('#exercise-card-template', HTMLTemplateElement);
const favoritesCounter = document.querySelector('#favorites-counter');
const counterElement = favoritesCounter instanceof HTMLElement ? favoritesCounter : null;

const view: CatalogView = { list, status, stats, template };
const service: ExerciseService = createMockService(readMockOptions(window.location.search));
const nextSignal = createLatestRequest();

function showLoading(target: CatalogView): void {
  target.list.setAttribute('aria-busy', 'true');
  target.status.textContent = 'Завантаження…';
}

function showError(target: CatalogView, message: string): void {
  target.list.removeAttribute('aria-busy');
  target.list.replaceChildren();
  target.status.textContent = message;
}

async function loadCatalog(
  dataService: ExerciseService,
  target: CatalogView,
  state: FilterState,
  signal: AbortSignal,
): Promise<void> {
  showLoading(target);
  const timeoutSignal = withTimeout(signal, REQUEST_TIMEOUT_MS);

  try {
    const found = await dataService.searchItems(state.query, timeoutSignal);
    const sorted = applyFilters(found, { ...state, query: '' });

    renderCatalog(sorted, target.list, target.template, {
      query: state.query,
      category: state.category,
      hasData: found.length > 0,
      onReset: () => {
        applyStateToForm(form, DEFAULT_STATE);
        requestCatalog(DEFAULT_STATE);
      },
    });
    renderStats(calculateStats(sorted), countByCategory(sorted), target.stats);
    target.list.removeAttribute('aria-busy');
    target.status.textContent = formatFoundCounter(sorted.length);
  } catch (error: unknown) {
    if (isAbortError(error) && signal.aborted) {
      return;
    }
    if (isAbortError(error)) {
      showError(target, 'Час очікування відповіді від сервісу вичерпано. Спробуйте ще раз.');
      console.error(error);
      return;
    }
    showError(target, 'Не вдалося завантажити каталог вправ. Спробуйте пізніше.');
    console.error(error);
  }
}

function requestCatalog(state: FilterState): void {
  void loadCatalog(service, view, state, nextSignal());
}

const debouncedSearch = debounce(() => {
  requestCatalog(readFilterState(new FormData(form)));
}, 250);

form.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();
  requestCatalog(readFilterState(new FormData(form)));
});

form.addEventListener('input', (event: Event) => {
  if (event.target instanceof HTMLInputElement && event.target.name === 'query') {
    debouncedSearch();
  }
});

form.addEventListener('change', (event: Event) => {
  if (event.target instanceof HTMLInputElement && event.target.type === 'radio') {
    requestCatalog(readFilterState(new FormData(form)));
  } else if (event.target instanceof HTMLSelectElement) {
    requestCatalog(readFilterState(new FormData(form)));
  }
});

form.addEventListener('reset', () => {
  applyStateToForm(form, DEFAULT_STATE);
  requestCatalog(DEFAULT_STATE);
});

list.addEventListener('click', (event: MouseEvent) => {
  handleCatalogClick(event, list, counterElement);
});

requestCatalog(readFilterState(new FormData(form)));
