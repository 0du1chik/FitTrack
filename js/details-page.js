import { lookupItem } from './collection.js';
import { exercises } from './data.js';
import { renderExerciseDetails, renderNotFound } from './details.js';
import { requireElement } from './dom.js';
import { initFeedbackForm } from './feedback.js';
const detailsContainer = requireElement('#details-container');
const breadcrumbCategory = document.querySelector('#breadcrumb-category');
const breadcrumbCurrent = document.querySelector('#breadcrumb-current');
const feedbackSection = document.querySelector('#feedback-section');
const params = new URLSearchParams(window.location.search);
const lookup = lookupItem(exercises, params.get('id'));
if (lookup.status === 'not-found') {
    renderNotFound(detailsContainer, breadcrumbCurrent);
    if (feedbackSection !== null) {
        feedbackSection.hidden = true;
    }
}
else {
    renderExerciseDetails(lookup.item, detailsContainer, breadcrumbCategory, breadcrumbCurrent);
    initFeedbackForm(lookup.item.id);
}
//# sourceMappingURL=details-page.js.map