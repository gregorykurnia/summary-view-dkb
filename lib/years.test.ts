import assert from 'node:assert/strict';
import { test } from 'node:test';

import { fetchYear, YEARS } from './years.ts';

const answer = (body: string, status = 200) => (async () => new Response(body, { status })) as typeof fetch;

test('each year is fetched from its own address, 2026 first', async () => {
  const asked: string[] = [];
  const get = (async (url: string) => {
    asked.push(url);
    return new Response('[{"id":"1"}]');
  }) as unknown as typeof fetch;
  for (const year of YEARS) assert.equal((await fetchYear(year, get)).length, 1);
  assert.deepEqual(asked, ['/api/pa-data', '/api/pa-2025-data']);
});

test('a failed, empty or broken answer is an error, never an empty year', async () => {
  await assert.rejects(fetchYear(2025, answer('[{"id":"1"}]', 500)), /HTTP 500/);
  await assert.rejects(fetchYear(2025, answer('[]')), /no people/);
  await assert.rejects(fetchYear(2025, answer('{"error":"x"}')), /no people/);
  await assert.rejects(fetchYear(2025, answer('<html>')));
  await assert.rejects(fetchYear(2025, (async () => { throw new TypeError('offline'); }) as typeof fetch), /offline/);
});
