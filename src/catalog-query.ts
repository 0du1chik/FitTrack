import {
  type CatalogQuery,
  DEFAULT_QUERY,
  type SortKey,
} from './types/catalog-query.js';
import {
  DIFFICULTY_LEVELS,
  type DifficultyLevel,
  MUSCLE_GROUPS,
  type MuscleGroup,
} from './types/exercise.js';

const SORT_PARAMS = {
  'title-asc': 'title',
  'title-desc': '-title',
  'reps-asc': 'baseReps',
  'reps-desc': '-baseReps',
  'date-desc': '-updatedAt',
  'difficulty-asc': 'difficulty',
  'difficulty-desc': '-difficulty',
} satisfies Record<SortKey, string>;

function isMuscleGroupFilter(value: string): value is MuscleGroup | 'all' {
  return (
    value === 'all' || (MUSCLE_GROUPS as readonly string[]).includes(value)
  );
}

function isDifficultyFilter(value: string): value is DifficultyLevel | 'all' {
  return (
    value === 'all' || (DIFFICULTY_LEVELS as readonly string[]).includes(value)
  );
}

function isSortKey(value: string): value is SortKey {
  return Object.hasOwn(SORT_PARAMS, value);
}

function parsePage(raw: string | null): number {
  if (raw === null) return DEFAULT_QUERY.page;
  const num = Number(raw);
  return Number.isInteger(num) && num >= 1 ? num : DEFAULT_QUERY.page;
}

export function readCatalogQuery(params: URLSearchParams): CatalogQuery {
  const category = params.get('category') ?? '';
  const difficulty = params.get('difficulty') ?? '';
  const sort = params.get('sort') ?? '';
  return {
    query: params.get('query') ?? DEFAULT_QUERY.query,
    category: isMuscleGroupFilter(category) ? category : DEFAULT_QUERY.category,
    difficulty: isDifficultyFilter(difficulty)
      ? difficulty
      : DEFAULT_QUERY.difficulty,
    sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
    page: parsePage(params.get('page')),
  };
}

export function writeCatalogQuery(query: CatalogQuery): string {
  const params = new URLSearchParams();
  const trimmed = query.query.trim();
  if (trimmed !== '') params.set('query', trimmed);
  if (query.category !== DEFAULT_QUERY.category)
    params.set('category', query.category);
  if (query.difficulty !== DEFAULT_QUERY.difficulty)
    params.set('difficulty', query.difficulty);
  if (query.sort !== DEFAULT_QUERY.sort) params.set('sort', query.sort);
  if (query.page !== DEFAULT_QUERY.page) params.set('page', String(query.page));
  const str = params.toString();
  return str === '' ? '' : `?${str}`;
}

export function buildWhere(
  query: CatalogQuery,
): Record<string, unknown> | null {
  const where: Record<string, unknown> = {};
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

export function buildCatalogParams(
  query: CatalogQuery,
  perPage: number,
): Record<string, string> {
  const params: Record<string, string> = {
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
