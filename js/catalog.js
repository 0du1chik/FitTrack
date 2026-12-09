import { categoryLabel } from './format.js';
import { MUSCLE_GROUPS } from './types/exercise.js';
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
        createStatItem('Знайдено вправ', integerFormatter.format(stats.total)),
        createStatItem('Середній обсяг', stats.averageReps === null ? '—' : `${decimalFormatter.format(stats.averageReps)} повт./сек.`),
        createStatItem('Мін. обсяг', stats.minReps === null ? '—' : integerFormatter.format(stats.minReps)),
        createStatItem('Макс. обсяг', stats.maxReps === null ? '—' : integerFormatter.format(stats.maxReps)),
        createStatItem('Доступно в залі', integerFormatter.format(stats.availableCount)),
    ];
    for (const catKey of MUSCLE_GROUPS) {
        const count = categoryCounts[catKey];
        items.push(createStatItem(categoryLabel(catKey), integerFormatter.format(count)));
    }
    container.replaceChildren(...items);
}
//# sourceMappingURL=catalog.js.map