import { formDataToFeedback } from './form-data.js';
import { clearFieldError, isFieldErrorVisible, renderErrorSummary, showFieldError, validateField, validateForm, validateRadioGroup, } from './form-validation.js';
import { FEEDBACK_RULES } from './validators.js';
export function initFeedbackForm(exerciseId) {
    const form = document.querySelector('#feedback-form');
    const errorSummary = document.querySelector('#feedback-error-summary');
    const successBox = document.querySelector('#feedback-success');
    if (form === null || errorSummary === null || successBox === null) {
        return;
    }
    form.noValidate = true;
    const hiddenIdField = form.elements.namedItem('exerciseId');
    if (hiddenIdField !== null) {
        hiddenIdField.value = exerciseId ?? '';
    }
    const RADIO_GROUPS = [
        { name: 'rating', label: 'Оцінка інструкції', message: 'Оберіть оцінку від 1 до 5' },
    ];
    function getContext() {
        return {
            today: new Date().toISOString().slice(0, 10),
        };
    }
    function checkSingleField(field) {
        if (!field.name || field.type === 'hidden') {
            return;
        }
        if (field.type === 'radio' && field.name === 'rating') {
            validateRadioGroup(form, 'rating', RADIO_GROUPS[0].message);
            return;
        }
        const message = validateField(field, FEEDBACK_RULES, getContext());
        if (message === '') {
            clearFieldError(form, field);
        }
        else {
            showFieldError(form, field, message);
        }
    }
    form.addEventListener('focusout', (event) => {
        const field = event.target;
        if (field instanceof HTMLElement && 'name' in field && field.type !== 'radio') {
            checkSingleField(field);
        }
    });
    form.addEventListener('input', (event) => {
        const field = event.target;
        if (field instanceof HTMLElement && 'name' in field && isFieldErrorVisible(form, field)) {
            checkSingleField(field);
        }
    });
    form.addEventListener('change', (event) => {
        const field = event.target;
        if (field instanceof HTMLInputElement &&
            (field.type === 'radio' || field.type === 'checkbox')) {
            checkSingleField(field);
        }
    });
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        successBox.hidden = true;
        const errors = validateForm(form, FEEDBACK_RULES, getContext(), RADIO_GROUPS);
        renderErrorSummary(errorSummary, errors);
        if (errors.length > 0) {
            return;
        }
        const payload = formDataToFeedback(new FormData(form));
        form.reset();
        if (hiddenIdField !== null) {
            hiddenIdField.value = exerciseId ?? '';
        }
        successBox.textContent = `Дякуємо! Ваш відгук (оцінка ${payload.rating}/5) та заявку на тренування ${payload.trainingDate} о ${payload.trainingTime} успішно прийнято.`;
        successBox.hidden = false;
    });
    form.addEventListener('reset', () => {
        errorSummary.hidden = true;
        errorSummary.replaceChildren();
        for (const el of form.elements) {
            if (el.name) {
                clearFieldError(form, el);
            }
        }
        const fieldset = form.querySelector('[data-group="rating"]');
        if (fieldset !== null) {
            fieldset.removeAttribute('aria-invalid');
        }
        const rateError = form.querySelector('[data-error-for="rating"]');
        if (rateError !== null) {
            rateError.textContent = '';
        }
    });
}
//# sourceMappingURL=feedback.js.map