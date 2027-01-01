import { buildCatalogParams } from './catalog-query.js';
import {
  HttpError,
  isAbortError,
  NetworkError,
  NotFoundError,
  ParseError,
} from './errors.js';
import type { ExerciseService } from './exercise-service.js';
import {
  isExercise,
  isReview,
  parseList,
  parseOne,
  parsePageResponse,
} from './parse.js';
import {
  type CatalogQuery,
  type Page,
  PER_PAGE,
} from './types/catalog-query.js';
import type { Exercise, MuscleGroup, NewExercise } from './types/exercise.js';
import type { ExercisePatch } from './types/exercise-patch.js';

export type FetchFn = typeof fetch;
export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export function createRequestInit(
  method: HttpMethod,
  body: unknown,
  signal?: AbortSignal,
): RequestInit {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body === undefined) {
    return { method, headers, signal };
  }
  headers['Content-Type'] = 'application/json';
  return { method, headers, body: JSON.stringify(body), signal };
}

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
  init: RequestInit,
): Promise<string> {
  let response: Response;
  try {
    response = await fetchFn(url, init);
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
    const text = await requestText(
      fetchFn,
      url,
      createRequestInit('GET', undefined, signal),
    );
    return parseOrThrow(() => parseList(text, isItem));
  }

  async function requestItem(
    method: 'POST' | 'PATCH',
    path: string,
    body: unknown,
    signal?: AbortSignal,
    notFoundId?: string,
  ): Promise<Exercise> {
    const url = buildUrl(baseUrl, path);
    let text: string;
    try {
      text = await requestText(
        fetchFn,
        url,
        createRequestInit(method, body, signal),
      );
    } catch (error: unknown) {
      if (
        notFoundId !== undefined &&
        error instanceof HttpError &&
        error.status === 404
      ) {
        throw new NotFoundError(notFoundId);
      }
      throw error;
    }
    const item = parseOrThrow(() => parseOne(text, isExercise));
    if (item === null) {
      throw new ParseError('Сервер повернув некоректний об’єкт вправи');
    }
    return item;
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
        text = await requestText(
          fetchFn,
          url,
          createRequestInit('GET', undefined, signal),
        );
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

    async getPage(
      query: CatalogQuery,
      signal?: AbortSignal,
    ): Promise<Page<Exercise>> {
      const params = buildCatalogParams(query, PER_PAGE);
      const url = buildUrl(baseUrl, 'exercises', params);
      const text = await requestText(
        fetchFn,
        url,
        createRequestInit('GET', undefined, signal),
      );
      const page = parsePageResponse(text);
      if (page === null) {
        throw new ParseError('Сервер повернув некоректну відповідь сторінки');
      }
      return page;
    },

    createItem(item: NewExercise, signal?: AbortSignal): Promise<Exercise> {
      return requestItem('POST', 'exercises', item, signal);
    },

    updateItem(
      id: string,
      patch: ExercisePatch,
      signal?: AbortSignal,
    ): Promise<Exercise> {
      return requestItem(
        'PATCH',
        `exercises/${encodeURIComponent(id)}`,
        patch,
        signal,
        id,
      );
    },

    async deleteItem(id: string, signal?: AbortSignal): Promise<void> {
      const url = buildUrl(baseUrl, `exercises/${encodeURIComponent(id)}`);
      try {
        await requestText(
          fetchFn,
          url,
          createRequestInit('DELETE', undefined, signal),
        );
      } catch (error: unknown) {
        if (error instanceof HttpError && error.status === 404) {
          throw new NotFoundError(id);
        }
        throw error;
      }
    },
  };
}
