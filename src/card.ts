import { requireElement } from './dom.js';
import { buildDetailsUrl, formatDate, formatNumber } from './format.js';
import { createHighlightedText } from './highlight.js';
import {
  buildImagePath,
  buildSrcset,
  CARD_SIZES,
  IMAGE_WIDTHS,
} from './images.js';
import { setTransitionName } from './motion.js';
import { toSafeUrl } from './safe-url.js';
import type { DifficultyLevel, Exercise } from './types/exercise.js';

const DIFFICULTY_CLASSES = {
  easy: 'badge--easy',
  medium: 'badge--medium',
  hard: 'badge--hard',
} as const satisfies Record<DifficultyLevel, string>;

export function createCard(
  item: Exercise,
  template: HTMLTemplateElement,
  query = '',
  isLcpCandidate = false,
  index = 0,
): HTMLLIElement {
  const fragment = document.importNode(template.content, true);
  const listItem = requireElement('.exercise-item', HTMLLIElement, fragment);
  const card = requireElement('.exercise-card', HTMLElement, listItem);

  listItem.style.setProperty('--index', String(Math.min(index, 8)));

  card.dataset.id = item.id;
  card.dataset.available = String(item.isAvailable);

  const titleId = `title-${item.id}`;
  const titleHeading = requireElement(
    '.exercise-card__title',
    HTMLHeadingElement,
    card,
  );
  titleHeading.id = titleId;
  card.setAttribute('aria-labelledby', titleId);

  const detailsHref = toSafeUrl(buildDetailsUrl(item.id), window.location.href);
  const titleLink = requireElement(
    '.exercise-card__title-link',
    HTMLAnchorElement,
    card,
  );
  titleLink.replaceChildren(...createHighlightedText(item.title, query));
  if (detailsHref !== null) {
    titleLink.href = detailsHref;
  } else {
    titleLink.removeAttribute('href');
  }

  const categoryBadge = requireElement(
    '[data-field="category"]',
    HTMLElement,
    card,
  );
  categoryBadge.textContent = item.categoryLabel;

  const difficultyBadge = requireElement(
    '[data-field="difficulty"]',
    HTMLElement,
    card,
  );
  difficultyBadge.textContent = item.difficultyLabel;
  difficultyBadge.classList.add(DIFFICULTY_CLASSES[item.difficulty]);

  const statusBadge = requireElement(
    '[data-field="status"]',
    HTMLElement,
    card,
  );
  if (item.isAvailable) {
    statusBadge.hidden = true;
  } else {
    statusBadge.hidden = false;
    statusBadge.textContent = 'Недоступно';
  }

  const image = requireElement('.exercise-card__image', HTMLImageElement, card);
  image.sizes = CARD_SIZES;
  image.srcset = buildSrcset(item.id, IMAGE_WIDTHS);
  image.src = buildImagePath(item.id, 640);
  image.width = 640;
  image.height = 480;
  image.loading = isLcpCandidate ? 'eager' : 'lazy';
  image.fetchPriority = isLcpCandidate ? 'high' : 'auto';
  image.alt = item.imageAlt;
  image.title = item.imageCaption;

  setTransitionName(image, item.id);
  const caption = requireElement('.exercise-card__caption', HTMLElement, card);
  caption.textContent = item.imageCaption;

  const shortDesc = requireElement('.exercise-card__desc', HTMLElement, card);
  shortDesc.textContent = item.shortDesc;

  const fullDescId = `description-${item.id}`;
  const fullDesc = requireElement(
    '.exercise-card__full-desc',
    HTMLElement,
    card,
  );
  fullDesc.id = fullDescId;
  fullDesc.textContent = item.description;
  fullDesc.hidden = true;

  const metric = requireElement(
    '.exercise-card__metric',
    HTMLDataElement,
    card,
  );
  metric.value = String(item.baseReps);
  metric.textContent = formatNumber(item.baseReps);

  const unit = requireElement('[data-field="unit"]', HTMLElement, card);
  unit.textContent = item.unit;

  const time = requireElement('.exercise-card__date', HTMLTimeElement, card);
  time.dateTime = item.updatedAt;
  time.textContent = formatDate(item.updatedAt);

  const favoriteButton = requireElement(
    '[data-action="favorite"]',
    HTMLButtonElement,
    card,
  );
  favoriteButton.setAttribute('aria-pressed', 'false');
  favoriteButton.textContent = 'У вибране';

  const descriptionButton = requireElement(
    '[data-action="toggle-description"]',
    HTMLButtonElement,
    card,
  );
  descriptionButton.setAttribute('aria-expanded', 'false');
  descriptionButton.setAttribute('aria-controls', fullDescId);
  descriptionButton.textContent = 'Показати опис';

  const detailsLink = requireElement(
    '.exercise-card__details-link',
    HTMLAnchorElement,
    card,
  );
  if (detailsHref !== null) {
    detailsLink.href = detailsHref;
    detailsLink.setAttribute(
      'aria-label',
      `Читати детальний опис вправи ${item.title}`,
    );
  } else {
    detailsLink.removeAttribute('href');
  }

  return listItem;
}
