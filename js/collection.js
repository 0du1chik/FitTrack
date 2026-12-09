const collator = new Intl.Collator('uk-UA', { sensitivity: 'base' });
export function normalize(value) {
    return value.trim().toLowerCase().replace(/\s+/g, ' ');
}
export function matchesQuery(item, normalizedQuery) {
    if (normalizedQuery === '') {
        return true;
    }
    return (normalize(item.title).includes(normalizedQuery) ||
        normalize(item.shortDesc).includes(normalizedQuery) ||
        normalize(item.code).includes(normalizedQuery));
}
export function filterByQuery(items, query) {
    const needle = normalize(query);
    if (needle === '') {
        return items;
    }
    return items.filter((item) => matchesQuery(item, needle));
}
export function filterByCategory(items, category) {
    if (category === 'all') {
        return items;
    }
    return items.filter((item) => item.category === category);
}
export function compareByTitleAsc(a, b) {
    return collator.compare(a.title, b.title);
}
export function compareByRepsAsc(a, b) {
    return a.baseReps - b.baseReps || collator.compare(a.title, b.title);
}
export function compareByDateDesc(a, b) {
    return b.updatedAt.localeCompare(a.updatedAt) || collator.compare(a.title, b.title);
}
const COMPARATORS = {
    'title-asc': compareByTitleAsc,
    'title-desc': (a, b) => compareByTitleAsc(b, a),
    'reps-asc': compareByRepsAsc,
    'reps-desc': (a, b) => compareByRepsAsc(b, a),
    'date-desc': compareByDateDesc,
};
export function getComparator(sortKey) {
    return COMPARATORS[sortKey];
}
export function applyFilters(items, state) {
    const byCategory = filterByCategory(items, state.category);
    const byQuery = filterByQuery(byCategory, state.query);
    return byQuery.toSorted(getComparator(state.sort));
}
export function calculateStats(items) {
    const total = items.length;
    if (total === 0) {
        return {
            total: 0,
            availableCount: 0,
            baseCount: 0,
            averageReps: null,
            minReps: null,
            maxReps: null,
        };
    }
    let availableCount = 0;
    let baseCount = 0;
    let repsSum = 0;
    let minReps = Infinity;
    let maxReps = -Infinity;
    for (const item of items) {
        if (item.isAvailable) {
            availableCount += 1;
        }
        if (item.isBase) {
            baseCount += 1;
        }
        repsSum += item.baseReps;
        if (item.baseReps < minReps) {
            minReps = item.baseReps;
        }
        if (item.baseReps > maxReps) {
            maxReps = item.baseReps;
        }
    }
    return {
        total,
        availableCount,
        baseCount,
        averageReps: Math.round((repsSum / total) * 10) / 10,
        minReps,
        maxReps,
    };
}
function createEmptyCounts() {
    return {
        chest: 0,
        back: 0,
        legs: 0,
        shoulders: 0,
        core: 0,
        cardio: 0,
    };
}
export function countByCategory(items) {
    const counts = createEmptyCounts();
    for (const item of items) {
        counts[item.category] += 1;
    }
    return counts;
}
export function findById(items, id) {
    return items.find((item) => item.id === id);
}
export function lookupItem(items, id) {
    const item = id === null ? undefined : findById(items, id);
    return item === undefined
        ? { status: 'not-found', id }
        : { status: 'found', item };
}
//# sourceMappingURL=collection.js.map