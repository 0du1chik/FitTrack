import { exercises } from './data.js';
import { requireElement } from './dom.js';
import { fillForm, formDataToItem } from './form-data.js';
import { clearFieldError, isFieldErrorVisible, renderErrorSummary, showFieldError, validateField, validateForm, validateRadioGroup, } from './form-validation.js';
import { EXERCISE_RULES } from './validators.js';
const notFoundSection = requireElement('#edit-not-found');
const editSection = requireElement('#edit-section');
const form = requireElement('#exercise-edit-form');
const errorSummary = requireElement('#edit-error-summary');
const previewSection = requireElement('#edit-preview-section');
const previewJson = requireElement('#edit-preview-json');
form.noValidate = true;
const params = new URLSearchParams(window.location.search);
const itemId = params.get('id');
const currentExercise = exercises.find((item) => item.id === itemId) ?? null;
const RADIO_GROUPS = [
    { name: 'difficulty', label: 'Рівень складності', message: 'Оберіть рівень складності вправи' },
];
if (currentExercise === null) {
    editSection.hidden = true;
    notFoundSection.hidden = false;
}
else {
    notFoundSection.hidden = true;
    editSection.hidden = false;
    fillForm(form, currentExercise);
}
function getContext() {
    const checkedDifficulty = form.querySelector('input[name="difficulty"]:checked');
    return {
        items: exercises,
        currentId: currentExercise?.id ?? null,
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
    if (currentExercise === null) {
        return;
    }
    const errors = validateForm(form, EXERCISE_RULES, getContext(), RADIO_GROUPS);
    renderErrorSummary(errorSummary, errors);
    if (errors.length > 0) {
        return;
    }
    const updatedItem = formDataToItem(new FormData(form), currentExercise);
    previewJson.textContent = JSON.stringify(updatedItem, null, 2);
    previewSection.hidden = false;
});
form.addEventListener('reset', (event) => {
    event.preventDefault();
    errorSummary.hidden = true;
    errorSummary.replaceChildren();
    previewSection.hidden = true;
    for (const el of form.elements) {
        if (el.name) {
            clearFieldError(form, el);
        }
    }
    if (currentExercise !== null) {
        fillForm(form, currentExercise);
    }
});
//# sourceMappingURL=admin-edit-page.js.map