const collator = new Intl.Collator('uk-UA');
const DIFFICULTY_ORDER = Object.freeze({
    easy: 1,
    medium: 2,
    hard: 3,
});
export function normalize(text) {
    return String(text).trim().toLocaleLowerCase('uk-UA');
}
export function matchesQuery(item, normalizedQuery) {
    if (normalizedQuery === '') {
        return true;
    }
    return (normalize(item.title).includes(normalizedQuery) ||
        normalize(item.shortDesc).includes(normalizedQuery) ||
        normalize(item.description).includes(normalizedQuery));
}
export function filterByQuery(items, query) {
    const normalizedQuery = normalize(query);
    if (normalizedQuery === '') {
        return [...items];
    }
    return items.filter((item) => matchesQuery(item, normalizedQuery));
}
export function filterByCategory(items, category) {
    if (category === 'all' || category === '') {
        return [...items];
    }
    return items.filter((item) => item.category === category);
}
export function compareByTitle(a, b) {
    return collator.compare(a.title, b.title);
}
export function compareByRepsAsc(a, b) {
    return a.baseReps - b.baseReps;
}
export function compareByDateDesc(a, b) {
    return b.updatedAt.localeCompare(a.updatedAt);
}
export function compareByDifficultyAsc(a, b) {
    return (DIFFICULTY_ORDER[a.difficulty] ?? 0) - (DIFFICULTY_ORDER[b.difficulty] ?? 0);
}
const COMPARATORS = Object.freeze({
    'title-asc': compareByTitle,
    'reps-asc': compareByRepsAsc,
    'reps-desc': (a, b) => compareByRepsAsc(b, a),
    'date-desc': compareByDateDesc,
    'difficulty-asc': compareByDifficultyAsc,
});
export function getComparator(sortKey) {
    return COMPARATORS[sortKey] ?? compareByTitle;
}
export function applyFilters(items, state) {
    const byQuery = filterByQuery(items, state.query);
    const byCategory = filterByCategory(byQuery, state.category);
    return byCategory.toSorted(getComparator(state.sort));
}
export function calculateStats(items) {
    const initial = {
        count: 0,
        totalReps: 0,
        minReps: Infinity,
        maxReps: -Infinity,
        availableCount: 0,
    };
    const acc = items.reduce((result, item) => ({
        count: result.count + 1,
        totalReps: result.totalReps + item.baseReps,
        minReps: Math.min(result.minReps, item.baseReps),
        maxReps: Math.max(result.maxReps, item.baseReps),
        availableCount: result.availableCount + (item.isAvailable ? 1 : 0),
    }), initial);
    return {
        count: acc.count,
        averageReps: acc.count === 0 ? null : acc.totalReps / acc.count,
        minReps: acc.count === 0 ? null : acc.minReps,
        maxReps: acc.count === 0 ? null : acc.maxReps,
        availableCount: acc.availableCount,
    };
}
export function countByCategory(items) {
    return items.reduce((acc, item) => {
        acc[item.category] = (acc[item.category] ?? 0) + 1;
        return acc;
    }, {});
}
//# sourceMappingURL=collection.js.map