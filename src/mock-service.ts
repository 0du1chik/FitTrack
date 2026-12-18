import { normalize } from './collection.js';
import { exercises } from './data.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import type { ExerciseService } from './exercise-service.js';
import { isExercise, isReview, parseList, parseOne } from './parse.js';
import { reviews } from './reviews-data.js';
import type { Exercise, MuscleGroup } from './types/exercise.js';
import type { Review } from './types/review.js';

export interface MockOptions {
  readonly minDelayMs: number;
  readonly maxDelayMs: number;
  readonly failureRate: number;
  readonly random: () => number;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
};

function pickDelay(options: MockOptions): number {
  const min = Math.max(0, options.minDelayMs);
  const max = Math.max(min, options.maxDelayMs);
  return Math.round(min + options.random() * (max - min));
}

async function respond(
  body: unknown,
  options: MockOptions,
  signal?: AbortSignal,
): Promise<string> {
  await delay(pickDelay(options), signal);
  if (options.random() < options.failureRate) {
    throw new ServiceError('Сервіс тимчасово недоступний');
  }
  return JSON.stringify(body);
}

export function readMockOptions(search: string): MockOptions {
  const params = new URLSearchParams(search);
  const rawDelay = params.get('delay');
  const rawFailureRate = params.get('failureRate');

  let minDelayMs = DEFAULT_MOCK_OPTIONS.minDelayMs;
  let maxDelayMs = DEFAULT_MOCK_OPTIONS.maxDelayMs;
  if (rawDelay !== null && rawDelay.trim() !== '') {
    const parsedDelay = Number(rawDelay);
    if (Number.isFinite(parsedDelay) && parsedDelay >= 0) {
      minDelayMs = parsedDelay;
      maxDelayMs = parsedDelay;
    }
  }

  let failureRate = DEFAULT_MOCK_OPTIONS.failureRate;
  if (rawFailureRate !== null && rawFailureRate.trim() !== '') {
    const parsedRate = Number(rawFailureRate);
    if (Number.isFinite(parsedRate) && parsedRate >= 0 && parsedRate <= 1) {
      failureRate = parsedRate;
    }
  }

  return {
    minDelayMs,
    maxDelayMs,
    failureRate,
    random: DEFAULT_MOCK_OPTIONS.random,
  };
}

export function createMockService(
  options: MockOptions = DEFAULT_MOCK_OPTIONS,
  itemsSource: readonly Exercise[] = exercises,
  reviewsSource: readonly Review[] = reviews,
): ExerciseService {
  return {
    async getItems(signal?: AbortSignal): Promise<readonly Exercise[]> {
      const json = await respond(itemsSource, options, signal);
      return parseList(json, isExercise);
    },

    async getItem(id: string, signal?: AbortSignal): Promise<Exercise> {
      const found = itemsSource.find((item) => item.id === id) ?? null;
      const json = await respond(found, options, signal);
      const parsed = parseOne(json, isExercise);
      if (parsed === null) {
        throw new NotFoundError(id);
      }
      return parsed;
    },

    async getItemsByCategory(
      category: MuscleGroup,
      signal?: AbortSignal,
    ): Promise<readonly Exercise[]> {
      const filtered = itemsSource.filter((item) => item.category === category);
      const json = await respond(filtered, options, signal);
      return parseList(json, isExercise);
    },

    async searchItems(
      query: string,
      signal?: AbortSignal,
    ): Promise<readonly Exercise[]> {
      const needle = normalize(query);
      const matched =
        needle === ''
          ? itemsSource
          : itemsSource.filter((item) => {
              const haystack = [
                item.title,
                item.shortDesc,
                item.description,
                item.techniqueNotes ?? '',
              ]
                .map(normalize)
                .join(' ');
              return haystack.includes(needle);
            });
      const json = await respond(matched, options, signal);
      return parseList(json, isExercise);
    },

    async getReviews(
      exerciseId: string,
      signal?: AbortSignal,
    ): Promise<readonly Review[]> {
      const matched = reviewsSource.filter((rev) => rev.exerciseId === exerciseId);
      const json = await respond(matched, options, signal);
      return parseList(json, isReview);
    },
  };
}
