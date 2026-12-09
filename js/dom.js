export function requireElement(selector, root = document) {
    const element = root.querySelector(selector);
    if (element === null) {
        throw new Error(`Обов'язковий елемент не знайдено за селектором: "${selector}"`);
    }
    return element;
}
//# sourceMappingURL=dom.js.map