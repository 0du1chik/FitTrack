import type { Exercise, MuscleGroup } from './types/exercise.js';
import type { FilterState, SortKey } from './types/filter-state.js';

export type Comparator<T> = (a: T, b: T) => number;

export interface CatalogStats {
  total: number;
  availableCount: number;
  baseCount: number;
  averageReps: number | null;
  minReps: number | null;
  maxReps: number | null;
}

export type LookupResult =
  | { status: 'found'; item: Exercise }
  | { status: 'not-found'; id: string | null };

const collator = new Intl.Collator('uk-UA', { sensitivity: 'base' });

export function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function matchesQuery(item: Exercise, normalizedQuery: string): boolean {
  if (normalizedQuery === '') {
    return true;
  }
  return (
    normalize(item.title).includes(normalizedQuery) ||
    normalize(item.shortDesc).includes(normalizedQuery) ||
    normalize(item.code).includes(normalizedQuery)
  );
}

export function filterByQuery(
  items: readonly Exercise[],
  query: string,
): readonly Exercise[] {
  const needle = normalize(query);
  if (needle === '') {
    return items;
  }
  return items.filter((item) => matchesQuery(item, needle));
}

export function filterByCategory(
  items: readonly Exercise[],
  category: MuscleGroup | 'all',
): readonly Exercise[] {
  if (category === 'all') {
    return items;
  }
  return items.filter((item) => item.category === category);
}

export function compareByTitleAsc(a: Exercise, b: Exercise): number {
  return collator.compare(a.title, b.title);
}

export function compareByRepsAsc(a: Exercise, b: Exercise): number {
  return a.baseReps - b.baseReps || collator.compare(a.title, b.title);
}

export function compareByDateDesc(a: Exercise, b: Exercise): number {
  return (
    b.updatedAt.localeCompare(a.updatedAt) || collator.compare(a.title, b.title)
  );
}

const COMPARATORS = {
  'title-asc': compareByTitleAsc,
  'title-desc': (a, b) => compareByTitleAsc(b, a),
  'reps-asc': compareByRepsAsc,
  'reps-desc': (a, b) => compareByRepsAsc(b, a),
  'date-desc': compareByDateDesc,
} satisfies Record<SortKey, Comparator<Exercise>>;

export function getComparator(sortKey: SortKey): Comparator<Exercise> {
  return COMPARATORS[sortKey];
}

export function applyFilters(
  items: readonly Exercise[],
  state: FilterState,
): readonly Exercise[] {
  const byCategory = filterByCategory(items, state.category);
  const byQuery = filterByQuery(byCategory, state.query);
  return byQuery.toSorted(getComparator(state.sort));
}

export function calculateStats(items: readonly Exercise[]): CatalogStats {
  const total = items.length;
  if (total === 0) {
    return {
      total: 0,
      availableCount: 0,
      baseCount: 0,
      averageReps: null,
      minReps: null,
      maxReps: null,
    };
  }

  let availableCount = 0;
  let baseCount = 0;
  let repsSum = 0;
  let minReps = Infinity;
  let maxReps = -Infinity;

  for (const item of items) {
    if (item.isAvailable) {
      availableCount += 1;
    }
    if (item.isBase) {
      baseCount += 1;
    }
    repsSum += item.baseReps;
    if (item.baseReps < minReps) {
      minReps = item.baseReps;
    }
    if (item.baseReps > maxReps) {
      maxReps = item.baseReps;
    }
  }

  return {
    total,
    availableCount,
    baseCount,
    averageReps: Math.round((repsSum / total) * 10) / 10,
    minReps,
    maxReps,
  };
}

function createEmptyCounts(): Record<MuscleGroup, number> {
  return {
    chest: 0,
    back: 0,
    legs: 0,
    shoulders: 0,
    core: 0,
    cardio: 0,
  };
}

export function countByCategory(
  items: readonly Exercise[],
): Record<MuscleGroup, number> {
  const counts = createEmptyCounts();
  for (const item of items) {
    counts[item.category] += 1;
  }
  return counts;
}

export function findById<T extends { readonly id: string }>(
  items: readonly T[],
  id: string,
): T | undefined {
  return items.find((item) => item.id === id);
}

export function lookupItem(
  items: readonly Exercise[],
  id: string | null,
): LookupResult {
  const item = id === null ? undefined : findById(items, id);
  return item === undefined
    ? { status: 'not-found', id }
    : { status: 'found', item };
}
