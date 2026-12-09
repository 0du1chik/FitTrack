import { CATEGORY_LABELS } from './filters.js';

const decimalFormatter = new Intl.NumberFormat('uk-UA', {
    maximumFractionDigits: 1,
});

const integerFormatter = new Intl.NumberFormat('uk-UA');
function createStatItem(label, valueText) {
    const wrapper = document.createElement('div');
    wrapper.className = 'stats-grid__item';
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = valueText;
    wrapper.append(dt, dd);
    return wrapper;
}
export function renderStats(stats, categoryCounts, container) {
    const items = [
        createStatItem('Знайдено вправ', integerFormatter.format(stats.count)),
        createStatItem('Середній обсяг', stats.averageReps === null ? '—' : `${decimalFormatter.format(stats.averageReps)} повт./сек.`),
        createStatItem('Мін. обсяг', stats.minReps === null ? '—' : integerFormatter.format(stats.minReps)),
        createStatItem('Макс. обсяг', stats.maxReps === null ? '—' : integerFormatter.format(stats.maxReps)),
        createStatItem('Доступно в залі', integerFormatter.format(stats.availableCount)),
    ];
    const categories = ['chest', 'back', 'legs', 'shoulders', 'core', 'cardio'];
    for (const catKey of categories) {
        const count = categoryCounts[catKey] ?? 0;
        items.push(createStatItem(CATEGORY_LABELS[catKey], integerFormatter.format(count)));
    }
    container.replaceChildren(...items);
}
//# sourceMappingURL=stats.js.map