import assert from 'node:assert/strict';
import { readCatalogQuery, writeCatalogQuery } from './catalog-query.js';
import { exercises } from './data.js';
import { NotFoundError } from './errors.js';
import { createHttpService, type FetchFn } from './http-service.js';
import { diffItem, isEmptyPatch } from './item-diff.js';
import { createMockService } from './mock-service.js';
import { readNotice } from './notice.js';
import { paginate } from './paginate.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
import type { Exercise, NewExercise } from './types/exercise.js';

interface RecordedCall {
  url: string;
  method: string;
  headers: Headers;
  body: string | null;
}

function createRecordingFetch(
  status: number,
  responseBody: unknown,
): { fetchFn: FetchFn; calls: RecordedCall[] } {
  const calls: RecordedCall[] = [];
  const fetchFn: FetchFn = async (input, init) => {
    const url = input instanceof URL ? input.toString() : String(input);
    const method = init?.method ?? 'GET';
    const headers = new Headers(init?.headers);
    const body = typeof init?.body === 'string' ? init.body : null;
    calls.push({ url, method, headers, body });

    return new Response(JSON.stringify(responseBody), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  };
  return { fetchFn, calls };
}

const sampleExercise: Exercise = exercises[0] as Exercise;
const { id: _ignored, ...sampleNew }: Exercise = sampleExercise;
const sampleNewExercise: NewExercise = sampleNew;

// 1. paginate
{
  const items = [1, 2, 3, 4, 5, 6, 7];
  assert.deepEqual(paginate(items, 1, 3), { data: [1, 2, 3], page: 1, pages: 3, total: 7 });
  assert.deepEqual(paginate(items, 99, 3), { data: [7], page: 3, pages: 3, total: 7 });
  assert.deepEqual(paginate(items, 0, 3), { data: [1, 2, 3], page: 1, pages: 3, total: 7 });
  assert.deepEqual(paginate([], 1, 6), { data: [], page: 1, pages: 1, total: 0 });
}

// 2. readCatalogQuery / writeCatalogQuery
{
  const q = readCatalogQuery(new URLSearchParams('q=тяга&category=back&difficulty=medium&sort=title-desc&page=2'));
  assert.equal(q.query, 'тяга');
  assert.equal(q.category, 'back');
  assert.equal(q.difficulty, 'medium');
  assert.equal(q.sort, 'title-desc');
  assert.equal(q.page, 2);

  assert.equal(writeCatalogQuery(DEFAULT_QUERY), '');
  assert.equal(
    writeCatalogQuery({ ...DEFAULT_QUERY, category: 'legs', page: 2 }),
    '?category=legs&page=2',
  );
}

// 3. readNotice
{
  assert.deepEqual(readNotice(new URLSearchParams('notice=created')), {
    key: 'created',
    message: 'Позицію додано',
  });
  assert.equal(readNotice(new URLSearchParams('notice=hack')), null);
}

// 4. diffItem / isEmptyPatch
{
  assert.equal(isEmptyPatch(diffItem(sampleExercise, sampleNewExercise)), true);
  const patch = diffItem(sampleExercise, { ...sampleNewExercise, baseReps: 99 });
  assert.deepEqual(patch, { baseReps: 99 });
  assert.equal(isEmptyPatch(patch), false);
}

// 5. HTTP CRUD (POST, PATCH, DELETE)
async function checkHttpCrud(): Promise<void> {
  // POST
  {
    const { fetchFn, calls } = createRecordingFetch(201, { ...sampleNewExercise, id: 'ex-99' });
    const service = createHttpService('http://localhost:3000/', fetchFn);
    const created = await service.createItem(sampleNewExercise);
    assert.equal(created.id, 'ex-99');
    assert.equal(calls[0]?.method, 'POST');
    assert.equal(calls[0]?.headers.get('Content-Type'), 'application/json');
  }

  // PATCH
  {
    const updated = { ...sampleExercise, baseReps: 20 };
    const { fetchFn, calls } = createRecordingFetch(200, updated);
    const service = createHttpService('http://localhost:3000/', fetchFn);
    const res = await service.updateItem(sampleExercise.id, { baseReps: 20 });
    assert.equal(res.baseReps, 20);
    assert.equal(calls[0]?.method, 'PATCH');
    assert.equal(calls[0]?.body, JSON.stringify({ baseReps: 20 }));
  }

  // DELETE
  {
    const { fetchFn, calls } = createRecordingFetch(200, {});
    const service = createHttpService('http://localhost:3000/', fetchFn);
    await service.deleteItem(sampleExercise.id);
    assert.equal(calls[0]?.method, 'DELETE');
  }
}

// 6. MockService CRUD
async function checkMockCrud(): Promise<void> {
  let seq = 100;
  const mock = createMockService(
    { minDelayMs: 0, maxDelayMs: 0, failureRate: 0, random: () => 0.5, generateId: () => `mock-${++seq}` },
    exercises.slice(0, 3),
    [],
  );

  const created = await mock.createItem(sampleNewExercise);
  assert.equal(created.id, 'mock-101');

  const updated = await mock.updateItem(created.id, { baseReps: 42 });
  assert.equal(updated.baseReps, 42);

  const page = await mock.getPage({ ...DEFAULT_QUERY, page: 1 });
  assert.equal(page.total, 4);

  await mock.deleteItem(created.id);
  await assert.rejects(() => mock.getItem(created.id), NotFoundError);
}

await checkHttpCrud();
await checkMockCrud();
console.log('Усі перевірки ЛР №15 успішно пройдено!');
