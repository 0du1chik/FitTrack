import { describe, expect, it } from 'vitest';
import {
  EXERCISE_FORMS,
  buildDetailsUrl,
  categoryLabel,
  difficultyLabel,
  formatDate,
  formatFavoritesCounter,
  formatFoundCounter,
  pluralize,
} from '../src/format.js';

describe('format utilities', () => {
  it.each([
    [0, 'вправ'],
    [1, 'вправа'],
    [2, 'вправи'],
    [4, 'вправи'],
    [5, 'вправ'],
    [11, 'вправ'],
    [14, 'вправ'],
    [21, 'вправа'],
    [22, 'вправи'],
    [25, 'вправ'],
  ])('pluralizes %i as "%s"', (count, expected) => {
    expect(pluralize(count, EXERCISE_FORMS)).toBe(expected);
  });

  it.each([
    [0, 'У вибраному 0 вправ'],
    [1, 'У вибраному 1 вправа'],
    [3, 'У вибраному 3 вправи'],
    [10, 'У вибраному 10 вправ'],
  ])('formats favorites counter for %i', (count, expected) => {
    expect(formatFavoritesCounter(count)).toBe(expected);
  });

  it('formats found counter correctly', () => {
    expect(formatFoundCounter(1)).toContain('1');
    expect(formatFoundCounter(5)).toContain('5');
  });

  it('builds details URL with encoded id', () => {
    expect(buildDetailsUrl('ex 1')).toBe('details.html?id=ex+1');
  });

  it.each(['chest', 'back', 'legs', 'shoulders', 'core', 'cardio'])(
    'returns non-empty label for category %s',
    (cat) => {
      expect(categoryLabel(cat as never).length).toBeGreaterThan(0);
    },
  );

  it.each(['easy', 'medium', 'hard'])(
    'returns non-empty label for difficulty %s',
    (diff) => {
      expect(difficultyLabel(diff as never).length).toBeGreaterThan(0);
    },
  );

  it('formats valid ISO dates and falls back on invalid input', () => {
    expect(formatDate('2026-12-30')).toContain('2026');
    expect(formatDate('not-a-date')).toBe('not-a-date');
  });
});
