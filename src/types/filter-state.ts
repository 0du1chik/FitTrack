import type { MuscleGroup } from './exercise.js';

export const SORT_KEYS = [
  'title-asc',
  'title-desc',
  'reps-asc',
  'reps-desc',
  'date-desc',
] as const;

export type SortKey = (typeof SORT_KEYS)[number];

export interface FilterState {
  query: string;
  category: MuscleGroup | 'all';
  sort: SortKey;
}

export const DEFAULT_STATE: FilterState = {
  query: '',
  category: 'all',
  sort: 'title-asc',
};
