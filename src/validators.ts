import { normalize } from './collection.js';
import type { NewExercise } from './types/exercise.js';
import type { ValidationContext, Validator } from './types/validation.js';

export function validateMinTrimmedLength(
  minLength: number,
  label = 'Значення',
): Validator {
  return (value: string): string => {
    const trimmed = value.trim();
    return trimmed.length < minLength
      ? `${label} має містити щонайменше ${minLength} символів без урахування пробілів`
      : '';
  };
}

export function validateTitleUnique(
  value: string,
  context: ValidationContext,
): string {
  const needle = normalize(value);
  if (needle === '') {
    return '';
  }
  const duplicate = (context.items ?? []).some(
    (item) => item.id !== context.currentId && normalize(item.title) === needle,
  );
  return duplicate ? 'Вправа з такою назвою вже існує в каталозі' : '';
}

export function validateNotInFuture(
  value: string,
  context: ValidationContext,
): string {
  if (value === '') {
    return '';
  }
  return value > context.today
    ? 'Дата оновлення не може бути в майбутньому'
    : '';
}

export function validateInFuture(
  value: string,
  context: ValidationContext,
): string {
  if (value === '') {
    return '';
  }
  return value <= context.today
    ? 'Оберіть дату тренування у майбутньому (починаючи із завтра)'
    : '';
}

export function validateWorkingHours(value: string): string {
  if (value === '') {
    return '';
  }
  return value < '08:00' || value > '21:00'
    ? 'Запис на тренування можливий лише в робочі години з 08:00 до 21:00'
    : '';
}

export function validateAdvancedDescription(
  value: string,
  context: ValidationContext,
): string {
  const difficulty = context.values?.difficulty ?? '';
  if (difficulty !== 'hard') {
    return '';
  }
  const trimmed = value.trim();
  if (trimmed.length <= 50) {
    return 'Для рівня «Просунутий» обов’язково вкажіть розгорнутий опис техніки понад 50 символів';
  }
  return '';
}

export function validateGroupSelected(
  selectedValues: readonly string[],
  message = 'Оберіть хоча б один варіант',
): string {
  return selectedValues.length === 0 ? message : '';
}

export const EXERCISE_RULES = {
  title: [validateMinTrimmedLength(3, 'Назва вправи'), validateTitleUnique],
  imageAlt: [validateMinTrimmedLength(5, 'Альтернативний текст')],
  shortDesc: [validateMinTrimmedLength(15, 'Короткий опис техніки')],
  description: [validateAdvancedDescription],
  updatedAt: [validateNotInFuture],
} satisfies Partial<Record<keyof NewExercise, readonly Validator[]>>;

export const FEEDBACK_RULES = {
  trainingDate: [validateInFuture],
  trainingTime: [validateWorkingHours],
  comment: [validateMinTrimmedLength(10, 'Текст коментаря')],
} satisfies Record<string, readonly Validator[]>;
