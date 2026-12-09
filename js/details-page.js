import { lookupItem } from './collection.js';
import { exercises } from './data.js';
import { renderExerciseDetails, renderNotFound } from './details.js';
import { requireElement } from './dom.js';
import { initFeedbackForm } from './feedback.js';
function readItemId(search) {
    return new URLSearchParams(search).get('id');
}
const detailsContainer = requireElement('#details-container', HTMLElement);
const breadcrumbCategoryEl = document.querySelector('#breadcrumb-category');
const breadcrumbCategory = breadcrumbCategoryEl instanceof HTMLElement ? breadcrumbCategoryEl : null;
const breadcrumbCurrentEl = document.querySelector('#breadcrumb-current');
const breadcrumbCurrent = breadcrumbCurrentEl instanceof HTMLElement ? breadcrumbCurrentEl : null;
const feedbackSectionEl = document.querySelector('#feedback-section');
const feedbackSection = feedbackSectionEl instanceof HTMLElement ? feedbackSectionEl : null;
const lookup = lookupItem(exercises, readItemId(window.location.search));
switch (lookup.status) {
    case 'not-found':
        renderNotFound(detailsContainer, breadcrumbCurrent);
        if (feedbackSection !== null) {
            feedbackSection.hidden = true;
        }
        break;
    case 'found':
        renderExerciseDetails(lookup.item, detailsContainer, breadcrumbCategory, breadcrumbCurrent);
        initFeedbackForm(lookup.item.id);
        break;
    default: {
        const unreachable = lookup;
        throw new Error(`Невідомий статус пошуку: ${String(unreachable)}`);
    }
}
//# sourceMappingURL=details-page.js.map