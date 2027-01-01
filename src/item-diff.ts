import type { Exercise, NewExercise } from './types/exercise.js';
import type { ExercisePatch } from './types/exercise-patch.js';

export const EDITABLE_FIELDS: readonly (keyof NewExercise)[] = [
  'code',
  'title',
  'category',
  'categoryLabel',
  'difficulty',
  'difficultyLabel',
  'baseReps',
  'unit',
  'updatedAt',
  'image',
  'imageAlt',
  'imageCaption',
  'shortDesc',
  'description',
  'techniqueNotes',
  'isAvailable',
  'isBase',
  'programLevels',
];

function isSameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function copyField(
  patch: ExercisePatch,
  source: NewExercise,
  key: keyof NewExercise,
): void {
  Object.assign(patch, { [key]: source[key] });
}

export function diffItem(
  original: Exercise,
  edited: NewExercise,
): ExercisePatch {
  const patch: ExercisePatch = {};
  for (const key of EDITABLE_FIELDS) {
    if (!isSameValue(original[key], edited[key])) {
      copyField(patch, edited, key);
    }
  }
  return patch;
}

export function isEmptyPatch(patch: ExercisePatch): boolean {
  return Object.keys(patch).length === 0;
}
