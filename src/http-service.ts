import { HttpError, isAbortError, NetworkError, NotFoundError, ParseError } from './errors.js';
import type { ExerciseService } from './exercise-service.js';
import { isExercise, isReview, parseList, parseOne } from './parse.js';
import type { MuscleGroup } from './types/exercise.js';

export type FetchFn = typeof fetch;

export function buildUrl(
  baseUrl: string,
  path: string,
  params: Record<string, string> = {},
): URL {
  const url = new URL(path, baseUrl);
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, value);
  }
  return url;
}

export function buildSearchParams(query: string): Record<string, string> {
  const needle = query.trim().toLowerCase();
  if (needle === '') {
    return {};
  }
  const where = {
    or: [
      { title: { contains: needle } },
      { description: { contains: needle } },
    ],
  };
  return { _where: JSON.stringify(where) };
}

export async function requestText(
  fetchFn: FetchFn,
  url: URL,
  signal?: AbortSignal,
): Promise<string> {
  let response: Response;
  try {
    response = await fetchFn(url, {
      headers: { Accept: 'application/json' },
      signal,
    });
  } catch (error: unknown) {
    if (isAbortError(error)) {
      throw error;
    }
    throw new NetworkError({ cause: error });
  }

  if (!response.ok) {
    throw new HttpError(response.status, url.pathname);
  }
  return response.text();
}

function parseOrThrow<T>(parser: () => T): T {
  try {
    return parser();
  } catch (error: unknown) {
    throw new ParseError('Некоректний формат JSON-відповіді', { cause: error });
  }
}

export function createHttpService(
  baseUrl: string,
  fetchFn: FetchFn = fetch,
): ExerciseService {
  async function getList<T>(
    path: string,
    params: Record<string, string>,
    isItem: (value: unknown) => value is T,
    signal?: AbortSignal,
  ): Promise<T[]> {
    const url = buildUrl(baseUrl, path, params);
    const text = await requestText(fetchFn, url, signal);
    return parseOrThrow(() => parseList(text, isItem));
  }

  return {
    getItems(signal?: AbortSignal) {
      return getList('exercises', {}, isExercise, signal);
    },

    searchItems(query: string, signal?: AbortSignal) {
      return getList('exercises', buildSearchParams(query), isExercise, signal);
    },

    async getItem(id: string, signal?: AbortSignal) {
      const url = buildUrl(baseUrl, `exercises/${encodeURIComponent(id)}`);
      let text: string;
      try {
        text = await requestText(fetchFn, url, signal);
      } catch (error: unknown) {
        if (error instanceof HttpError && error.status === 404) {
          throw new NotFoundError(id);
        }
        throw error;
      }
      const item = parseOrThrow(() => parseOne(text, isExercise));
      if (item === null) {
        throw new ParseError();
      }
      return item;
    },

    getItemsByCategory(category: MuscleGroup, signal?: AbortSignal) {
      return getList('exercises', { category }, isExercise, signal);
    },

    getReviews(exerciseId: string, signal?: AbortSignal) {
      return getList('reviews', { exerciseId }, isReview, signal);
    },
  };
}
