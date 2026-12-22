import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { requestTalent, type TalentResult } from './talent-request.ts';

const first = {
  nik: 'a', name: 'x', division: 'Dept', team: '', semester: 'S1', isCore: true, skill: 'High', will: 'Low',
};
const second = { ...first, semester: 'S2', skill: null, will: null };
const valid = [first, second];

function attempt(get: typeof fetch) {
  return new Promise<TalentResult>(resolve => requestTalent(resolve, get));
}

test('rejects blocked, failed, interrupted and unreadable responses, then accepts a fresh retry', async () => {
  assert.equal(await attempt(async () => { throw new TypeError('offline'); }), 'error');
  assert.equal(await attempt(async () => Response.json(valid, { status: 500 })), 'error');
  for (const body of ['', '<html>', JSON.stringify(valid).slice(0, -1)]) {
    assert.equal(await attempt(async () => new Response(body)), 'error');
  }
  assert.deepEqual(await attempt(async () => Response.json(valid)), valid);
});

test('a bad or repeated row invalidates the entire response, including both counters and the list', async () => {
  for (const body of [null, {}, [], [first], [second], [...valid, null], [...valid, { ...second, nik: ' A ' }]]) {
    assert.equal(await attempt(async () => Response.json(body)), 'error');
  }
  for (const change of [
    { nik: ' ' }, { name: undefined }, { name: ' ' }, { team: 1 }, { division: ' ' }, { division: {} },
    { semester: 'S3' }, { isCore: 'false' }, { skill: 'high' }, { will: '' }, { skill: null }, { will: undefined },
  ]) {
    const rows = [...valid, { ...first, nik: 'b', ...change }];
    assert.equal(await attempt(async () => Response.json(rows)), 'error');
  }
  const long = [...valid, { ...second, nik: 'b', division: 'x'.repeat(500) }];
  assert.deepEqual(await attempt(async () => Response.json(long)), long);
});

test('timeout covers the body and a late result cannot replace the retry', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const results: TalentResult[] = [];
  let finish!: () => void;
  let signal: AbortSignal | null | undefined;
  requestTalent(result => results.push(result), async (_, init) => {
    signal = init?.signal;
    return new Response(new ReadableStream({
      start(stream) {
        stream.enqueue(new TextEncoder().encode(JSON.stringify(valid)));
        finish = () => stream.close();
      },
    }));
  });
  await setImmediate();
  t.mock.timers.tick(30_000);
  assert.ok(signal?.aborted);
  assert.deepEqual(results, ['error']);
  results.push(await attempt(async () => Response.json(valid)));
  finish();
  await setImmediate();
  t.mock.timers.tick(30_000);
  assert.deepEqual(results, ['error', valid]);
});

test('leaving the tab cancels its request, timer and late failure without affecting a new visit', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const results: TalentResult[] = [];
  const close = requestTalent(result => results.push(result), (_, init) => new Promise<Response>((_, reject) => {
    init?.signal?.addEventListener('abort', () => reject(new Error('cancelled')));
  }));
  close();
  results.push(await attempt(async () => Response.json(valid)));
  await setImmediate();
  t.mock.timers.tick(30_000);
  assert.deepEqual(results, [valid]);
});
