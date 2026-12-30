import { createCard } from './card.js';
import { categoryLabel } from './format.js';
export function createEmptyState({ hasData = true, query = '', category = 'all', onReset = null, } = {}) {
    const emptyItem = document.createElement('li');
    emptyItem.className = 'exercise-list__empty';
    const text = document.createElement('p');
    if (!hasData) {
        text.textContent = 'У каталозі наразі немає жодної вправи.';
        emptyItem.append(text);
        return emptyItem;
    }
    const trimmedQuery = query.trim();
    const categoryName = category === 'all' ? 'Усі групи' : categoryLabel(category);
    if (trimmedQuery !== '' && category !== 'all') {
        text.textContent = `За запитом «${trimmedQuery}» у категорії «${categoryName}» нічого не знайдено.`;
    }
    else if (trimmedQuery !== '') {
        text.textContent = `За запитом «${trimmedQuery}» нічого не знайдено.`;
    }
    else if (category !== 'all') {
        text.textContent = `У категорії «${categoryName}» наразі немає вправ.`;
    }
    else {
        text.textContent = 'За вибраними параметрами фільтрації нічого не знайдено.';
    }
    emptyItem.append(text);
    if (typeof onReset === 'function') {
        const resetButton = document.createElement('button');
        resetButton.type = 'button';
        resetButton.className = 'button button--secondary';
        resetButton.textContent = 'Скинути фільтри';
        resetButton.addEventListener('click', onReset);
        emptyItem.append(resetButton);
    }
    return emptyItem;
}
export function renderCatalog(items, listElement, template, options = {}) {
    const { query = '', category = 'all', hasData = true, onReset = null } = options;
    if (items.length === 0) {
        listElement.replaceChildren(createEmptyState({ hasData, query, category, onReset }));
        return 0;
    }
    const cards = items.map((item, index) => createCard(item, template, query, index < 3, index));
    listElement.replaceChildren(...cards);
    return cards.length;
}
//# sourceMappingURL=catalog.js.map