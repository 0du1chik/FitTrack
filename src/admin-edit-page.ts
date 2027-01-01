import { lookupItem } from './collection.js';
import { exercises } from './data.js';
import { requireElement } from './dom.js';
import { fillForm, formDataToItem } from './form-data.js';
import { type FormField, getFields, isFormField } from './form-fields.js';
import {
  clearFieldError,
  createRuleMap,
  isFieldErrorVisible,
  type RadioGroupConfig,
  renderErrorSummary,
  showFieldError,
  validateField,
  validateForm,
  validateRadioGroup,
} from './form-validation.js';
import type { ValidationContext } from './types/validation.js';
import { EXERCISE_RULES } from './validators.js';

function readItemId(search: string): string | null {
  return new URLSearchParams(search).get('id');
}

const notFoundSection = requireElement('#edit-not-found', HTMLElement);
const editSection = requireElement('#edit-section', HTMLElement);
const form = requireElement('#exercise-edit-form', HTMLFormElement);
const errorSummary = requireElement('#edit-error-summary', HTMLElement);
const previewSection = requireElement('#edit-preview-section', HTMLElement);
const previewJson = requireElement('#edit-preview-json', HTMLElement);

form.noValidate = true;

const ruleMap = createRuleMap(EXERCISE_RULES);
const lookup = lookupItem(exercises, readItemId(window.location.search));
const currentExercise = lookup.status === 'found' ? lookup.item : null;

const RADIO_GROUPS: readonly RadioGroupConfig[] = [
  {
    name: 'difficulty',
    label: 'Рівень складності',
    message: 'Оберіть рівень складності вправи',
  },
];

function updateDifficultyRequirements(): void {
  const checkedDifficulty = form.querySelector(
    'input[name="difficulty"]:checked',
  );
  const isHard =
    checkedDifficulty instanceof HTMLInputElement &&
    checkedDifficulty.value === 'hard';
  const descField = form.elements.namedItem('description');

  if (descField instanceof HTMLTextAreaElement) {
    descField.required = isHard;
    const hintEl = form.querySelector('[data-hint-for="description"]');
    if (hintEl instanceof HTMLElement) {
      hintEl.textContent = isHard
        ? 'Обов’язково для рівня «Просунутий»: опишіть біомеханіку руху (понад 50 символів).'
        : 'Необов’язково для початкового та середнього рівнів.';
    }
  }
}

if (currentExercise === null) {
  editSection.hidden = true;
  notFoundSection.hidden = false;
} else {
  notFoundSection.hidden = true;
  editSection.hidden = false;
  fillForm(form, currentExercise);
  updateDifficultyRequirements();
}

function getContext(): ValidationContext {
  const checkedDifficulty = form.querySelector(
    'input[name="difficulty"]:checked',
  );
  return {
    items: exercises,
    currentId: currentExercise?.id ?? null,
    today: new Date().toISOString().slice(0, 10),
    values: {
      difficulty:
        checkedDifficulty instanceof HTMLInputElement
          ? checkedDifficulty.value
          : '',
    },
  };
}

function checkSingleField(field: FormField): void {
  if (!field.name || field.type === 'hidden') {
    return;
  }
  if (
    field instanceof HTMLInputElement &&
    field.type === 'radio' &&
    field.name === 'difficulty'
  ) {
    const group = RADIO_GROUPS[0];
    if (group !== undefined) {
      validateRadioGroup(form, 'difficulty', group.message);
    }
    updateDifficultyRequirements();
    const descField = form.elements.namedItem('description');
    if (
      descField instanceof Element &&
      isFormField(descField) &&
      isFieldErrorVisible(descField)
    ) {
      const descMsg = validateField(descField, ruleMap, getContext());
      if (descMsg === '') {
        clearFieldError(form, descField);
      } else {
        showFieldError(form, descField, descMsg);
      }
    }
    return;
  }

  const message = validateField(field, ruleMap, getContext());
  if (message === '') {
    clearFieldError(form, field);
  } else {
    showFieldError(form, field, message);
  }
}

form.addEventListener('focusout', (event: FocusEvent) => {
  const target = event.target;
  if (
    target instanceof Element &&
    isFormField(target) &&
    target.type !== 'radio'
  ) {
    checkSingleField(target);
  }
});

form.addEventListener('input', (event: Event) => {
  const target = event.target;
  if (
    target instanceof Element &&
    isFormField(target) &&
    isFieldErrorVisible(target)
  ) {
    checkSingleField(target);
  }
});

form.addEventListener('change', (event: Event) => {
  const target = event.target;
  if (
    target instanceof HTMLInputElement &&
    (target.type === 'radio' || target.type === 'checkbox')
  ) {
    checkSingleField(target);
  } else if (target instanceof HTMLSelectElement) {
    checkSingleField(target);
  }
});

form.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();
  if (currentExercise === null) {
    return;
  }
  const errors = validateForm(form, ruleMap, getContext(), RADIO_GROUPS);
  renderErrorSummary(errorSummary, errors);

  if (errors.length > 0) {
    return;
  }

  const parsed = formDataToItem(new FormData(form), currentExercise);
  if (!parsed.ok) {
    const invalidField = form.elements.namedItem(parsed.field);
    if (invalidField instanceof Element && isFormField(invalidField)) {
      showFieldError(form, invalidField, 'Перевірте коректність значення поля');
    }
    return;
  }

  previewJson.textContent = JSON.stringify(parsed.item, null, 2);
  previewSection.hidden = false;
});

form.addEventListener('reset', (event: Event) => {
  event.preventDefault();
  errorSummary.hidden = true;
  errorSummary.replaceChildren();
  previewSection.hidden = true;
  for (const field of getFields(form)) {
    if (field.name) {
      clearFieldError(form, field);
    }
  }
  if (currentExercise !== null) {
    fillForm(form, currentExercise);
    updateDifficultyRequirements();
  }
});
