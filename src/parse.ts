import { isDifficultyLevel, isExerciseUnit, isMuscleGroup } from './guards.js';
import type { Exercise, ProgramLevel } from './types/exercise.js';
import type { Review } from './types/review.js';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isProgramLevel(value: unknown): value is ProgramLevel {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value['level'] === 'string' &&
    typeof value['sets'] === 'number' &&
    typeof value['reps'] === 'string' &&
    typeof value['percent1RM'] === 'number'
  );
}

export function isExercise(value: unknown): value is Exercise {
  if (!isRecord(value)) {
    return false;
  }
  const category = value['category'];
  const difficulty = value['difficulty'];
  const unit = value['unit'];
  const programLevels = value['programLevels'];
  const techniqueNotes = value['techniqueNotes'];

  return (
    typeof value['id'] === 'string' &&
    typeof value['code'] === 'string' &&
    typeof value['title'] === 'string' &&
    typeof category === 'string' &&
    isMuscleGroup(category) &&
    typeof value['categoryLabel'] === 'string' &&
    typeof difficulty === 'string' &&
    isDifficultyLevel(difficulty) &&
    typeof value['difficultyLabel'] === 'string' &&
    typeof value['baseReps'] === 'number' &&
    typeof unit === 'string' &&
    isExerciseUnit(unit) &&
    typeof value['updatedAt'] === 'string' &&
    typeof value['image'] === 'string' &&
    typeof value['imageAlt'] === 'string' &&
    typeof value['imageCaption'] === 'string' &&
    typeof value['shortDesc'] === 'string' &&
    typeof value['description'] === 'string' &&
    (techniqueNotes === null || typeof techniqueNotes === 'string') &&
    typeof value['isAvailable'] === 'boolean' &&
    typeof value['isBase'] === 'boolean' &&
    Array.isArray(programLevels) &&
    programLevels.every(isProgramLevel)
  );
}

export function isReview(value: unknown): value is Review {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value['id'] === 'string' &&
    typeof value['exerciseId'] === 'string' &&
    typeof value['author'] === 'string' &&
    typeof value['rating'] === 'number' &&
    typeof value['comment'] === 'string' &&
    typeof value['createdAt'] === 'string'
  );
}

export function parseList<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): T[] {
  const data: unknown = JSON.parse(json);
  if (!Array.isArray(data)) {
    return [];
  }
  const values: readonly unknown[] = data;
  return values.filter(isItem);
}

export function parseOne<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): T | null {
  const data: unknown = JSON.parse(json);
  return isItem(data) ? data : null;
}
