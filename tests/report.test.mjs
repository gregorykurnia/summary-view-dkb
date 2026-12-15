import test from 'node:test';
import assert from 'node:assert/strict';
import { byDivision, selectPeople, summarize } from '../lib/report.ts';

const row = (name, finalScore, grade, division = 'One Division', isCore = true) =>
  ({ name, finalScore, grade, division, isCore, kpiScore: finalScore, competencyScore: finalScore });
const team = [
  row('Z', 4, 'A'), row('Y', null, '-', 'Two Division'), row('X', 4, 'A'),
  row('W', 2, 'C', 'Three Division', false), row('V', 5, 'S'), row('U', 3, 'B'),
];

test('missing scores sort last both ways, ties are always alphabetical', () => {
  for (const key of ['final', 'kpi', 'competency', 'grade']) {
    for (const direction of ['asc', 'desc']) {
      const sorted = selectPeople(team, {}, { key, direction }).map(p => p.name);
      assert.equal(sorted.at(-1), 'Y');
      assert.ok(sorted.indexOf('X') < sorted.indexOf('Z'));
    }
  }
});

test('search, division, grade and function apply together', () => {
  const filters = { q: ' x ', division: 'One', grade: 'S,A', function: 'Core' };
  assert.deepEqual(selectPeople(team, filters), [team[2]]);
  for (const change of [{ function: 'Supporting' }, { division: 'Two' }, { grade: 'B' }]) {
    assert.deepEqual(selectPeople(team, { ...filters, ...change }), []);
  }
  assert.equal(selectPeople(team, { grade: 'S,A' }).length, 3);
});

test('median excludes missing results, share includes the full population', () => {
  assert.equal(summarize(team).median, 4);
  assert.equal(summarize(team.slice(2)).median, 3.5);
  assert.equal(summarize(team).rate, 4 / 6 * 100);
  assert.equal(summarize(team).average, 3.6);
  assert.equal(summarize(team.slice(2, 4)).deviation, 1);
});

test('empty and unscored groups have no score statistics', () => {
  for (const group of [[], [team[1]]]) {
    const summary = summarize(group);
    assert.equal(summary.average, null);
    assert.equal(summary.median, null);
    assert.equal(summary.deviation, null);
    assert.equal(summary.rate, 0);
  }
  assert.deepEqual(byDivision([]), []);
});

test('division groups recalculate from the selected function and sort missing averages last', () => {
  const core = selectPeople(team, { function: 'Core' });
  assert.equal(byDivision(core).length, 2);
  assert.equal(byDivision(core)[0].name, 'One');
  assert.equal(byDivision(core)[0].rate, 100);
  for (const direction of ['asc', 'desc']) {
    assert.equal(byDivision(core, { key: 'average', direction }).at(-1).name, 'Two');
  }
});
