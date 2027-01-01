import { isFormField } from './form-fields.js';
import { parseOptionalNumber, readText } from './form-values.js';
import { categoryLabel, difficultyLabel } from './format.js';
import { isDifficultyLevel, isExerciseUnit, isMuscleGroup } from './guards.js';
import type { Exercise } from './types/exercise.js';

export type NewExercise = Omit<Exercise, 'id'> & { id?: string };

export type ParseResult =
  { ok: true; item: Exercise } | { ok: false; field: keyof Exercise };

export interface FeedbackEntry {
  exerciseId: string;
  email: string;
  phone: string | null;
  rating: number;
  trainingDate: string;
  trainingTime: string;
  comment: string;
  consent: boolean;
}

export function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function formDataToItem(
  formData: FormData,
  existingItem: Exercise | null = null,
): ParseResult {
  const category = readText(formData, 'category');
  if (!isMuscleGroup(category)) {
    return { ok: false, field: 'category' };
  }

  const difficulty = readText(formData, 'difficulty');
  if (!isDifficultyLevel(difficulty)) {
    return { ok: false, field: 'difficulty' };
  }

  const unitRaw = readText(formData, 'unit') || 'повт.';
  if (!isExerciseUnit(unitRaw)) {
    return { ok: false, field: 'unit' };
  }

  const baseReps = parseOptionalNumber(readText(formData, 'baseReps'));
  if (baseReps === null) {
    return { ok: false, field: 'baseReps' };
  }

  const title = normalizeText(readText(formData, 'title'));
  const rawCaption = normalizeText(readText(formData, 'imageCaption'));
  const rawDescription = normalizeText(readText(formData, 'description'));
  const rawNotes = normalizeText(readText(formData, 'techniqueNotes'));
  const shortDesc = normalizeText(readText(formData, 'shortDesc'));
  const rawId = readText(formData, 'id').trim();
  const id = rawId !== '' ? rawId : crypto.randomUUID();

  return {
    ok: true,
    item: {
      id,
      code: normalizeText(readText(formData, 'code')).toUpperCase(),
      title,
      category,
      categoryLabel: categoryLabel(category),
      difficulty,
      difficultyLabel: difficultyLabel(difficulty),
      baseReps,
      unit: unitRaw,
      updatedAt: readText(formData, 'updatedAt'),
      image: normalizeText(readText(formData, 'image')),
      imageAlt: normalizeText(readText(formData, 'imageAlt')),
      imageCaption: rawCaption !== '' ? rawCaption : title,
      shortDesc,
      description: rawDescription !== '' ? rawDescription : shortDesc,
      techniqueNotes: rawNotes !== '' ? rawNotes : null,
      isAvailable: formData.has('isAvailable'),
      isBase: formData.has('isBase'),
      programLevels: existingItem?.programLevels ?? [
        {
          level: 'Початковий (Beginner)',
          sets: 3,
          reps: '10 – 12',
          percent1RM: 60,
        },
        {
          level: 'Середній (Intermediate)',
          sets: 4,
          reps: '8',
          percent1RM: 75,
        },
        { level: 'Просунутий (Advanced)', sets: 5, reps: '5', percent1RM: 85 },
      ],
    },
  };
}

export function formDataToFeedback(formData: FormData): FeedbackEntry {
  const rawPhone = normalizeText(readText(formData, 'phone'));
  const parsedRating = parseOptionalNumber(readText(formData, 'rating'));

  return {
    exerciseId: readText(formData, 'exerciseId'),
    email: normalizeText(readText(formData, 'email')),
    phone: rawPhone === '' ? null : rawPhone,
    rating: parsedRating ?? 0,
    trainingDate: readText(formData, 'trainingDate'),
    trainingTime: readText(formData, 'trainingTime'),
    comment: normalizeText(readText(formData, 'comment')),
    consent: formData.has('consent'),
  };
}

export function fillForm(form: HTMLFormElement, item: Exercise): void {
  const scalarValues: Readonly<Record<string, string>> = {
    id: item.id,
    code: item.code,
    title: item.title,
    category: item.category,
    baseReps: String(item.baseReps),
    unit: item.unit,
    updatedAt: item.updatedAt,
    image: item.image,
    imageAlt: item.imageAlt,
    imageCaption: item.imageCaption,
    shortDesc: item.shortDesc,
    description: item.description,
    techniqueNotes: item.techniqueNotes ?? '',
  };

  for (const [fieldName, value] of Object.entries(scalarValues)) {
    const field = form.elements.namedItem(fieldName);
    if (field instanceof Element && isFormField(field)) {
      field.value = value;
    }
  }

  const difficultyRadios = form.elements.namedItem('difficulty');
  if (difficultyRadios instanceof RadioNodeList) {
    difficultyRadios.value = item.difficulty;
  }

  const isAvailableBox = form.elements.namedItem('isAvailable');
  if (isAvailableBox instanceof HTMLInputElement) {
    isAvailableBox.checked = item.isAvailable;
  }

  const isBaseBox = form.elements.namedItem('isBase');
  if (isBaseBox instanceof HTMLInputElement) {
    isBaseBox.checked = item.isBase;
  }
}
