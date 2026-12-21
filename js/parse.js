import { ParseError } from './errors.js';
import { isDifficultyLevel, isExerciseUnit, isMuscleGroup } from './guards.js';
export function isPageResponse(value) {
    if (!isRecord(value)) {
        return false;
    }
    const first = value.first;
    const prev = value.prev;
    const next = value.next;
    const last = value.last;
    const pages = value.pages;
    const items = value.items;
    const data = value.data;
    return (typeof first === 'number' &&
        (typeof prev === 'number' || prev === null) &&
        (typeof next === 'number' || next === null) &&
        typeof last === 'number' &&
        typeof pages === 'number' &&
        typeof items === 'number' &&
        Array.isArray(data));
}
export function parsePageResponse(text) {
    let raw;
    try {
        raw = JSON.parse(text);
    }
    catch (cause) {
        throw new ParseError('Некоректний JSON у відповіді сторінки', { cause });
    }
    if (!isPageResponse(raw)) {
        return null;
    }
    const data = raw.data.filter(isExercise);
    const page = raw.prev === null ? raw.first : raw.prev + 1;
    return {
        data,
        page,
        pages: Math.max(1, raw.pages),
        total: raw.items,
    };
}
export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
export function isProgramLevel(value) {
    if (!isRecord(value)) {
        return false;
    }
    return (typeof value.level === 'string' &&
        typeof value.sets === 'number' &&
        typeof value.reps === 'string' &&
        typeof value.percent1RM === 'number');
}
export function isExercise(value) {
    if (!isRecord(value)) {
        return false;
    }
    const category = value.category;
    const difficulty = value.difficulty;
    const unit = value.unit;
    const programLevels = value.programLevels;
    const techniqueNotes = value.techniqueNotes;
    return (typeof value.id === 'string' &&
        typeof value.code === 'string' &&
        typeof value.title === 'string' &&
        typeof category === 'string' &&
        isMuscleGroup(category) &&
        typeof value.categoryLabel === 'string' &&
        typeof difficulty === 'string' &&
        isDifficultyLevel(difficulty) &&
        typeof value.difficultyLabel === 'string' &&
        typeof value.baseReps === 'number' &&
        typeof unit === 'string' &&
        isExerciseUnit(unit) &&
        typeof value.updatedAt === 'string' &&
        typeof value.image === 'string' &&
        typeof value.imageAlt === 'string' &&
        typeof value.imageCaption === 'string' &&
        typeof value.shortDesc === 'string' &&
        typeof value.description === 'string' &&
        (techniqueNotes === null || typeof techniqueNotes === 'string') &&
        typeof value.isAvailable === 'boolean' &&
        typeof value.isBase === 'boolean' &&
        Array.isArray(programLevels) &&
        programLevels.every(isProgramLevel));
}
export function isReview(value) {
    if (!isRecord(value)) {
        return false;
    }
    return (typeof value.id === 'string' &&
        typeof value.exerciseId === 'string' &&
        typeof value.author === 'string' &&
        typeof value.rating === 'number' &&
        typeof value.comment === 'string' &&
        typeof value.createdAt === 'string');
}
export function parseList(json, isItem) {
    const data = JSON.parse(json);
    if (!Array.isArray(data)) {
        return [];
    }
    const values = data;
    return values.filter(isItem);
}
export function parseOne(json, isItem) {
    const data = JSON.parse(json);
    return isItem(data) ? data : null;
}
//# sourceMappingURL=parse.js.map