import {
  THEME_KEY,
  type ThemePreference,
  loadTheme,
  parseTheme,
  saveTheme,
} from './storage.js';
import { readFavorites } from './favorites.js';
import { formatFavoritesCounter } from './format.js';

export function applyTheme(theme: ThemePreference): void {
  if (theme === 'light' || theme === 'dark') {
    document.documentElement.dataset.theme = theme;
  } else {
    delete document.documentElement.dataset.theme;
  }
}

export function initThemeSwitcher(
  storage: Storage = window.localStorage,
): void {
  const counterEl = document.querySelector<HTMLElement>('.favorites-counter');
  if (counterEl !== null) {
    counterEl.textContent = formatFavoritesCounter(readFavorites().size);
  }
  const current = loadTheme(storage);
  applyTheme(current);

  const fieldset = document.querySelector<HTMLFieldSetElement>(
    'fieldset[data-theme-switcher]',
  );
  if (fieldset === null) {
    return;
  }

  const syncInputs = (theme: ThemePreference): void => {
    const inputs = fieldset.querySelectorAll<HTMLInputElement>(
      'input[type="radio"][name="theme"]',
    );
    for (const input of inputs) {
      input.checked = input.value === theme;
    }
  };

  syncInputs(current);

  fieldset.addEventListener('change', (event: Event) => {
    if (!(event.target instanceof HTMLInputElement)) {
      return;
    }
    const nextTheme = parseTheme(event.target.value);
    applyTheme(nextTheme);
    saveTheme(storage, nextTheme);
  });

  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.key !== THEME_KEY) {
      return;
    }
    const nextTheme = loadTheme(storage);
    applyTheme(nextTheme);
    syncInputs(nextTheme);
  });
}
