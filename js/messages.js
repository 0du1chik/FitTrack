export function getNativeMessage(field) {
    const validity = field.validity;
    if (validity.valueMissing) {
        return field.dataset.requiredMessage ?? 'Заповніть це поле';
    }
    if (validity.tooShort && !(field instanceof HTMLSelectElement)) {
        return `Введіть щонайменше ${field.minLength} символів (зараз ${field.value.trim().length})`;
    }
    if (validity.tooLong && !(field instanceof HTMLSelectElement)) {
        return `Введіть не більше ${field.maxLength} символів`;
    }
    if (validity.rangeUnderflow && field instanceof HTMLInputElement) {
        return `Значення має бути не менше ${field.min}`;
    }
    if (validity.rangeOverflow && field instanceof HTMLInputElement) {
        return `Значення має бути не більше ${field.max}`;
    }
    if (validity.stepMismatch && field instanceof HTMLInputElement) {
        return `Введіть значення з кроком ${field.step || '1'}`;
    }
    if (validity.patternMismatch) {
        return field.dataset.patternMessage ?? 'Значення не відповідає очікуваному формату';
    }
    if (validity.typeMismatch && field instanceof HTMLInputElement) {
        if (field.type === 'email') {
            return 'Введіть коректну адресу електронної пошти (наприклад, athlete@example.com)';
        }
        if (field.type === 'url') {
            return 'Введіть коректне посилання, що починається з https://';
        }
        return 'Введіть значення у правильному форматі';
    }
    if (validity.badInput) {
        return 'Введіть коректне числове значення';
    }
    return '';
}
//# sourceMappingURL=messages.js.map