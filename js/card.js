import { buildDetailsUrl, formatDate, formatNumber } from './format.js';
import { createHighlightedText } from './highlight.js';
const DIFFICULTY_CLASSES = Object.freeze({
    easy: 'badge--easy',
    medium: 'badge--medium',
    hard: 'badge--hard',
});
export function createCard(item, template, query = '') {
    const fragment = template.content.cloneNode(true);
    const listItem = fragment.querySelector('.exercise-item');
    const card = fragment.querySelector('.exercise-card');
    card.dataset.id = item.id;
    card.dataset.available = String(item.isAvailable);
    const titleId = `title-${item.id}`;
    const titleHeading = card.querySelector('.exercise-card__title');
    titleHeading.id = titleId;
    card.setAttribute('aria-labelledby', titleId);
    const detailsHref = buildDetailsUrl(item.id);
    const titleLink = card.querySelector('.exercise-card__title-link');
    titleLink.replaceChildren(...createHighlightedText(item.title, query));
    titleLink.href = detailsHref;
    const categoryBadge = card.querySelector('[data-field="category"]');
    categoryBadge.textContent = item.categoryLabel;
    const difficultyBadge = card.querySelector('[data-field="difficulty"]');
    difficultyBadge.textContent = item.difficultyLabel;
    difficultyBadge.classList.add(DIFFICULTY_CLASSES[item.difficulty] ?? 'badge--medium');
    const statusBadge = card.querySelector('[data-field="status"]');
    if (item.isAvailable) {
        statusBadge.hidden = true;
    }
    else {
        statusBadge.hidden = false;
        statusBadge.textContent = 'Недоступно';
    }
    const image = card.querySelector('.exercise-card__image');
    image.src = item.image;
    image.alt = item.imageAlt;
    image.title = item.imageCaption;
    const caption = card.querySelector('.exercise-card__caption');
    caption.textContent = item.imageCaption;
    const shortDesc = card.querySelector('.exercise-card__desc');
    shortDesc.textContent = item.shortDesc;
    const fullDescId = `description-${item.id}`;
    const fullDesc = card.querySelector('.exercise-card__full-desc');
    fullDesc.id = fullDescId;
    fullDesc.textContent = item.description;
    fullDesc.hidden = true;
    const metric = card.querySelector('.exercise-card__metric');
    metric.value = String(item.baseReps);
    metric.textContent = formatNumber(item.baseReps);
    const unit = card.querySelector('[data-field="unit"]');
    unit.textContent = item.unit;
    const time = card.querySelector('.exercise-card__date');
    time.dateTime = item.updatedAt;
    time.textContent = formatDate(item.updatedAt);
    const favoriteButton = card.querySelector('[data-action="favorite"]');
    favoriteButton.setAttribute('aria-pressed', 'false');
    favoriteButton.textContent = 'У вибране';
    const descriptionButton = card.querySelector('[data-action="toggle-description"]');
    descriptionButton.setAttribute('aria-expanded', 'false');
    descriptionButton.setAttribute('aria-controls', fullDescId);
    descriptionButton.textContent = 'Показати опис';
    const detailsLink = card.querySelector('.exercise-card__details-link');
    detailsLink.href = detailsHref;
    detailsLink.setAttribute('aria-label', `Читати детальний опис вправи ${item.title}`);
    return listItem;
}
//# sourceMappingURL=card.js.map