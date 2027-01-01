import { readDataSource, REQUEST_TIMEOUT_MS } from './config.js';
import { createService } from './create-service.js';
import { requireElement } from './dom.js';
import { NotFoundError } from './errors.js';
import { setPending } from './form-state.js';
import { diffItem, isEmptyPatch } from './item-diff.js';
import { describeError } from './load-state.js';
import { retry } from './retry.js';
import { initThemeSwitcher } from './theme.js';
import type { Exercise, NewExercise } from './types/exercise.js';

initThemeSwitcher();

const form = requireElement('#exercise-edit-form', HTMLFormElement);
const statusEl = requireElement('#form-status', HTMLElement);
const notFoundBox = document.getElementById('edit-not-found');
const deleteBtn = requireElement('#delete-btn', HTMLButtonElement);
const deleteDialog = requireElement('#delete-dialog', HTMLDialogElement);

const service = createService(readDataSource(new URL(window.location.href)));
const params = new URLSearchParams(window.location.search);
const itemId = params.get('id') ?? '';

let originalItem: Exercise | null = null;

function getText(data: FormData, key: string, fallback = ''): string {
  const value = data.get(key);
  return typeof value === 'string' ? value : fallback;
}

function fillEditForm(target: HTMLFormElement, item: Exercise): void {
  const setVal = (name: string, value: string): void => {
    const field = target.elements.namedItem(name);
    if (
      field instanceof HTMLInputElement ||
      field instanceof HTMLTextAreaElement ||
      field instanceof HTMLSelectElement
    ) {
      field.value = value;
    }
  };
  const setCheck = (name: string, checked: boolean): void => {
    const field = target.elements.namedItem(name);
    if (field instanceof HTMLInputElement && field.type === 'checkbox') {
      field.checked = checked;
    }
  };

  setVal('code', item.code);
  setVal('title', item.title);
  setVal('category', item.category);
  setVal('difficulty', item.difficulty);
  setVal('baseReps', String(item.baseReps));
  setVal('unit', item.unit);
  setVal('updatedAt', item.updatedAt);
  setVal('shortDesc', item.shortDesc);
  setVal('description', item.description);
  setVal('techniqueNotes', item.techniqueNotes ?? '');
  setVal('image', item.image);
  setVal('imageAlt', item.imageAlt);
  setVal('imageCaption', item.imageCaption);
  setCheck('isAvailable', item.isAvailable);
  setCheck('isBase', item.isBase);
}

function showNotFound(): void {
  form.hidden = true;
  if (notFoundBox !== null) {
    notFoundBox.hidden = false;
  }
  statusEl.textContent = 'Позицію не знайдено';
}

function readEditedItem(original: Exercise, data: FormData): NewExercise {
  const title = getText(data, 'title', original.title).trim();
  const baseRepsRaw = Number(data.get('baseReps'));
  const techniqueNotesRaw = getText(data, 'techniqueNotes').trim();

  return {
    code: getText(data, 'code', original.code).trim(),
    title,
    category: original.category,
    categoryLabel: original.categoryLabel,
    difficulty: original.difficulty,
    difficultyLabel: original.difficultyLabel,
    baseReps: Number.isFinite(baseRepsRaw) ? baseRepsRaw : original.baseReps,
    unit: original.unit,
    updatedAt: original.updatedAt,
    image: getText(data, 'image', original.image).trim(),
    imageAlt: getText(data, 'imageAlt', original.imageAlt).trim(),
    imageCaption: getText(data, 'imageCaption', original.imageCaption).trim(),
    shortDesc: getText(data, 'shortDesc', original.shortDesc).trim(),
    description: getText(data, 'description', original.description).trim(),
    techniqueNotes: techniqueNotesRaw === '' ? null : techniqueNotesRaw,
    isAvailable: data.get('isAvailable') !== null,
    isBase: data.get('isBase') !== null,
    programLevels: original.programLevels,
  };
}

async function init(): Promise<void> {
  if (itemId === '') {
    showNotFound();
    return;
  }

  setPending(form, statusEl, true, 'Завантаження…');
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      controller.abort();
    }, REQUEST_TIMEOUT_MS);
    try {
      originalItem = await retry(
        () => service.getItem(itemId, controller.signal),
        { attempts: 3, baseDelayMs: 500, signal: controller.signal },
      );
    } finally {
      window.clearTimeout(timer);
    }
    fillEditForm(form, originalItem);
    statusEl.textContent = '';
  } catch (error: unknown) {
    if (error instanceof NotFoundError) {
      showNotFound();
      return;
    }
    statusEl.textContent = describeError(error).message;
  } finally {
    setPending(form, statusEl, false);
  }
}

async function saveChanges(original: Exercise): Promise<void> {
  const edited = readEditedItem(original, new FormData(form));
  const patch = diffItem(original, edited);

  if (isEmptyPatch(patch)) {
    statusEl.textContent = 'Змін немає';
    return;
  }

  setPending(form, statusEl, true, 'Збереження…');
  try {
    const updated = await service.updateItem(original.id, patch);
    originalItem = updated;
    fillEditForm(form, updated);
    statusEl.textContent = 'Зміни збережено';
  } catch (error: unknown) {
    if (error instanceof NotFoundError) {
      showNotFound();
      return;
    }
    statusEl.textContent = describeError(error).message;
  } finally {
    setPending(form, statusEl, false);
  }
}

async function removeItem(item: Exercise): Promise<void> {
  setPending(form, statusEl, true, 'Видалення…');
  try {
    await service.deleteItem(item.id);
    const url = new URL('index.html', window.location.href);
    url.searchParams.set('notice', 'deleted');
    window.location.assign(url.toString());
  } catch (error: unknown) {
    if (error instanceof NotFoundError) {
      showNotFound();
      return;
    }
    statusEl.textContent = describeError(error).message;
  } finally {
    setPending(form, statusEl, false);
  }
}

form.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();
  if (originalItem === null) {
    return;
  }
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }
  void saveChanges(originalItem);
});

deleteBtn.addEventListener('click', () => {
  deleteDialog.showModal();
});

deleteDialog.addEventListener('close', () => {
  if (deleteDialog.returnValue === 'confirm' && originalItem !== null) {
    void removeItem(originalItem);
  }
});

void init();
