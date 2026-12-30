export const FAVORITES_KEY = 'fittrack:favorites:v1';
export const THEME_KEY = 'fittrack:theme:v1';
export const RECORDS_KEY = 'fittrack:records:v1';

export type ThemePreference = 'system' | 'light' | 'dark';

export function readItem(storage: Storage, key: string): string | null {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

export function writeItem(
  storage: Storage,
  key: string,
  value: string,
): boolean {
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === 'string')
  );
}

function isRecordObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1;
}

export function parseFavorites(text: string | null): ReadonlySet<string> {
  if (text === null) return new Set();
  try {
    const data: unknown = JSON.parse(text);
    return isStringArray(data) ? new Set(data) : new Set();
  } catch {
    return new Set();
  }
}

export function serializeFavorites(ids: ReadonlySet<string>): string {
  return JSON.stringify([...ids].toSorted());
}

export function toggleFavorite(
  ids: ReadonlySet<string>,
  id: string,
): ReadonlySet<string> {
  const next = new Set(ids);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  return next;
}

export function loadFavorites(storage: Storage): ReadonlySet<string> {
  return parseFavorites(readItem(storage, FAVORITES_KEY));
}

export function saveFavorites(
  storage: Storage,
  ids: ReadonlySet<string>,
): boolean {
  return writeItem(storage, FAVORITES_KEY, serializeFavorites(ids));
}

export function parseTheme(text: string | null): ThemePreference {
  if (text === 'light' || text === 'dark' || text === 'system') {
    return text;
  }
  return 'system';
}

export function loadTheme(storage: Storage): ThemePreference {
  return parseTheme(readItem(storage, THEME_KEY));
}

export function saveTheme(storage: Storage, theme: ThemePreference): boolean {
  return writeItem(storage, THEME_KEY, theme);
}

export function parseRecords(
  text: string | null,
): ReadonlyMap<string, number> {
  if (text === null) return new Map();
  try {
    const data: unknown = JSON.parse(text);
    if (!isRecordObject(data)) return new Map();

    const records = new Map<string, number>();
    for (const [id, value] of Object.entries(data)) {
      if (isPositiveInteger(value)) {
        records.set(id, value);
      }
    }
    return records;
  } catch {
    return new Map();
  }
}

export function serializeRecords(
  records: ReadonlyMap<string, number>,
): string {
  const sortedEntries = [...records.entries()].toSorted(([a], [b]) =>
    a.localeCompare(b),
  );
  return JSON.stringify(Object.fromEntries(sortedEntries));
}

export function setPersonalRecord(
  records: ReadonlyMap<string, number>,
  id: string,
  reps: number,
): ReadonlyMap<string, number> {
  const next = new Map(records);
  if (isPositiveInteger(reps)) {
    next.set(id, reps);
  } else {
    next.delete(id);
  }
  return next;
}

export function loadRecords(storage: Storage): ReadonlyMap<string, number> {
  return parseRecords(readItem(storage, RECORDS_KEY));
}

export function saveRecords(
  storage: Storage,
  records: ReadonlyMap<string, number>,
): boolean {
  return writeItem(storage, RECORDS_KEY, serializeRecords(records));
}