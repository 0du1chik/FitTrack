import { handleCatalogClick } from './actions.js';
import { renderCatalogState, type CatalogView } from './catalog-view.js';
import { applyFilters } from './collection.js';
import { readDataSource, REQUEST_TIMEOUT_MS } from './config.js';
import { createService } from './create-service.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { isAbortError } from './errors.js';
import type { ExerciseService } from './exercise-service.js';
import { applyStateToForm, readFilterState } from './filters.js';
import { createLatestRequest, withTimeout } from './latest-request.js';
import { describeError, toListState } from './load-state.js';
import { retry } from './retry.js';
import { DEFAULT_STATE, type FilterState } from './types/filter-state.js';

const form = requireElement('#filters form', HTMLFormElement);
const list = requireElement('.exercise-list', HTMLUListElement);
const status = requireElement('#catalog-status', HTMLElement);
const stats = requireElement('#stats-grid', HTMLElement);
const template = requireElement('#exercise-card-template', HTMLTemplateElement);

const favoritesCounter = document.querySelector('#favorites-counter');
const counterElement = favoritesCounter instanceof HTMLElement ? favoritesCounter : null;

const emptyBox = document.getElementById('catalog-empty');
const errorBox = document.getElementById('catalog-error');
const errorText = document.getElementById('catalog-error-text');
const retryBtn = document.getElementById('catalog-retry-btn');
const retryButton = retryBtn instanceof HTMLButtonElement ? retryBtn : null;
const emptyResetBtn = document.getElementById('empty-reset-btn');
const emptyResetButton = emptyResetBtn instanceof HTMLButtonElement ? emptyResetBtn : null;

const view: CatalogView = {
  list,
  status,
  stats,
  template,
  emptyBox,
  errorBox,
  errorText,
  retryButton,
};

const service: ExerciseService = createService(readDataSource(new URL(window.location.href)));
const nextSignal = createLatestRequest();
let currentState: FilterState = DEFAULT_STATE;

async function loadCatalog(
  dataService: ExerciseService,
  target: CatalogView,
  state: FilterState,
  signal: AbortSignal,
): Promise<void> {
  renderCatalogState(target, { status: 'loading' }, state.query);

  try {
    const found = await retry(
      () => dataService.searchItems(state.query, withTimeout(signal, REQUEST_TIMEOUT_MS)),
      { attempts: 3, baseDelayMs: 500, signal },
    );

    const sorted = applyFilters(found, { ...state, query: '' });
    renderCatalogState(target, toListState(sorted), state.query);
  } catch (error: unknown) {
    if (isAbortError(error) && signal.aborted) {
      return;
    }
    console.error(error);
    const info = describeError(error);
    renderCatalogState(
      target,
      { status: 'error', message: info.message, canRetry: info.canRetry },
      state.query,
    );
  }
}

function requestCatalog(state: FilterState): void {
  currentState = state;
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

retryButton?.addEventListener('click', () => {
  requestCatalog(currentState);
});

emptyResetButton?.addEventListener('click', () => {
  applyStateToForm(form, DEFAULT_STATE);
  requestCatalog(DEFAULT_STATE);
});

requestCatalog(readFilterState(new FormData(form)));
