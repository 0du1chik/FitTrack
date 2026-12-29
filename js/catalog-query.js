import { DEFAULT_QUERY, } from './types/catalog-query.js';
import { DIFFICULTY_LEVELS, MUSCLE_GROUPS, } from './types/exercise.js';
const SORT_PARAMS = {
    'title-asc': 'title',
    'title-desc': '-title',
    'difficulty-asc': 'difficulty',
    'difficulty-desc': '-difficulty',
};
function isMuscleGroupFilter(value) {
    return value === 'all' || MUSCLE_GROUPS.includes(value);
}
function isDifficultyFilter(value) {
    return value === 'all' || DIFFICULTY_LEVELS.includes(value);
}
function isSortKey(value) {
    return Object.hasOwn(SORT_PARAMS, value);
}
function parsePage(raw) {
    if (raw === null)
        return DEFAULT_QUERY.page;
    const num = Number(raw);
    return Number.isInteger(num) && num >= 1 ? num : DEFAULT_QUERY.page;
}
export function readCatalogQuery(params) {
    const category = params.get('category') ?? '';
    const difficulty = params.get('difficulty') ?? '';
    const sort = params.get('sort') ?? '';
    return {
        query: params.get('query') ?? DEFAULT_QUERY.query,
        category: isMuscleGroupFilter(category) ? category : DEFAULT_QUERY.category,
        difficulty: isDifficultyFilter(difficulty) ? difficulty : DEFAULT_QUERY.difficulty,
        sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
        page: parsePage(params.get('page')),
    };
}
export function writeCatalogQuery(query) {
    const params = new URLSearchParams();
    const trimmed = query.query.trim();
    if (trimmed !== '')
        params.set('q', trimmed);
    if (query.category !== DEFAULT_QUERY.category)
        params.set('category', query.category);
    if (query.difficulty !== DEFAULT_QUERY.difficulty)
        params.set('difficulty', query.difficulty);
    if (query.sort !== DEFAULT_QUERY.sort)
        params.set('sort', query.sort);
    if (query.page !== DEFAULT_QUERY.page)
        params.set('page', String(query.page));
    const str = params.toString();
    return str === '' ? '' : `?${str}`;
}
export function buildWhere(query) {
    const where = {};
    if (query.category !== 'all') {
        where.category = { eq: query.category };
    }
    if (query.difficulty !== 'all') {
        where.difficulty = { eq: query.difficulty };
    }
    const needle = query.query.trim().toLowerCase();
    if (needle !== '') {
        where.or = [
            { title: { contains: needle } },
            { description: { contains: needle } },
        ];
    }
    return Object.keys(where).length === 0 ? null : where;
}
export function buildCatalogParams(query, perPage) {
    const params = {
        _sort: SORT_PARAMS[query.sort],
        _page: String(query.page),
        _per_page: String(perPage),
    };
    const where = buildWhere(query);
    if (where !== null) {
        params._where = JSON.stringify(where);
    }
    return params;
}
//# sourceMappingURL=catalog-query.js.map