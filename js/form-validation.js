import { getNativeMessage } from './messages.js';
import { validateGroupSelected } from './validators.js';
function getErrorElement(form, fieldOrName) {
    const name = typeof fieldOrName === 'string' ? fieldOrName : fieldOrName.name;
    return form.querySelector(`[data-error-for="${name}"]`);
}
export function showFieldError(form, field, message) {
    field.setAttribute('aria-invalid', 'true');
    const errorEl = getErrorElement(form, field);
    if (errorEl !== null) {
        errorEl.textContent = message;
    }
}
export function clearFieldError(form, field) {
    field.removeAttribute('aria-invalid');
    const errorEl = getErrorElement(form, field);
    if (errorEl !== null) {
        errorEl.textContent = '';
    }
}
export function isFieldErrorVisible(field) {
    return field.getAttribute('aria-invalid') === 'true';
}
export function validateField(field, rules, context) {
    field.setCustomValidity('');
    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '') {
        return nativeMessage;
    }
    const fieldRules = rules[field.name] ?? [];
    for (const rule of fieldRules) {
        const message = rule(field.value, context);
        if (message !== '') {
            field.setCustomValidity(message);
            return message;
        }
    }
    return '';
}
export function validateRadioGroup(form, groupName, message) {
    const fieldset = form.querySelector(`[data-group="${groupName}"]`);
    const checked = form.querySelector(`input[name="${groupName}"]:checked`);
    const errorMessage = validateGroupSelected(checked ? [checked.value] : [], message);
    if (fieldset !== null) {
        if (errorMessage !== '') {
            fieldset.setAttribute('aria-invalid', 'true');
        }
        else {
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
export function renderErrorSummary(summaryContainer, errors) {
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
export function validateForm(form, rules, context, radioGroups = []) {
    const errors = [];
    const checkedRadioNames = new Set(radioGroups.map((g) => g.name));
    for (const element of form.elements) {
        if (!element.name || element.disabled || element.type === 'hidden') {
            continue;
        }
        if (element.type === 'radio' && checkedRadioNames.has(element.name)) {
            continue;
        }
        const message = validateField(element, rules, context);
        if (message !== '') {
            showFieldError(form, element, message);
            const labelEl = form.querySelector(`label[for="${element.id}"]`);
            const labelText = labelEl ? labelEl.textContent.replace(':', '').trim() : element.name;
            errors.push({
                targetId: element.id,
                label: labelText,
                message,
            });
        }
        else {
            clearFieldError(form, element);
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
//# sourceMappingURL=form-validation.js.map