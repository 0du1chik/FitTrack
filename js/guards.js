import { DIFFICULTY_LEVELS, EXERCISE_UNITS, MUSCLE_GROUPS, } from './types/exercise.js';
import { SORT_KEYS } from './types/filter-state.js';
export function isMuscleGroup(value) {
    return MUSCLE_GROUPS.some((group) => group === value);
}
export function isCategoryFilter(value) {
    return value === 'all' || isMuscleGroup(value);
}
export function isDifficultyLevel(value) {
    return DIFFICULTY_LEVELS.some((level) => level === value);
}
export function isExerciseUnit(value) {
    return EXERCISE_UNITS.some((unit) => unit === value);
}
export function isSortKey(value) {
    return SORT_KEYS.some((key) => key === value);
}
//# sourceMappingURL=guards.js.map