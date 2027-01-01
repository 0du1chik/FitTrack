import { readDataSource } from './config.js';
import { createService } from './create-service.js';
import { requireElement } from './dom.js';
import { setPending } from './form-state.js';
import { describeError } from './load-state.js';
import { initThemeSwitcher } from './theme.js';
import type { NewExercise } from './types/exercise.js';

initThemeSwitcher();

const form = requireElement('#create-form', HTMLFormElement);
const statusEl = requireElement('#form-status', HTMLElement);
const service = createService(readDataSource(new URL(window.location.href)));

function getText(data: FormData, key: string, fallback = ''): string {
  const value = data.get(key);
  return typeof value === 'string' ? value : fallback;
}

function buildNewExercise(data: FormData): NewExercise {
  const title = getText(data, 'title');
  const code = getText(data, 'code') || `EX-${Date.now()}`;
  const category = getText(data, 'category', 'legs') as NewExercise['category'];
  const difficulty = getText(
    data,
    'difficulty',
    'medium',
  ) as NewExercise['difficulty'];
  const unit = getText(data, 'unit', 'повт.') as NewExercise['unit'];
  const baseReps = Number(data.get('baseReps') ?? 10);
  const shortDesc = getText(data, 'shortDesc').trim();
  const description = getText(data, 'description').trim();
  const techniqueNotesRaw = getText(data, 'techniqueNotes').trim();

  const categoryLabels: Record<NewExercise['category'], string> = {
    chest: 'Грудні',
    back: 'Спина',
    legs: 'Ноги',
    shoulders: 'Плечі',
    core: "М'язи кору",
    cardio: 'Кардіо',
  };

  const difficultyLabels: Record<NewExercise['difficulty'], string> = {
    easy: 'Початковий',
    medium: 'Середній',
    hard: 'Просунутий',
  };

  return {
    code,
    title,
    category,
    categoryLabel: categoryLabels[category],
    difficulty,
    difficultyLabel: difficultyLabels[difficulty],
    baseReps: Number.isFinite(baseReps) ? baseReps : 10,
    unit,
    updatedAt: new Date().toISOString().slice(0, 10),
    image: getText(data, 'image').trim() || 'images/squat-800.webp',
    imageAlt: getText(data, 'imageAlt').trim() || title,
    imageCaption: getText(data, 'imageCaption').trim() || title,
    shortDesc,
    description,
    techniqueNotes: techniqueNotesRaw === '' ? null : techniqueNotesRaw,
    isAvailable: data.get('isAvailable') !== null,
    isBase: data.get('isBase') !== null,
    programLevels: [],
  };
}

async function handleSubmit(event: SubmitEvent): Promise<void> {
  event.preventDefault();
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const newItem = buildNewExercise(new FormData(form));
  setPending(form, statusEl, true, 'Збереження…');

  try {
    const created = await service.createItem(newItem);
    const url = new URL('details.html', window.location.href);
    url.searchParams.set('id', created.id);
    url.searchParams.set('notice', 'created');
    window.location.assign(url.toString());
  } catch (error: unknown) {
    const info = describeError(error);
    statusEl.textContent = info.message;
  } finally {
    setPending(form, statusEl, false);
  }
}

form.addEventListener('submit', (event: SubmitEvent) => {
  void handleSubmit(event);
});
