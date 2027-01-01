import { createCard } from './card.js';
import { exercises } from './data.js';
import { requireElement } from './dom.js';
import { formDataToItem } from './form-data.js';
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

const form = requireElement('#exercise-add-form', HTMLFormElement);
const errorSummary = requireElement('#admin-error-summary', HTMLElement);
const previewSection = requireElement('#preview-section', HTMLElement);
const previewCardList = requireElement('#preview-card-list', HTMLUListElement);
const previewJson = requireElement('#preview-json', HTMLElement);
const cardTemplate = requireElement(
  '#exercise-card-template',
  HTMLTemplateElement,
);

form.noValidate = true;

const ruleMap = createRuleMap(EXERCISE_RULES);

const RADIO_GROUPS: readonly RadioGroupConfig[] = [
  {
    name: 'difficulty',
    label: 'Рівень складності',
    message: 'Оберіть рівень складності вправи',
  },
];

function getContext(): ValidationContext {
  const checkedDifficulty = form.querySelector(
    'input[name="difficulty"]:checked',
  );
  return {
    items: exercises,
    currentId: null,
    today: new Date().toISOString().slice(0, 10),
    values: {
      difficulty:
        checkedDifficulty instanceof HTMLInputElement
          ? checkedDifficulty.value
          : '',
    },
  };
}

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
  const errors = validateForm(form, ruleMap, getContext(), RADIO_GROUPS);
  renderErrorSummary(errorSummary, errors);

  if (errors.length > 0) {
    return;
  }

  const parsed = formDataToItem(new FormData(form));
  if (!parsed.ok) {
    const invalidField = form.elements.namedItem(parsed.field);
    if (invalidField instanceof Element && isFormField(invalidField)) {
      showFieldError(form, invalidField, 'Перевірте коректність значення поля');
    }
    return;
  }

  const cardElement = createCard(parsed.item, cardTemplate);
  previewCardList.replaceChildren(cardElement);
  previewJson.textContent = JSON.stringify(parsed.item, null, 2);
  previewSection.hidden = false;
  previewSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

form.addEventListener('reset', () => {
  errorSummary.hidden = true;
  errorSummary.replaceChildren();
  for (const field of getFields(form)) {
    if (field.name) {
      clearFieldError(form, field);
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
  updateDifficultyRequirements();
});

updateDifficultyRequirements();
