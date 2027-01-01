import { describe, expect, it } from 'vitest';
import { diffItem, isEmptyPatch } from '../src/item-diff.js';
import type { Exercise, NewExercise } from '../src/types/exercise.js';

const baseExercise: Exercise = {
  id: 'ex-1',
  code: 'EX-1',
  title: 'Присідання',
  category: 'legs',
  categoryLabel: 'Ноги',
  difficulty: 'medium',
  difficultyLabel: 'Середній',
  baseReps: 10,
  unit: 'повт.',
  updatedAt: '2026-05-01',
  image: 'images/squat-800.webp',
  imageAlt: 'Присідання',
  imageCaption: 'Присідання зі штангою',
  shortDesc: 'Базова вправа для ніг',
  description: 'Повний опис техніки',
  techniqueNotes: null,
  isAvailable: true,
  isBase: true,
  programLevels: [],
};

describe('item-diff', () => {
  it('returns an empty patch when nothing changed', () => {
    const edited: NewExercise = { ...baseExercise };
    const patch = diffItem(baseExercise, edited);

    expect(isEmptyPatch(patch)).toBe(true);
    expect(patch).toEqual({});
  });

  it('returns only modified fields', () => {
    const edited: NewExercise = {
      ...baseExercise,
      title: 'Присідання зі штангою',
      baseReps: 12,
    };
    const patch = diffItem(baseExercise, edited);

    expect(isEmptyPatch(patch)).toBe(false);
    expect(patch).toEqual({
      title: 'Присідання зі штангою',
      baseReps: 12,
    });
  });
});
