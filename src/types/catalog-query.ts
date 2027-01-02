import type { DifficultyLevel, MuscleGroup } from './exercise.js';

export type SortKey =
  | 'title-asc'
  | 'title-desc'
  | 'reps-asc'
  | 'reps-desc'
  | 'date-desc'
  | 'difficulty-asc'
  | 'difficulty-desc';

export interface CatalogQuery {
  query: string;
  category: MuscleGroup | 'all';
  difficulty: DifficultyLevel | 'all';
  sort: SortKey;
  page: number;
}

export const PER_PAGE = 6;

export const DEFAULT_QUERY: CatalogQuery = {
  query: '',
  category: 'all',
  difficulty: 'all',
  sort: 'title-asc',
  page: 1,
};

export interface Page<T> {
  data: readonly T[];
  page: number;
  pages: number;
  total: number;
}
