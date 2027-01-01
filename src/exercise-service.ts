import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { Exercise, MuscleGroup, NewExercise } from './types/exercise.js';
import type { ExercisePatch } from './types/exercise-patch.js';
import type { Review } from './types/review.js';

export interface ExerciseService {
  getItems(signal?: AbortSignal): Promise<readonly Exercise[]>;
  getItem(id: string, signal?: AbortSignal): Promise<Exercise>;
  getItemsByCategory(
    category: MuscleGroup,
    signal?: AbortSignal,
  ): Promise<readonly Exercise[]>;
  searchItems(
    query: string,
    signal?: AbortSignal,
  ): Promise<readonly Exercise[]>;
  getReviews(
    exerciseId: string,
    signal?: AbortSignal,
  ): Promise<readonly Review[]>;
  getPage(query: CatalogQuery, signal?: AbortSignal): Promise<Page<Exercise>>;
  createItem(item: NewExercise, signal?: AbortSignal): Promise<Exercise>;
  updateItem(
    id: string,
    patch: ExercisePatch,
    signal?: AbortSignal,
  ): Promise<Exercise>;
  deleteItem(id: string, signal?: AbortSignal): Promise<void>;
}
