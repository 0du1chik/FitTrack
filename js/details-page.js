import { createCard } from './card.js';
import { renderExerciseDetails, renderNotFound } from './details.js';
import { loadDetails } from './details-loader.js';
import { requireElement } from './dom.js';
import { isAbortError, NotFoundError } from './errors.js';
import { initFeedbackForm } from './feedback.js';
import { createMockService, readMockOptions } from './mock-service.js';
function readItemId(search) {
    return new URLSearchParams(search).get('id');
}
const container = requireElement('#details-container', HTMLElement);
const statusEl = document.querySelector('#details-status');
const breadcrumbCategoryEl = document.querySelector('#breadcrumb-category');
const breadcrumbCurrentEl = document.querySelector('#breadcrumb-current');
const relatedList = document.querySelector('#related-exercises');
const cardTemplate = document.querySelector('#exercise-card-template');
const breadcrumbCategory = breadcrumbCategoryEl instanceof HTMLElement ? breadcrumbCategoryEl : null;
const breadcrumbCurrent = breadcrumbCurrentEl instanceof HTMLElement ? breadcrumbCurrentEl : null;
const service = createMockService(readMockOptions(window.location.search));
const itemId = readItemId(window.location.search);
function setStatus(message) {
    if (statusEl instanceof HTMLElement) {
        statusEl.textContent = message;
    }
}
async function initDetailsPage() {
    if (itemId === null || itemId.trim() === '') {
        renderNotFound(container, breadcrumbCurrent);
        setStatus('Ідентифікатор вправи не вказано.');
        return;
    }
    const startedAt = performance.now();
    setStatus('Завантаження вправи…');
    container.setAttribute('aria-busy', 'true');
    try {
        const data = await loadDetails(service, itemId);
        const elapsedMs = Math.round(performance.now() - startedAt);
        console.log(`Сторінку деталей «${data.item.id}» завантажено за ${elapsedMs} мс`);
        container.removeAttribute('aria-busy');
        setStatus('');
        renderExerciseDetails(data.item, container, breadcrumbCategory, breadcrumbCurrent);
        const reviewsSection = document.querySelector('#reviews-container');
        if (reviewsSection instanceof HTMLElement) {
            reviewsSection.replaceChildren();
            if (data.reviews === null) {
                const msg = document.createElement('p');
                msg.textContent = 'Відгуки тимчасово недоступні.';
                reviewsSection.append(msg);
            }
            else if (data.reviews.length === 0) {
                const msg = document.createElement('p');
                msg.textContent = 'Відгуків поки немає.';
                reviewsSection.append(msg);
            }
            else {
                for (const rev of data.reviews) {
                    const article = document.createElement('article');
                    const header = document.createElement('strong');
                    header.textContent = `${rev.author} (${rev.rating}/5) — ${rev.createdAt}`;
                    const text = document.createElement('p');
                    text.textContent = rev.comment;
                    article.append(header, text);
                    reviewsSection.append(article);
                }
            }
        }
        if (relatedList instanceof HTMLUListElement &&
            cardTemplate instanceof HTMLTemplateElement) {
            const cards = data.related.map((other) => createCard(other, cardTemplate));
            relatedList.replaceChildren(...cards);
        }
        initFeedbackForm(data.item.id);
    }
    catch (error) {
        container.removeAttribute('aria-busy');
        if (isAbortError(error)) {
            return;
        }
        if (error instanceof NotFoundError) {
            setStatus('');
            renderNotFound(container, breadcrumbCurrent);
            return;
        }
        setStatus('Не вдалося завантажити дані вправи. Спробуйте пізніше.');
        console.error(error);
    }
}
void initDetailsPage();
//# sourceMappingURL=details-page.js.map