import { HttpError, isAbortError, NetworkError, NotFoundError, ParseError } from './errors.js';
import { isExercise, isReview, parseList, parseOne } from './parse.js';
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
export async function requestText(fetchFn, url, signal) {
    let response;
    try {
        response = await fetchFn(url, {
            headers: { Accept: 'application/json' },
            signal,
        });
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
        const text = await requestText(fetchFn, url, signal);
        return parseOrThrow(() => parseList(text, isItem));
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
                text = await requestText(fetchFn, url, signal);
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
    };
}
//# sourceMappingURL=http-service.js.map