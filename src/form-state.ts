export function setPending(
  form: HTMLFormElement,
  statusEl: HTMLElement,
  pending: boolean,
  message = 'Збереження…',
): void {
  form.setAttribute('aria-busy', pending ? 'true' : 'false');
  const buttons = form.querySelectorAll('button');
  for (const button of buttons) {
    button.disabled = pending;
  }
  statusEl.textContent = pending ? message : '';
}
