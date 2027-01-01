import { handleCatalogClick } from './actions.js';
import { readCatalogQuery, writeCatalogQuery } from './catalog-query.js';
import { type CatalogView, renderCatalogState } from './catalog-view.js';
import { REQUEST_TIMEOUT_MS, readDataSource } from './config.js';
import { createService } from './create-service.js';
import { debounce } from './debounce.js';
import { requireElement } from './dom.js';
import { isAbortError } from './errors.js';
import type { ExerciseService } from './exercise-service.js';
import { fillFilterForm, readQueryFromForm } from './filter-form.js';
import { formatFavoritesCounter } from './format.js';
import { createLatestRequest, withTimeout } from './latest-request.js';
import { describeError, toListState } from './load-state.js';
import { updateWithTransition } from './motion.js';
import { readNotice } from './notice.js';
import { readLinkTarget, renderPagination } from './pagination-view.js';
import { retry } from './retry.js';
import {
  FAVORITES_KEY,
  loadFavorites,
  saveFavorites,
  toggleFavorite,
} from './storage.js';
import { initThemeSwitcher } from './theme.js';
import { type CatalogQuery, DEFAULT_QUERY } from './types/catalog-query.js';

initThemeSwitcher();
function getSafeLocalStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
const safeStorage = getSafeLocalStorage();
const form = requireElement('#filters form', HTMLFormElement);
const list = requireElement('.exercise-list', HTMLUListElement);
const status = requireElement('#catalog-status', HTMLElement);
const stats = requireElement('#stats-grid', HTMLElement);
const template = requireElement('#exercise-card-template', HTMLTemplateElement);
const catalogHeading = requireElement('#catalog-heading', HTMLElement);
const pagination = requireElement('#pagination', HTMLElement);

const noticeEl = document.getElementById('page-notice');
const favoritesCounter = document.querySelector('#favorites-counter');
const counterElement =
  favoritesCounter instanceof HTMLElement ? favoritesCounter : null;

const emptyBox = document.getElementById('catalog-empty');
const errorBox = document.getElementById('catalog-error');
const errorText = document.getElementById('catalog-error-text');
const retryBtn = document.getElementById('catalog-retry-btn');
const retryButton = retryBtn instanceof HTMLButtonElement ? retryBtn : null;
const emptyResetBtn = document.getElementById('empty-reset-btn');
const emptyResetButton =
  emptyResetBtn instanceof HTMLButtonElement ? emptyResetBtn : null;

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

const service = createService(readDataSource(new URL(window.location.href)));
const nextSignal = createLatestRequest();
let currentQuery = DEFAULT_QUERY;
let favorites =
  safeStorage !== null ? loadFavorites(safeStorage) : new Set<string>();

function showStorageNotice(message: string): void {
  if (noticeEl === null) {
    return;
  }
  noticeEl.textContent = message;
  noticeEl.hidden = false;
}

function updateFavoritesCounter(count: number): void {
  if (counterElement === null) {
    return;
  }
  counterElement.textContent = formatFavoritesCounter(count);
}

function syncFavoriteButtons(): void {
  const buttons = list.querySelectorAll<HTMLButtonElement>(
    'button[aria-pressed]',
  );
  for (const button of buttons) {
    const card = button.closest<HTMLElement>('[data-id]');
    const id = card?.dataset.id;
    if (id !== undefined) {
      button.setAttribute('aria-pressed', String(favorites.has(id)));
    }
  }
}

function showNoticeFromUrl(): void {
  const params = new URLSearchParams(window.location.search);
  const notice = readNotice(params);
  if (notice === null) {
    return;
  }
  showStorageNotice(notice.message);
  params.delete('notice');
  const nextSearch = params.toString();
  const cleanUrl = `${window.location.pathname}${nextSearch === '' ? '' : `?${nextSearch}`}${window.location.hash}`;
  window.history.replaceState(null, '', cleanUrl);
}

function updateUrl(
  query: CatalogQuery,
  mode: 'push' | 'replace' | 'none',
): void {
  if (mode === 'none') {
    return;
  }
  const search = writeCatalogQuery(query);
  const targetUrl = `${window.location.pathname}${search}`;
  if (mode === 'push') {
    window.history.pushState(null, '', targetUrl);
  } else {
    window.history.replaceState(null, '', targetUrl);
  }
}

async function loadCatalog(
  dataService: ExerciseService,
  target: CatalogView,
  query: CatalogQuery,
  signal: AbortSignal,
  focusHeading: boolean,
): Promise<void> {
  renderCatalogState(target, { status: 'loading' }, query.query);
  pagination.hidden = true;

  try {
    const pageResult = await retry(
      () => dataService.getPage(query, withTimeout(signal, REQUEST_TIMEOUT_MS)),
      { attempts: 3, baseDelayMs: 500, signal },
    );

    if (pageResult.page !== query.page) {
      currentQuery = { ...query, page: pageResult.page };
      updateUrl(currentQuery, 'replace');
    }

    await updateWithTransition(() => {
      renderCatalogState(target, toListState(pageResult.data), query.query);
      renderPagination(pagination, pageResult, currentQuery);
      syncFavoriteButtons();
    });

    if (focusHeading) {
      catalogHeading.focus();
    }
  } catch (error: unknown) {
    if (isAbortError(error) && signal.aborted) {
      return;
    }
    console.error(error);
    const info = describeError(error);
    renderCatalogState(
      target,
      { status: 'error', message: info.message, canRetry: info.canRetry },
      query.query,
    );
  }
}

function requestCatalog(
  query: CatalogQuery,
  historyMode: 'push' | 'replace' | 'none' = 'none',
  focusHeading = false,
): void {
  currentQuery = query;
  updateUrl(query, historyMode);
  void loadCatalog(service, view, query, nextSignal(), focusHeading);
}

const debouncedSearch = debounce(() => {
  requestCatalog(readQueryFromForm(form), 'replace');
}, 250);

form.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();
  requestCatalog(readQueryFromForm(form), 'push');
});

form.addEventListener('input', (event: Event) => {
  if (
    event.target instanceof HTMLInputElement &&
    event.target.name === 'query'
  ) {
    debouncedSearch();
  }
});

form.addEventListener('change', (event: Event) => {
  if (
    (event.target instanceof HTMLInputElement &&
      event.target.type === 'radio') ||
    event.target instanceof HTMLSelectElement
  ) {
    requestCatalog(readQueryFromForm(form), 'push');
  }
});

form.addEventListener('reset', () => {
  fillFilterForm(form, DEFAULT_QUERY);
  requestCatalog(DEFAULT_QUERY, 'push');
});

pagination.addEventListener('click', (event: MouseEvent) => {
  const targetPage = readLinkTarget(event);
  if (targetPage === null) {
    return;
  }
  event.preventDefault();
  requestCatalog({ ...currentQuery, page: targetPage }, 'push', true);
});

window.addEventListener('popstate', () => {
  const queryFromUrl = readCatalogQuery(
    new URLSearchParams(window.location.search),
  );
  fillFilterForm(form, queryFromUrl);
  requestCatalog(queryFromUrl, 'none');
});

list.addEventListener('click', (event: MouseEvent) => {
  const target =
    event.target instanceof Element
      ? event.target.closest('button[aria-pressed]')
      : null;
  const card = target?.closest<HTMLElement>('[data-id]');
  const id = card?.dataset.id;

  handleCatalogClick(event, list, counterElement);

  if (target !== null && id !== undefined) {
    favorites = toggleFavorite(favorites, id);
    const saved =
      safeStorage !== null ? saveFavorites(safeStorage, favorites) : false;
    if (!saved) {
      showStorageNotice('Не вдалося зберегти вибране в браузері.');
    }
    updateFavoritesCounter(favorites.size);
  }
});

window.addEventListener('storage', (event: StorageEvent) => {
  if (event.key !== FAVORITES_KEY) {
    return;
  }
  if (safeStorage === null) {
    return;
  }
  favorites = loadFavorites(safeStorage);
  syncFavoriteButtons();
  updateFavoritesCounter(favorites.size);
});

retryButton?.addEventListener('click', () => {
  requestCatalog(currentQuery, 'none');
});

emptyResetButton?.addEventListener('click', () => {
  fillFilterForm(form, DEFAULT_QUERY);
  requestCatalog(DEFAULT_QUERY, 'push');
});

updateFavoritesCounter(favorites.size);
showNoticeFromUrl();
const initialQuery = readCatalogQuery(
  new URLSearchParams(window.location.search),
);
fillFilterForm(form, initialQuery);
requestCatalog(initialQuery, 'none');
