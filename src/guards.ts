import {
  DIFFICULTY_LEVELS,
  EXERCISE_UNITS,
  MUSCLE_GROUPS,
  type DifficultyLevel,
  type ExerciseUnit,
  type MuscleGroup,
} from './types/exercise.js';
import { SORT_KEYS, type SortKey } from './types/filter-state.js';

export function isMuscleGroup(value: string): value is MuscleGroup {
  return MUSCLE_GROUPS.some((group) => group === value);
}

export function isCategoryFilter(value: string): value is MuscleGroup | 'all' {
  return value === 'all' || isMuscleGroup(value);
}

export function isDifficultyLevel(value: string): value is DifficultyLevel {
  return DIFFICULTY_LEVELS.some((level) => level === value);
}

export function isExerciseUnit(value: string): value is ExerciseUnit {
  return EXERCISE_UNITS.some((unit) => unit === value);
}

export function isSortKey(value: string): value is SortKey {
  return SORT_KEYS.some((key) => key === value);
}
