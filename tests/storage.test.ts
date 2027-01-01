import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FAVORITES_KEY,
  THEME_KEY,
  loadFavorites,
  loadTheme,
  parseFavorites,
  parseTheme,
  saveFavorites,
  saveTheme,
  toggleFavorite,
} from '../src/storage.js';

describe('storage module', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    [null, []],
    ['', []],
    ['{broken', []],
    ['[1,2]', []],
    ['{"a":1}', []],
    ['["ex-2","ex-1","ex-1"]', ['ex-1', 'ex-2']],
  ])('parseFavorites handles %s safely', (raw, expected) => {
    expect([...parseFavorites(raw)].sort()).toEqual(expected);
  });

  it.each([
    [null, 'system'],
    ['light', 'light'],
    ['dark', 'dark'],
    ['system', 'system'],
    ['purple', 'system'],
    ['', 'system'],
  ])('parseTheme maps %s to %s', (raw, expected) => {
    expect(parseTheme(raw)).toBe(expected);
  });

  it('toggles favorite id in set without mutating original', () => {
    const initial = new Set<string>(['ex-1']);
    const added = toggleFavorite(initial, 'ex-2');
    expect(added.has('ex-2')).toBe(true);
    expect(initial.has('ex-2')).toBe(false);

    const removed = toggleFavorite(added, 'ex-1');
    expect(removed.has('ex-1')).toBe(false);
  });

  it('saves and loads favorites from storage', () => {
    const saved = saveFavorites(localStorage, new Set(['ex-3', 'ex-1']));
    expect(saved).toBe(true);
    expect([...loadFavorites(localStorage)].sort()).toEqual(['ex-1', 'ex-3']);
  });

  it('returns false when storage throws QuotaExceededError on saveFavorites', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    expect(saveFavorites(localStorage, new Set(['ex-1']))).toBe(false);
  });

  it('saves and loads theme preference', () => {
    expect(saveTheme(localStorage, 'dark')).toBe(true);
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');
    expect(loadTheme(localStorage)).toBe('dark');
  });

  it('handles corrupted favorites value in storage without throwing', () => {
    localStorage.setItem(FAVORITES_KEY, '{broken');
    expect(loadFavorites(localStorage).size).toBe(0);
  });
});
