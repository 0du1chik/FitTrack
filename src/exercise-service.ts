import type { Exercise, MuscleGroup } from './types/exercise.js';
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
  getReviews(exerciseId: string, signal?: AbortSignal): Promise<readonly Review[]>;
}