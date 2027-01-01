export const MUSCLE_GROUPS = [
  'chest',
  'back',
  'legs',
  'shoulders',
  'core',
  'cardio',
] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export const DIFFICULTY_LEVELS = ['easy', 'medium', 'hard'] as const;

export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number];

export const EXERCISE_UNITS = ['повт.', 'сек.'] as const;

export type ExerciseUnit = (typeof EXERCISE_UNITS)[number];

export interface ProgramLevel {
  level: string;
  sets: number;
  reps: string;
  percent1RM: number;
}

export interface Exercise {
  readonly id: string;
  code: string;
  title: string;
  category: MuscleGroup;
  categoryLabel: string;
  difficulty: DifficultyLevel;
  difficultyLabel: string;
  baseReps: number;
  unit: ExerciseUnit;
  updatedAt: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  shortDesc: string;
  description: string;
  techniqueNotes: string | null;
  isAvailable: boolean;
  isBase: boolean;
  programLevels: readonly ProgramLevel[];
}

export type NewExercise = Omit<Exercise, 'id'>;
