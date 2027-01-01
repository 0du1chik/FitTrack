import type { ExerciseService } from './exercise-service.js';
import type { Exercise } from './types/exercise.js';
import type { Review } from './types/review.js';

export interface DetailsData {
  readonly item: Exercise;
  readonly reviews: readonly Review[] | null;
  readonly related: readonly Exercise[];
}

export async function loadDetails(
  service: ExerciseService,
  id: string,
  signal?: AbortSignal,
): Promise<DetailsData> {
  const [itemResult, reviewsResult] = await Promise.allSettled([
    service.getItem(id, signal),
    service.getReviews(id, signal),
  ]);

  if (itemResult.status === 'rejected') {
    throw itemResult.reason;
  }

  const item = itemResult.value;
  const sameCategory = await service.getItemsByCategory(item.category, signal);
  const related = sameCategory
    .filter(
      (other) => other.id !== item.id && other.difficulty !== item.difficulty,
    )
    .slice(0, 3);

  return {
    item,
    reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
    related,
  };
}
