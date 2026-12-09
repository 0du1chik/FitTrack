import { exercises } from './data.js';
import { renderExerciseDetails, renderNotFound } from './details.js';
import { requireElement } from './dom.js';
import { initFeedbackForm } from './feedback.js';
const detailsContainer = requireElement('#details-container');
const breadcrumbCategory = document.querySelector('#breadcrumb-category');
const breadcrumbCurrent = document.querySelector('#breadcrumb-current');
const feedbackSection = document.querySelector('#feedback-section');
const params = new URLSearchParams(window.location.search);
const exerciseId = params.get('id');
const exercise = exercises.find((item) => item.id === exerciseId);
if (exercise === undefined) {
    renderNotFound(detailsContainer, breadcrumbCurrent);
    if (feedbackSection !== null) {
        feedbackSection.hidden = true;
    }
}
else {
    renderExerciseDetails(exercise, detailsContainer, breadcrumbCategory, breadcrumbCurrent);
    initFeedbackForm(exercise.id);
}
//# sourceMappingURL=details-page.js.map