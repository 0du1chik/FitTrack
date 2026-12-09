const NATIVE_MESSAGES = Object.freeze({
    valueMissing: (field) => field.dataset.requiredMessage ?? 'Заповніть це поле',
    tooShort: (field) => `Введіть щонайменше ${field.minLength} символів (зараз ${field.value.trim().length})`,
    tooLong: (field) => `Введіть не більше ${field.maxLength} символів`,
    rangeUnderflow: (field) => `Значення має бути не менше ${field.min}`,
    rangeOverflow: (field) => `Значення має бути не більше ${field.max}`,
    stepMismatch: (field) => `Введіть значення з кроком ${field.step || 1}`,
    patternMismatch: (field) => field.dataset.patternMessage ?? 'Значення не відповідає очікуваному формату',
    typeMismatch: (field) => {
        if (field.type === 'email') {
            return 'Введіть коректну адресу електронної пошти (наприклад, athlete@example.com)';
        }
        if (field.type === 'url') {
            return 'Введіть коректне посилання, що починається з https://';
        }
        return 'Введіть значення у правильному форматі';
    },
    badInput: () => 'Введіть коректне числове значення',
});
export function getNativeMessage(field) {
    const failedKey = Object.keys(NATIVE_MESSAGES).find((key) => field.validity[key]);
    return failedKey === undefined ? '' : NATIVE_MESSAGES[failedKey](field);
}
//# sourceMappingURL=messages.js.map