import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countTicks, percentTicks } from './scale.ts';

test('count ticks are round and the largest count fits, with room for a label if asked', () => {
  assert.deepEqual(countTicks(163, true), [0, 45, 90, 135, 180]);
  assert.deepEqual(countTicks(79), [0, 20, 40, 60, 80]);
  assert.deepEqual(countTicks(72), [0, 20, 40, 60, 80]);
  assert.deepEqual(countTicks(0), [0, 1, 2, 3, 4]);
  for (const max of [1, 7, 99, 100, 196, 242, 382, 999, 1000, 4321]) {
    const ticks = countTicks(max, true);
    assert.ok(ticks[4] > max && countTicks(max)[4] >= max, `${max} fits`);
    assert.ok(ticks.every(Number.isInteger));
  }
});

test('percent ticks leave room for a label above the tallest bar', () => {
  assert.deepEqual(percentTicks([54.3, 3.3]), [0, 20, 40, 60]);
  assert.deepEqual(percentTicks([56, 0]), [0, 20, 40, 60, 80]);
  assert.deepEqual(percentTicks([0]), [0, 20]);
  assert.equal(percentTicks([100]).at(-1), 120);
});
