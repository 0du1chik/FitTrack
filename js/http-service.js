import { buildCatalogParams } from './catalog-query.js';
import { HttpError, isAbortError, NetworkError, NotFoundError, ParseError } from './errors.js';
import { isExercise, isReview, parseList, parseOne, parsePageResponse } from './parse.js';
import { PER_PAGE } from './types/catalog-query.js';
export function createRequestInit(method, body, signal) {
    const headers = { Accept: 'application/json' };
    if (body === undefined) {
        return { method, headers, signal };
    }
    headers['Content-Type'] = 'application/json';
    return { method, headers, body: JSON.stringify(body), signal };
}
export function buildUrl(baseUrl, path, params = {}) {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    return url;
}
export function buildSearchParams(query) {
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
export async function requestText(fetchFn, url, init) {
    let response;
    try {
        response = await fetchFn(url, init);
    }
    catch (error) {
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
function parseOrThrow(parser) {
    try {
        return parser();
    }
    catch (error) {
        throw new ParseError('Некоректний формат JSON-відповіді', { cause: error });
    }
}
export function createHttpService(baseUrl, fetchFn = fetch) {
    async function getList(path, params, isItem, signal) {
        const url = buildUrl(baseUrl, path, params);
        const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
        return parseOrThrow(() => parseList(text, isItem));
    }
    async function requestItem(method, path, body, signal, notFoundId) {
        const url = buildUrl(baseUrl, path);
        let text;
        try {
            text = await requestText(fetchFn, url, createRequestInit(method, body, signal));
        }
        catch (error) {
            if (notFoundId !== undefined && error instanceof HttpError && error.status === 404) {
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
        getItems(signal) {
            return getList('exercises', {}, isExercise, signal);
        },
        searchItems(query, signal) {
            return getList('exercises', buildSearchParams(query), isExercise, signal);
        },
        async getItem(id, signal) {
            const url = buildUrl(baseUrl, `exercises/${encodeURIComponent(id)}`);
            let text;
            try {
                text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
            }
            catch (error) {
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
        getItemsByCategory(category, signal) {
            return getList('exercises', { category }, isExercise, signal);
        },
        getReviews(exerciseId, signal) {
            return getList('reviews', { exerciseId }, isReview, signal);
        },
        async getPage(query, signal) {
            const params = buildCatalogParams(query, PER_PAGE);
            const url = buildUrl(baseUrl, 'exercises', params);
            const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
            const page = parsePageResponse(text);
            if (page === null) {
                throw new ParseError('Сервер повернув некоректну відповідь сторінки');
            }
            return page;
        },
        createItem(item, signal) {
            return requestItem('POST', 'exercises', item, signal);
        },
        updateItem(id, patch, signal) {
            return requestItem('PATCH', `exercises/${encodeURIComponent(id)}`, patch, signal, id);
        },
        async deleteItem(id, signal) {
            const url = buildUrl(baseUrl, `exercises/${encodeURIComponent(id)}`);
            try {
                await requestText(fetchFn, url, createRequestInit('DELETE', undefined, signal));
            }
            catch (error) {
                if (error instanceof HttpError && error.status === 404) {
                    throw new NotFoundError(id);
                }
                throw error;
            }
        },
    };
}
//# sourceMappingURL=http-service.js.map