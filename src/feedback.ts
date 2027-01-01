import { formDataToFeedback } from './form-data.js';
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
import { FEEDBACK_RULES } from './validators.js';

export function initFeedbackForm(exerciseId: string): void {
  const formEl = document.querySelector('#feedback-form');
  const errorSummaryEl = document.querySelector('#feedback-error-summary');
  const successBoxEl = document.querySelector('#feedback-success');

  if (
    !(formEl instanceof HTMLFormElement) ||
    !(errorSummaryEl instanceof HTMLElement) ||
    !(successBoxEl instanceof HTMLElement)
  ) {
    return;
  }

  const form = formEl;
  const errorSummary = errorSummaryEl;
  const successBox = successBoxEl;

  form.noValidate = true;

  const ruleMap = createRuleMap(FEEDBACK_RULES);

  const hiddenIdField = form.elements.namedItem('exerciseId');
  if (hiddenIdField instanceof HTMLInputElement) {
    hiddenIdField.value = exerciseId;
  }

  const RADIO_GROUPS: readonly RadioGroupConfig[] = [
    {
      name: 'rating',
      label: 'Оцінка інструкції',
      message: 'Оберіть оцінку від 1 до 5',
    },
  ];

  function getContext(): ValidationContext {
    return {
      today: new Date().toISOString().slice(0, 10),
    };
  }

  function checkSingleField(field: FormField): void {
    if (!field.name || field.type === 'hidden') {
      return;
    }
    if (
      field instanceof HTMLInputElement &&
      field.type === 'radio' &&
      field.name === 'rating'
    ) {
      const group = RADIO_GROUPS[0];
      if (group !== undefined) {
        validateRadioGroup(form, 'rating', group.message);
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
    }
  });

  form.addEventListener('submit', (event: SubmitEvent) => {
    event.preventDefault();
    successBox.hidden = true;

    const errors = validateForm(form, ruleMap, getContext(), RADIO_GROUPS);
    renderErrorSummary(errorSummary, errors);

    if (errors.length > 0) {
      return;
    }

    const payload = formDataToFeedback(new FormData(form));
    form.reset();
    if (hiddenIdField instanceof HTMLInputElement) {
      hiddenIdField.value = exerciseId;
    }
    successBox.textContent = `Дякуємо! Ваш відгук (оцінка ${payload.rating}/5) та заявку на тренування ${payload.trainingDate} о ${payload.trainingTime} успішно прийнято.`;
    successBox.hidden = false;
  });

  form.addEventListener('reset', () => {
    errorSummary.hidden = true;
    errorSummary.replaceChildren();
    for (const field of getFields(form)) {
      if (field.name) {
        clearFieldError(form, field);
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
