import { type FormField, getFields } from './form-fields.js';
import { getNativeMessage } from './messages.js';
import type { ValidationContext, Validator } from './types/validation.js';
import { validateGroupSelected } from './validators.js';

export interface FormValidationError {
  targetId: string;
  label: string;
  message: string;
}

export interface RadioGroupConfig {
  name: string;
  label: string;
  message: string;
}

export interface RadioGroupResult {
  isValid: boolean;
  message: string;
  targetId: string;
}

function getErrorElement(
  form: HTMLFormElement,
  fieldOrName: FormField | string,
): Element | null {
  const name = typeof fieldOrName === 'string' ? fieldOrName : fieldOrName.name;
  return form.querySelector(`[data-error-for="${name}"]`);
}

export function createRuleMap(
  rules: Readonly<Record<string, readonly Validator[]>>,
): ReadonlyMap<string, readonly Validator[]> {
  return new Map(Object.entries(rules));
}

export function getRules(
  ruleMap: ReadonlyMap<string, readonly Validator[]>,
  name: string,
): readonly Validator[] {
  return ruleMap.get(name) ?? [];
}

export function showFieldError(
  form: HTMLFormElement,
  field: FormField,
  message: string,
): void {
  field.setAttribute('aria-invalid', 'true');
  const errorEl = getErrorElement(form, field);
  if (errorEl !== null) {
    errorEl.textContent = message;
  }
}

export function clearFieldError(form: HTMLFormElement, field: FormField): void {
  field.removeAttribute('aria-invalid');
  const errorEl = getErrorElement(form, field);
  if (errorEl !== null) {
    errorEl.textContent = '';
  }
}

export function isFieldErrorVisible(field: FormField): boolean {
  return field.getAttribute('aria-invalid') === 'true';
}

export function validateField(
  field: FormField,
  ruleMap: ReadonlyMap<string, readonly Validator[]>,
  context: ValidationContext,
): string {
  field.setCustomValidity('');

  const nativeMessage = getNativeMessage(field);
  if (nativeMessage !== '') {
    return nativeMessage;
  }

  const fieldRules = getRules(ruleMap, field.name);
  for (const rule of fieldRules) {
    const message = rule(field.value, context);
    if (message !== '') {
      field.setCustomValidity(message);
      return message;
    }
  }

  return '';
}

export function validateRadioGroup(
  form: HTMLFormElement,
  groupName: string,
  message: string,
): RadioGroupResult {
  const fieldset = form.querySelector(`[data-group="${groupName}"]`);
  const checked = form.querySelector(`input[name="${groupName}"]:checked`);
  const values = checked instanceof HTMLInputElement ? [checked.value] : [];
  const errorMessage = validateGroupSelected(values, message);

  if (fieldset !== null) {
    if (errorMessage !== '') {
      fieldset.setAttribute('aria-invalid', 'true');
    } else {
      fieldset.removeAttribute('aria-invalid');
    }
  }

  const errorEl = getErrorElement(form, groupName);
  if (errorEl !== null) {
    errorEl.textContent = errorMessage;
  }

  const firstInput = form.querySelector(`input[name="${groupName}"]`);
  return {
    isValid: errorMessage === '',
    message: errorMessage,
    targetId: firstInput?.id ?? fieldset?.id ?? '',
  };
}

export function renderErrorSummary(
  summaryContainer: HTMLElement,
  errors: readonly FormValidationError[],
): void {
  if (errors.length === 0) {
    summaryContainer.hidden = true;
    summaryContainer.replaceChildren();
    return;
  }

  const title = document.createElement('h3');
  title.className = 'error-summary__title';
  title.textContent = `У формі виявлено помилки (${errors.length}):`;

  const list = document.createElement('ul');
  list.className = 'error-summary__list';

  for (const err of errors) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.className = 'error-summary__link';
    link.href = `#${err.targetId}`;
    link.textContent = `${err.label}: ${err.message}`;
    item.append(link);
    list.append(item);
  }

  summaryContainer.replaceChildren(title, list);
  summaryContainer.hidden = false;
  summaryContainer.focus();
}

export function validateForm(
  form: HTMLFormElement,
  ruleMap: ReadonlyMap<string, readonly Validator[]>,
  context: ValidationContext,
  radioGroups: readonly RadioGroupConfig[] = [],
): FormValidationError[] {
  const errors: FormValidationError[] = [];
  const checkedRadioNames = new Set(radioGroups.map((g) => g.name));

  for (const field of getFields(form)) {
    if (!field.name || field.disabled || field.type === 'hidden') {
      continue;
    }
    if (field.type === 'radio' && checkedRadioNames.has(field.name)) {
      continue;
    }

    const message = validateField(field, ruleMap, context);
    if (message !== '') {
      showFieldError(form, field, message);
      const labelEl = form.querySelector(`label[for="${field.id}"]`);
      const labelText = labelEl?.textContent
        ? labelEl.textContent.replace(':', '').trim()
        : field.name;
      errors.push({
        targetId: field.id,
        label: labelText,
        message,
      });
    } else {
      clearFieldError(form, field);
    }
  }

  for (const group of radioGroups) {
    const result = validateRadioGroup(form, group.name, group.message);
    if (!result.isValid) {
      errors.push({
        targetId: result.targetId,
        label: group.label,
        message: result.message,
      });
    }
  }

  return errors;
}
