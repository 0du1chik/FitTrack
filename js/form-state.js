export function setPending(form, statusEl, pending, message = 'Збереження…') {
    form.setAttribute('aria-busy', pending ? 'true' : 'false');
    const buttons = form.querySelectorAll('button');
    for (const button of buttons) {
        button.disabled = pending;
    }
    statusEl.textContent = pending ? message : '';
}
//# sourceMappingURL=form-state.js.map