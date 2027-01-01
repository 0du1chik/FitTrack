import { formatFavoritesCounter } from './format.js';

export const CARD_ACTIONS = ['favorite', 'toggle-description'] as const;
export type CardAction = (typeof CARD_ACTIONS)[number];

export function isCardAction(value: string | undefined): value is CardAction {
  return CARD_ACTIONS.some((action) => action === value);
}

function toggleFavorite(
  button: HTMLButtonElement,
  listElement: HTMLElement,
  counterElement: HTMLElement | null,
): void {
  const isPressed = button.getAttribute('aria-pressed') === 'true';
  const nextState = !isPressed;

  button.setAttribute('aria-pressed', String(nextState));
  button.textContent = nextState ? 'У вибраному' : 'У вибране';

  if (counterElement !== null) {
    const favoritesCount = listElement.querySelectorAll(
      '[data-action="favorite"][aria-pressed="true"]',
    ).length;
    counterElement.textContent = formatFavoritesCounter(favoritesCount);
  }
}

function toggleDescription(button: HTMLButtonElement, card: Element): void {
  const isExpanded = button.getAttribute('aria-expanded') === 'true';
  const nextState = !isExpanded;
  const descriptionId = button.getAttribute('aria-controls');
  const descriptionElement =
    descriptionId !== null
      ? card.querySelector(`#${CSS.escape(descriptionId)}`)
      : null;

  button.setAttribute('aria-expanded', String(nextState));
  button.textContent = nextState ? 'Сховати опис' : 'Показати опис';

  if (descriptionElement instanceof HTMLElement) {
    descriptionElement.hidden = !nextState;
  }
}

function runAction(
  action: CardAction,
  button: HTMLButtonElement,
  card: Element,
  listElement: HTMLElement,
  counterElement: HTMLElement | null,
): void {
  switch (action) {
    case 'favorite':
      toggleFavorite(button, listElement, counterElement);
      break;
    case 'toggle-description':
      toggleDescription(button, card);
      break;
    default: {
      const unreachable: never = action;
      throw new Error(`Невідома дія картки: ${String(unreachable)}`);
    }
  }
}

export function handleCatalogClick(
  event: MouseEvent,
  listElement: HTMLElement,
  counterElement: HTMLElement | null,
): void {
  if (!(event.target instanceof Element)) {
    return;
  }

  const button = event.target.closest('[data-action]');
  if (!(button instanceof HTMLButtonElement) || !listElement.contains(button)) {
    return;
  }

  const card = button.closest('.exercise-card');
  const action = button.dataset.action;
  if (card === null || !isCardAction(action)) {
    return;
  }

  runAction(action, button, card, listElement, counterElement);
}
