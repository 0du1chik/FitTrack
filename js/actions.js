import { formatFavoritesCounter } from './format.js';
function toggleFavorite(button, listElement, counterElement) {
    const isPressed = button.getAttribute('aria-pressed') === 'true';
    const nextState = !isPressed;
    button.setAttribute('aria-pressed', String(nextState));
    button.textContent = nextState ? 'У вибраному' : 'У вибране';
    if (counterElement !== null) {
        const favoritesCount = listElement.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
        counterElement.textContent = formatFavoritesCounter(favoritesCount);
    }
}
function toggleDescription(button, card) {
    const isExpanded = button.getAttribute('aria-expanded') === 'true';
    const nextState = !isExpanded;
    const descriptionId = button.getAttribute('aria-controls');
    const descriptionElement = descriptionId ? card.querySelector(`#${CSS.escape(descriptionId)}`) : null;
    button.setAttribute('aria-expanded', String(nextState));
    button.textContent = nextState ? 'Сховати опис' : 'Показати опис';
    if (descriptionElement !== null) {
        descriptionElement.hidden = !nextState;
    }
}
export function createCatalogClickHandler(counterElement) {
    return function handleCatalogClick(event) {
        const button = event.target.closest('[data-action]');
        if (button === null || !event.currentTarget.contains(button)) {
            return;
        }
        const card = button.closest('.exercise-card');
        if (card === null) {
            return;
        }
        const action = button.dataset.action;
        if (action === 'favorite') {
            toggleFavorite(button, event.currentTarget, counterElement);
        }
        else if (action === 'toggle-description') {
            toggleDescription(button, card);
        }
    };
}
//# sourceMappingURL=actions.js.map