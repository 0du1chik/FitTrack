const numberFormatter = new Intl.NumberFormat('uk-UA');
const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
    dateStyle: 'long',
    timeZone: 'UTC',
});
const pluralRules = new Intl.PluralRules('uk-UA');
export const EXERCISE_FORMS = Object.freeze({
    one: 'вправа',
    few: 'вправи',
    many: 'вправ',
    other: 'вправ',
});
export function formatNumber(value) {
    return numberFormatter.format(value);
}
export function formatDate(isoDate) {
    return dateFormatter.format(new Date(`${isoDate}T00:00:00Z`));
}
export function pluralize(count, forms = EXERCISE_FORMS) {
    const category = pluralRules.select(count);
    return forms[category] ?? forms.other;
}
export function formatFavoritesCounter(count) {
    return `У вибраному ${formatNumber(count)} ${pluralize(count, EXERCISE_FORMS)}`;
}
export function buildDetailsUrl(id, baseUrl = window.location.href) {
    const url = new URL('details.html', baseUrl);
    url.searchParams.set('id', String(id));
    return url.toString();
}
//# sourceMappingURL=format.js.map