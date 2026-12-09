import { createCard } from './card.js';
import { exercises } from './data.js';
import { requireElement } from './dom.js';
import { formDataToItem } from './form-data.js';
import { clearFieldError, isFieldErrorVisible, renderErrorSummary, showFieldError, validateField, validateForm, validateRadioGroup, } from './form-validation.js';
import { EXERCISE_RULES } from './validators.js';
const form = requireElement('#exercise-add-form');
const errorSummary = requireElement('#admin-error-summary');
const previewSection = requireElement('#preview-section');
const previewCardList = requireElement('#preview-card-list');
const previewJson = requireElement('#preview-json');
const cardTemplate = requireElement('#exercise-card-template');
form.noValidate = true;
const RADIO_GROUPS = [
    { name: 'difficulty', label: 'Рівень складності', message: 'Оберіть рівень складності вправи' },
];
function getContext() {
    const checkedDifficulty = form.querySelector('input[name="difficulty"]:checked');
    return {
        items: exercises,
        currentId: null,
        today: new Date().toISOString().slice(0, 10),
        values: {
            difficulty: checkedDifficulty ? checkedDifficulty.value : '',
        },
    };
}
function checkSingleField(field) {
    if (!field.name || field.type === 'hidden') {
        return;
    }
    if (field.type === 'radio' && field.name === 'difficulty') {
        validateRadioGroup(form, 'difficulty', RADIO_GROUPS[0].message);
        const descField = form.elements.namedItem('description');
        if (descField !== null && isFieldErrorVisible(descField)) {
            const descMsg = validateField(descField, EXERCISE_RULES, getContext());
            if (descMsg === '') {
                clearFieldError(form, descField);
            }
            else {
                showFieldError(form, descField, descMsg);
            }
        }
        return;
    }
    const message = validateField(field, EXERCISE_RULES, getContext());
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
    if (field instanceof HTMLElement && 'name' in field && isFieldErrorVisible(field)) {
        checkSingleField(field);
    }
});
form.addEventListener('change', (event) => {
    const field = event.target;
    if (field instanceof HTMLInputElement &&
        (field.type === 'radio' || field.type === 'checkbox')) {
        checkSingleField(field);
    }
    else if (field instanceof HTMLSelectElement) {
        checkSingleField(field);
    }
});
form.addEventListener('submit', (event) => {
    event.preventDefault();
    const errors = validateForm(form, EXERCISE_RULES, getContext(), RADIO_GROUPS);
    renderErrorSummary(errorSummary, errors);
    if (errors.length > 0) {
        return;
    }
    const newItem = formDataToItem(new FormData(form));
    const cardElement = createCard(newItem, cardTemplate);
    previewCardList.replaceChildren(cardElement);
    previewJson.textContent = JSON.stringify(newItem, null, 2);
    previewSection.hidden = false;
    previewSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
form.addEventListener('reset', () => {
    errorSummary.hidden = true;
    errorSummary.replaceChildren();
    for (const el of form.elements) {
        if (el.name) {
            clearFieldError(form, el);
        }
    }
    const fieldset = form.querySelector('[data-group="difficulty"]');
    if (fieldset !== null) {
        fieldset.removeAttribute('aria-invalid');
    }
    const diffError = form.querySelector('[data-error-for="difficulty"]');
    if (diffError !== null) {
        diffError.textContent = '';
    }
});
//# sourceMappingURL=admin-page.js.map