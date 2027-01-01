import { describe, expect, it } from 'vitest';
import {
  buildDetailsUrl,
  categoryLabel,
  difficultyLabel,
  EXERCISE_FORMS,
  formatDate,
  formatFavoritesCounter,
  formatFoundCounter,
  pluralize,
} from '../src/format.js';

describe('format utilities', () => {
  it('pluralizes Ukrainian exercise forms correctly', () => {
    expect(pluralize(1, EXERCISE_FORMS)).toBe('вправа');
    expect(pluralize(2, EXERCISE_FORMS)).toBe('вправи');
    expect(pluralize(5, EXERCISE_FORMS)).toBe('вправ');
    expect(pluralize(11, EXERCISE_FORMS)).toBe('вправ');
    expect(pluralize(21, EXERCISE_FORMS)).toBe('вправа');
  });

  it('formats counters', () => {
    expect(formatFavoritesCounter(0)).toBe('У вибраному 0 вправ');
    expect(formatFavoritesCounter(1)).toBe('У вибраному 1 вправа');
    expect(formatFoundCounter(3)).toBe('Знайдено 3 вправи');
  });

  it('builds details URL with encoded id', () => {
    expect(buildDetailsUrl('ex-1')).toBe('details.html?id=ex-1');
  });

  it('returns readable category and difficulty labels', () => {
    expect(categoryLabel('legs')).toBe('Ноги');
    expect(categoryLabel('chest')).toBe('Грудні');
    expect(difficultyLabel('easy')).toBe('Початковий');
    expect(difficultyLabel('hard')).toBe('Просунутий');
  });

  it('formats valid ISO dates and falls back on invalid input', () => {
    expect(formatDate('not-a-date')).toBe('not-a-date');
    expect(formatDate('2026-05-01')).toContain('2026');
  });
});
