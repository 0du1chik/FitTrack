const numberFormatter = new Intl.NumberFormat('uk-UA');
const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});
const pluralRules = new Intl.PluralRules('uk-UA');
export function formatNumber(value) {
    return numberFormatter.format(value);
}
export function formatDate(isoDate) {
    const parsed = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) {
        return isoDate;
    }
    return dateFormatter.format(parsed);
}
export function pluralize(count, forms) {
    const rule = pluralRules.select(count);
    switch (rule) {
        case 'one':
        case 'few':
        case 'many':
            return forms[rule];
        default:
            return forms.other;
    }
}
export function buildDetailsUrl(id) {
    const params = new URLSearchParams({ id });
    return `details.html?${params.toString()}`;
}
export function categoryLabel(category) {
    switch (category) {
        case 'chest':
            return 'Грудні';
        case 'back':
            return 'Спина';
        case 'legs':
            return 'Ноги';
        case 'shoulders':
            return 'Плечі';
        case 'core':
            return "М'язи кору";
        case 'cardio':
            return 'Кардіо';
        default: {
            const exhaustiveCheck = category;
            return exhaustiveCheck;
        }
    }
}
export function difficultyLabel(difficulty) {
    switch (difficulty) {
        case 'easy':
            return 'Початковий';
        case 'medium':
            return 'Середній';
        case 'hard':
            return 'Просунутий';
        default: {
            const exhaustiveCheck = difficulty;
            return exhaustiveCheck;
        }
    }
}
export function formatFavoritesCounter(count) {
    const word = pluralize(count, EXERCISE_FORMS);
    return `У вибраному ${formatNumber(count)} ${word}`;
}
export const EXERCISE_FORMS = Object.freeze({
    one: 'вправа',
    few: 'вправи',
    many: 'вправ',
    other: 'вправи',
});
export function formatFoundCounter(count) {
    const word = pluralize(count, EXERCISE_FORMS);
    return `Знайдено ${formatNumber(count)} ${word}`;
}
//# sourceMappingURL=format.js.map