import { createCard } from './card.js';
import { readDataSource, REQUEST_TIMEOUT_MS } from './config.js';
import { createService } from './create-service.js';
import { renderExerciseDetails, renderNotFound } from './details.js';
import { loadDetails } from './details-loader.js';
import { requireElement } from './dom.js';
import { isAbortError, NotFoundError } from './errors.js';
import { initFeedbackForm } from './feedback.js';
import { withTimeout } from './latest-request.js';
import { describeError } from './load-state.js';
import { retry } from './retry.js';
function readItemId(search) {
    return new URLSearchParams(search).get('id');
}
const service = createService(readDataSource(new URL(window.location.href)));
const container = requireElement('#details-container', HTMLElement);
const statusEl = document.querySelector('#details-status');
const retryEl = document.querySelector('#details-retry-btn');
const breadcrumbCategoryEl = document.querySelector('#breadcrumb-category');
const breadcrumbCurrentEl = document.querySelector('#breadcrumb-current');
const relatedList = document.querySelector('#related-exercises');
const cardTemplate = document.querySelector('#exercise-card-template');
const breadcrumbCategory = breadcrumbCategoryEl instanceof HTMLElement ? breadcrumbCategoryEl : null;
const breadcrumbCurrent = breadcrumbCurrentEl instanceof HTMLElement ? breadcrumbCurrentEl : null;
const retryButton = retryEl instanceof HTMLButtonElement ? retryEl : null;
const itemId = readItemId(window.location.search);
function setStatus(message) {
    if (statusEl instanceof HTMLElement) {
        statusEl.textContent = message;
    }
}
function setRetryVisible(visible) {
    if (retryButton !== null) {
        retryButton.hidden = !visible;
    }
}
async function initDetailsPage() {
    if (itemId === null || itemId.trim() === '') {
        setRetryVisible(false);
        renderNotFound(container, breadcrumbCurrent);
        setStatus('Ідентифікатор вправи не вказано.');
        return;
    }
    const startedAt = performance.now();
    const controller = new AbortController();
    setRetryVisible(false);
    setStatus('Завантаження вправи…');
    container.setAttribute('aria-busy', 'true');
    try {
        const data = await retry(() => loadDetails(service, itemId, withTimeout(controller.signal, REQUEST_TIMEOUT_MS)), { attempts: 3, baseDelayMs: 500, signal: controller.signal });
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
        if (isAbortError(error) && controller.signal.aborted) {
            return;
        }
        if (error instanceof NotFoundError) {
            setRetryVisible(false);
            setStatus('');
            renderNotFound(container, breadcrumbCurrent);
            return;
        }
        const info = describeError(error);
        setStatus(info.message);
        setRetryVisible(info.canRetry);
        console.error(error);
    }
}
retryButton?.addEventListener('click', () => {
    void initDetailsPage();
});
void initDetailsPage();
//# sourceMappingURL=details-page.js.map