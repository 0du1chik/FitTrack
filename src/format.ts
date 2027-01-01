import type { DifficultyLevel, MuscleGroup } from './types/exercise.js';

export interface PluralForms {
  one: string;
  few: string;
  many: string;
  other: string;
}

const numberFormatter = new Intl.NumberFormat('uk-UA');
const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const pluralRules = new Intl.PluralRules('uk-UA');

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return dateFormatter.format(parsed);
}

export function pluralize(count: number, forms: PluralForms): string {
  const rule = pluralRules.select(count);
  switch (rule) {
    case 'one':
    case 'few':
    case 'many':
      return forms[rule];
    default:
      return forms.other;
  }
}

export function buildDetailsUrl(id: string): string {
  const params = new URLSearchParams({ id });
  return `details.html?${params.toString()}`;
}

export function categoryLabel(category: MuscleGroup): string {
  switch (category) {
    case 'chest':
      return 'Грудні';
    case 'back':
      return 'Спина';
    case 'legs':
      return 'Ноги';
    case 'shoulders':
      return 'Плечі';
    case 'core':
      return "М'язи кору";
    case 'cardio':
      return 'Кардіо';
    default: {
      const exhaustiveCheck: never = category;
      throw new Error(`Unhandled category: ${String(exhaustiveCheck)}`);
    }
  }
}

export function difficultyLabel(difficulty: DifficultyLevel): string {
  switch (difficulty) {
    case 'easy':
      return 'Початковий';
    case 'medium':
      return 'Середній';
    case 'hard':
      return 'Просунутий';
    default: {
      const exhaustiveCheck: never = difficulty;
      throw new Error(`Unhandled difficulty: ${String(exhaustiveCheck)}`);
    }
  }
}

export function formatFavoritesCounter(count: number): string {
  const word = pluralize(count, EXERCISE_FORMS);
  return `У вибраному ${formatNumber(count)} ${word}`;
}

export const EXERCISE_FORMS: PluralForms = Object.freeze({
  one: 'вправа',
  few: 'вправи',
  many: 'вправ',
  other: 'вправи',
});

export function formatFoundCounter(count: number): string {
  const word = pluralize(count, EXERCISE_FORMS);
  return `Знайдено ${formatNumber(count)} ${word}`;
}
