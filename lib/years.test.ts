import assert from 'node:assert/strict';
import { test } from 'node:test';

import { loadEmployees2025 } from './pa2025.ts';
import { loadEmployees, type Employee } from './pa2026.ts';
import { fetchYear, YEARS } from './years.ts';

const person = (change: Partial<Record<keyof Employee, unknown>> = {}) => ({
  id: '1', name: 'Test Person', isCore: true, division: 'Division', team: 'Team', position: 'Position', active: true,
  s1: 3.2, s2: 2.4, year: 2.8, q1: 3, q2: -1.5, q3: null, q4: null, s1Grade: 'B', s2Grade: 'C', grade: 'C',
  ...change,
});

const answer = (body: string, status = 200) => (async () => new Response(body, { status })) as typeof fetch;

test('each year is fetched from its own address, 2026 first', async () => {
  const asked: string[] = [];
  const get = (async (url: string) => {
    asked.push(url);
    return new Response(JSON.stringify([person()]));
  }) as unknown as typeof fetch;
  for (const year of YEARS) assert.equal((await fetchYear(year, get)).length, 1);
  assert.deepEqual(asked, ['/api/pa-data', '/api/pa-2025-data']);
});

test('a failed, empty or broken answer is an error, never an empty year', async () => {
  await assert.rejects(fetchYear(2025, answer(JSON.stringify([person()]), 500)), /HTTP 500/);
  await assert.rejects(fetchYear(2025, answer('[]')), /no people/);
  await assert.rejects(fetchYear(2025, answer('{"error":"x"}')), /no people/);
  await assert.rejects(fetchYear(2025, answer('<html>')));
  await assert.rejects(fetchYear(2025, (async () => { throw new TypeError('offline'); }) as typeof fetch), /offline/);
});

/** A good row first, so the check has to reach the second one. */
const list = (...rows: unknown[]) => answer(JSON.stringify([person({ id: 'first' }), ...rows]));

for (const year of YEARS) {
  test(`${year}: a row that isn't a complete person is an error`, async () => {
    for (const row of [null, 'x', 7, [], {}]) await assert.rejects(fetchYear(year, list(row)), /row 2/);
    for (const key of Object.keys(person())) {
      await assert.rejects(fetchYear(year, list(person({ [key]: undefined }))), /row 2/, `missing ${key}`);
    }
    for (const key of ['id', 'name', 'division']) {
      await assert.rejects(fetchYear(year, list(person({ [key]: '  ' }))), new RegExp(`no ${key}`));
    }
    await assert.rejects(fetchYear(year, list(person({ id: 1 }))), /no id/);
    await assert.rejects(fetchYear(year, list(person({ isCore: 'true' }))), /no isCore/);
  });

  test(`${year}: a score that isn't a number is an error`, async () => {
    for (const key of ['s1', 's2', 'year', 'q1', 'q2', 'q3', 'q4']) {
      for (const score of ['3.2', '', true, {}]) {
        await assert.rejects(fetchYear(year, list(person({ [key]: score }))), new RegExp(`${key} is not a score`));
      }
      const tooBig = JSON.stringify([person({ [key]: 'BIG' })]).replace('"BIG"', '1e999');
      await assert.rejects(fetchYear(year, answer(tooBig)), new RegExp(`${key} is not a score`));
    }
  });

  test(`${year}: a grade that contradicts its score is an error`, async () => {
    const wrong = [{ s1Grade: 'A' }, { s1Grade: null }, { s1: null }, { s2Grade: 'X' }, { grade: 'B' }, { grade: 'Partial' }, { year: null }];
    for (const change of wrong) await assert.rejects(fetchYear(year, list(person(change))), /does not match/);
  });

  test(`${year}: a repeated id is an error, also in another case or with spaces`, async () => {
    for (const id of ['first', 'FIRST', ' first ']) {
      await assert.rejects(fetchYear(year, list(person({ id, name: 'Other Person' }))), /row 2: repeated id/);
    }
  });

  test(`${year}: people without scores and different people with the same name are kept`, async () => {
    const unscored = { s1: null, s2: null, year: null, q1: null, q2: null, s1Grade: null, s2Grade: null };
    const people = await fetchYear(year, list(
      person({ id: '2' }),
      person({ id: '3', ...unscored, grade: 'Partial', active: null, position: '', team: '' }),
      person({ id: '4', ...unscored, grade: 'Resigned', active: false, name: 'x'.repeat(5000) }),
    ));
    assert.equal(people.length, 4);
  });
}

test('the real files pass, with every person kept', async () => {
  for (const [year, people] of [[2026, loadEmployees()], [2025, loadEmployees2025()]] as const) {
    assert.equal((await fetchYear(year, answer(JSON.stringify(people)))).length, people.length);
  }
});
