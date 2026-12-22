import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatChange, formatChangePct, formatShare, growthNotes, growthText, isProvisional, type GrowthPeriod, type YearSide } from './growth-text.ts';
import { loadEmployees2025 } from './pa2025.ts';
import { loadEmployees } from './pa2026.ts';
import { averageScore, bucket, countGrades, growth, type Group } from './totals.ts';

const y2025 = loadEmployees2025();
const y2026 = loadEmployees({});
const side = (people: typeof y2025, group: Group, period: GrowthPeriod): YearSide =>
  ({ bucket: countGrades(people, group, period), average: averageScore(people, group, period) });
const rows = (group: Group, period: GrowthPeriod) =>
  Object.fromEntries(growth(countGrades(y2025, group, period), countGrades(y2026, group, period))
    .map(g => [g.grade, [g.from, g.to, formatChange(g.change), formatChangePct(g.changePct), formatShare(g.fromShare), formatShare(g.toShare), formatChange(g.points, 1)]]));

test('S1, all: the counts, shares and sentence the plan gives', () => {
  const r = rows('all', 's1');
  assert.deepEqual(r.B, [88, 229, '+141', '+160.2%', '28.0%', '69.4%', '+41.4']);
  assert.deepEqual(r.D.slice(0, 3), [9, 23, '+14']);
  assert.deepEqual(r.S, [0, 0, '0', '—', '0%', '0%', '0']);
  assert.equal(
    growthText(side(y2025, 'all', 's1'), side(y2026, 'all', 's1'), 'all', 's1', false),
    'Pada S1, **29.6%** dari karyawan yang dinilai pada 2025 mendapat grade B atau lebih tinggi, dibandingkan **72.1%** pada 2026; ' +
      'skor rata\u2011ratanya **2.84** pada 2025 dan **3.10** pada 2026.',
  );
});

test('full year and S2 Support: new, plus, minus and a four-digit %', () => {
  const year = rows('all', 'year');
  assert.deepEqual([year.A, year.B, year.C, year.D].map(g => g.slice(0, 4)), [
    [0, 8, '+8', 'new'], [83, 106, '+23', '+27.7%'], [242, 196, '-46', '-19.0%'], [19, 22, '+3', '+15.8%'],
  ]);
  assert.deepEqual(rows('support', 's2').D.slice(0, 4), [1, 15, '+14', '+1,400%']);
});

test('a change that rounds to 0 has no sign, and a missing one is a dash', () => {
  assert.equal(formatChange(-0.04, 1), '0');
  assert.equal(formatChange(-0.06, 1), '-0.1');
  assert.equal(formatChangePct(0), '0%');
  assert.equal(formatChange(null, 1), '—');
  assert.equal(formatShare(null), '—');
  assert.equal(formatShare(0.04), '<0.1%');
});

test('provisional only where Support’s S2 counts, and only while the ratings are missing', () => {
  const cases = (['all', 'core', 'support'] as const).flatMap(g => (['year', 's1', 's2'] as const).map(p => [g, p] as const));
  const marked = cases.filter(([g, p]) => isProvisional(g, p, true)).map(c => c.join(' '));
  assert.deepEqual(marked, ['all year', 'all s2', 'support year', 'support s2']);
  for (const [g, p] of cases) {
    assert.equal(isProvisional(g, p, false), false);
    assert.doesNotMatch(growthNotes(g, p, false).join(' '), /KPI|provisional/);
  }
});

test('each note shows only where it applies', () => {
  const count = (g: Group, p: GrowthPeriod) => growthNotes(g, p, true).length;
  assert.deepEqual([count('all', 'year'), count('core', 'year'), count('support', 'year')], [4, 3, 3]);
  assert.deepEqual([count('all', 's2'), count('core', 's2'), count('support', 's2')], [3, 2, 2]);
  assert.deepEqual([count('all', 's1'), count('core', 's1'), count('support', 's1')], [1, 1, 1]);
});

test('the table note identifies the comparison even after the controls scroll out of view', () => {
  for (const period of ['year', 's1', 's2'] as const) {
    for (const group of ['all', 'core', 'support'] as const) {
      const when = { year: 'full-year', s1: 'S1', s2: 'S2' }[period];
      const who = { all: 'Core and Support', core: 'Core', support: 'Support' }[group];
      assert.ok(growthNotes(group, period, true).at(-1)?.includes(`${when} grades for ${who}.`));
    }
  }
});

test('a year with nobody scored is said, never written as 0%', () => {
  const none: YearSide = { bucket: bucket([]), average: null };
  const some: YearSide = { bucket: bucket([3, 2]), average: 2.5 };
  assert.equal(
    growthText(some, none, 'core', 's2', false),
    'Pada S2, belum ada karyawan Core yang dinilai pada 2026, jadi kedua tahun belum bisa dibandingkan.',
  );
});
