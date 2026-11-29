import { createCard } from './card.js';

export function createEmptyState(message = 'У каталозі наразі немає жодної вправи.') {
  const emptyItem = document.createElement('li');
  emptyItem.className = 'exercise-list__empty';
  emptyItem.textContent = message;
  return emptyItem;
}

export function renderCatalog(items, listElement, template) {
  if (items.length === 0) {
    listElement.replaceChildren(createEmptyState());
    return 0;
  }

  const cards = items.map((item) => createCard(item, template));
  listElement.replaceChildren(...cards);
  return cards.length;
}