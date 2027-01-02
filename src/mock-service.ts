import { normalize } from './collection.js';
import { exercises } from './data.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import type { ExerciseService } from './exercise-service.js';
import { paginate } from './paginate.js';
import { isExercise, isReview, parseList, parseOne } from './parse.js';
import { reviews } from './reviews-data.js';
import {
  type CatalogQuery,
  type Page,
  PER_PAGE,
  type SortKey,
} from './types/catalog-query.js';
import type { Exercise, MuscleGroup, NewExercise } from './types/exercise.js';
import type { ExercisePatch } from './types/exercise-patch.js';
import type { Review } from './types/review.js';

export interface MockOptions {
  readonly minDelayMs: number;
  readonly maxDelayMs: number;
  readonly failureRate: number;
  readonly random: () => number;
  readonly generateId?: () => string;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
  generateId: () => crypto.randomUUID(),
};

const DIFFICULTY_RANK = {
  easy: 1,
  medium: 2,
  hard: 3,
} as const;

const ukCollator = new Intl.Collator('uk-UA');

function sortExercises(items: readonly Exercise[], sort: SortKey): Exercise[] {
  const copy = [...items];
  switch (sort) {
    case 'title-asc':
      return copy.sort((a, b) => ukCollator.compare(a.title, b.title));
    case 'title-desc':
      return copy.sort((a, b) => ukCollator.compare(b.title, a.title));
    case 'reps-asc':
      return copy.sort(
        (a, b) =>
          a.baseReps - b.baseReps || ukCollator.compare(a.title, b.title),
      );
    case 'reps-desc':
      return copy.sort(
        (a, b) =>
          b.baseReps - a.baseReps || ukCollator.compare(a.title, b.title),
      );
    case 'date-desc':
      return copy.sort(
        (a, b) =>
          b.updatedAt.localeCompare(a.updatedAt) ||
          ukCollator.compare(a.title, b.title),
      );
    case 'difficulty-asc':
      return copy.sort(
        (a, b) =>
          DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty] ||
          ukCollator.compare(a.title, b.title),
      );
    case 'difficulty-desc':
      return copy.sort(
        (a, b) =>
          DIFFICULTY_RANK[b.difficulty] - DIFFICULTY_RANK[a.difficulty] ||
          ukCollator.compare(a.title, b.title),
      );
  }
}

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
    generateId: DEFAULT_MOCK_OPTIONS.generateId,
  };
}

export function createMockService(
  options: MockOptions = DEFAULT_MOCK_OPTIONS,
  itemsSource: readonly Exercise[] = exercises,
  reviewsSource: readonly Review[] = reviews,
): ExerciseService {
  let items: Exercise[] = [...itemsSource];
  const makeId = options.generateId ?? (() => crypto.randomUUID());

  return {
    async getItems(signal?: AbortSignal): Promise<readonly Exercise[]> {
      const json = await respond(items, options, signal);
      return parseList(json, isExercise);
    },

    async getItem(id: string, signal?: AbortSignal): Promise<Exercise> {
      const found = items.find((item) => item.id === id) ?? null;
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
      const filtered = items.filter((item) => item.category === category);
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
          ? items
          : items.filter((item) => {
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
      const matched = reviewsSource.filter(
        (rev) => rev.exerciseId === exerciseId,
      );
      const json = await respond(matched, options, signal);
      return parseList(json, isReview);
    },

    async getPage(
      query: CatalogQuery,
      signal?: AbortSignal,
    ): Promise<Page<Exercise>> {
      const needle = normalize(query.query);
      const filtered = items.filter((item) => {
        if (query.category !== 'all' && item.category !== query.category) {
          return false;
        }
        if (
          query.difficulty !== 'all' &&
          item.difficulty !== query.difficulty
        ) {
          return false;
        }
        if (needle === '') {
          return true;
        }
        return (
          normalize(item.title).includes(needle) ||
          normalize(item.description).includes(needle)
        );
      });
      const sorted = sortExercises(filtered, query.sort);
      const pageResult = paginate(sorted, query.page, PER_PAGE);
      const json = await respond(pageResult.data, options, signal);
      const data = parseList(json, isExercise);
      return {
        data,
        page: pageResult.page,
        pages: pageResult.pages,
        total: pageResult.total,
      };
    },

    async createItem(
      item: NewExercise,
      signal?: AbortSignal,
    ): Promise<Exercise> {
      const created: Exercise = { ...item, id: makeId() };
      const json = await respond(created, options, signal);
      const parsed = parseOne(json, isExercise);
      if (parsed === null) {
        throw new ServiceError('Не вдалося створити позицію');
      }
      items = [...items, parsed];
      return parsed;
    },

    async updateItem(
      id: string,
      patch: ExercisePatch,
      signal?: AbortSignal,
    ): Promise<Exercise> {
      const existing = items.find((item) => item.id === id);
      if (existing === undefined) {
        await respond(null, options, signal);
        throw new NotFoundError(id);
      }
      const updated: Exercise = { ...existing, ...patch, id: existing.id };
      const json = await respond(updated, options, signal);
      const parsed = parseOne(json, isExercise);
      if (parsed === null) {
        throw new ServiceError('Не вдалося оновити позицію');
      }
      items = items.map((item) => (item.id === id ? parsed : item));
      return parsed;
    },

    async deleteItem(id: string, signal?: AbortSignal): Promise<void> {
      const exists = items.some((item) => item.id === id);
      if (!exists) {
        await respond(null, options, signal);
        throw new NotFoundError(id);
      }
      await respond({ deleted: id }, options, signal);
      items = items.filter((item) => item.id !== id);
    },
  };
}
