import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { isCompanyKpiPending, type CompanyKpiRatings } from './company-kpi.ts';
import { SCORED_GRADES } from './grades.ts';
import { loadEmployees, type Employee } from './pa2026.ts';
import { loadEmployees2025 } from './pa2025.ts';
import { quarterText } from './ringkasan.ts';
import { bucket, countGrades, growth, periodCounts, type Group, type Period, type PeriodBucket } from './totals.ts';

// Failing checks print counts only: compare numbers here, never whole people.
const NO_RATINGS = {};
const SAMPLE_RATINGS = { Sales: 3.1, 'CM Selling': 3.6 };
const y2025 = loadEmployees2025();
const y2026 = loadEmployees(NO_RATINGS);

const spread = (b: PeriodBucket) => [b.total, ...SCORED_GRADES.map(g => b.grades[g])];

// "Facts to check against" in docs/IMPLEMENTATION_PLAN.md: scored, S, A, B, C, D, average.
const FACTS: [string, Employee[], Period, Group, number[], string][] = [
  ['2025', y2025, 'year', 'all', [344, 0, 0, 83, 242, 19], '2.76'],
  ['2025', y2025, 'year', 'core', [150, 0, 0, 18, 115, 17], '2.61'],
  ['2025', y2025, 'year', 'support', [194, 0, 0, 65, 127, 2], '2.87'],
  ['2025', y2025, 's1', 'all', [314, 0, 5, 88, 212, 9], '2.84'],
  ['2025', y2025, 's1', 'core', [132, 0, 5, 33, 88, 6], '2.81'],
  ['2025', y2025, 's1', 'support', [182, 0, 0, 55, 124, 3], '2.86'],
  ['2025', y2025, 's2', 'all', [335, 0, 0, 87, 220, 28], '2.72'],
  ['2025', y2025, 's2', 'core', [144, 0, 0, 25, 92, 27], '2.51'],
  ['2025', y2025, 's2', 'support', [191, 0, 0, 62, 128, 1], '2.89'],
  ['2025', y2025, 'q1', 'core', [131, 0, 30, 70, 21, 10], '3.40'],
  ['2025', y2025, 'q2', 'core', [130, 0, 4, 6, 45, 75], '1.97'],
  ['2025', y2025, 'q3', 'core', [142, 0, 0, 8, 64, 70], '1.98'],
  ['2025', y2025, 'q4', 'core', [144, 0, 6, 41, 78, 19], '2.66'],
  ['2026', y2026, 'year', 'all', [332, 0, 8, 106, 196, 22], '2.84'],
  ['2026', y2026, 's1', 'all', [330, 0, 9, 229, 69, 23], '3.10'],
  ['2026', y2026, 's2', 'all', [331, 0, 10, 79, 203, 39], '2.61'],
];

for (const [year, people, period, group, expected, average] of FACTS) {
  test(`facts: ${year} ${period}, ${group}`, () => {
    assert.deepEqual(spread(countGrades(people, group, period)), expected);
    const scores = people
      .filter(e => group === 'all' || e.isCore === (group === 'core'))
      .map(e => e[period])
      .filter(s => s !== null);
    assert.equal((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2), average);
  });
}

test('facts: headcount, and the 2025 people without a year score', () => {
  const heads = (list: Employee[]) => [list.length, list.filter(e => e.isCore).length, list.filter(e => !e.isCore).length];
  assert.deepEqual(heads(y2025), [352, 157, 195]);
  assert.deepEqual(heads(y2026), [382, 168, 214]);
  assert.equal(y2025.filter(e => e.grade === 'Partial').length, 8);
  assert.equal(y2025.filter(e => e.grade === 'Resigned').length, 0);
});

test('facts: 2025 year grades per division', () => {
  // People, B, C, D, no score
  const expected: Record<string, number[]> = {
    'Core|Brand Management': [39, 2, 35, 1, 1],
    'Core|Commercial': [48, 10, 38, 0, 0],
    'Core|E-Commerce': [18, 3, 7, 8, 0],
    'Core|Product Development': [16, 0, 10, 3, 3],
    'Core|Supply Chain Management': [36, 3, 25, 5, 3],
    'Support|Business Development & Project Management': [7, 3, 3, 1, 0],
    'Support|Commercial': [29, 8, 20, 1, 0],
    'Support|Creative & Marketing': [34, 19, 15, 0, 0],
    'Support|Finance, Accounting & Tax': [58, 13, 45, 0, 0],
    'Support|Information Technology': [26, 12, 14, 0, 0],
    'Support|People & Organization Division': [20, 5, 14, 0, 1],
    'Support|Supply Chain Management': [20, 4, 16, 0, 0],
  };
  const found: Record<string, number[]> = {};
  let operatingManagement = 0;
  for (const e of y2025) {
    if (e.division === 'Operating Management') { operatingManagement++; continue; }
    const row = (found[`${e.isCore ? 'Core' : 'Support'}|${e.division}`] ??= [0, 0, 0, 0, 0]);
    row[0]++;
    row[['B', 'C', 'D', 'Partial'].indexOf(e.grade) + 1]++;
  }
  assert.deepEqual(found, expected);
  assert.equal(operatingManagement, 1);
});

test('both years have the same fields, and every person their own id', () => {
  assert.deepEqual(Object.keys(y2025[0]).sort(), Object.keys(y2026[0]).sort());
  for (const list of [y2025, y2026]) assert.equal(new Set(list.map(e => e.id)).size, list.length);
  assert.equal(y2025.filter(e => e.active !== null).length, 0);
  assert.equal(y2026.filter(e => e.active === null).length, 0);
  assert.equal(y2026.filter(e => e.q4 !== null).length, 0);
});

test('the 2025 file has exactly the columns the site may hold', () => {
  const header = fs.readFileSync('data/pa-2025-employees.csv', 'utf8').split(/\r?\n/)[0];
  assert.equal(
    header,
    'Function,Name,Job Position,Team,Division,Q1 KPI,Q2 KPI,Q3 KPI,Q4 KPI,S1 Score,S2 Score,PA 2025 Calibrated',
  );
});

test('periodCounts puts each group and period in its own place', () => {
  const p = periodCounts(y2025);
  assert.deepEqual(
    [p.all.S1, p.all.S2, p.core.Q1, p.core.Q2, p.core.Q3, p.core.Q4, p.supporting.S1, p.supporting.S2].map(b => b.total),
    [314, 335, 131, 130, 142, 144, 182, 191],
  );
  assert.equal(periodCounts(y2026).core.Q4.total, 0);
});

test('bucket: nobody scored', () => {
  assert.deepEqual(spread(bucket([null, null])), [0, 0, 0, 0, 0, 0]);
  assert.equal(bucket([]).pct.C, 0);
});

const grade = (rows: ReturnType<typeof growth>, g: string) => {
  const row = rows.find(r => r.grade === g);
  assert.ok(row);
  return row;
};

test('growth: a normal grade, 0 to some and 0 to 0', () => {
  const rows = growth(countGrades(y2025, 'all', 'year'), countGrades(y2026, 'all', 'year'));
  assert.deepEqual(rows.map(r => r.grade), ['S', 'A', 'B', 'C', 'D']);

  const b = grade(rows, 'B');
  assert.deepEqual([b.from, b.to, b.change], [83, 106, 23]);
  assert.equal(b.changePct, (23 / 83) * 100);
  assert.equal(b.fromShare, (83 / 344) * 100);
  assert.equal(b.toShare, (106 / 332) * 100);

  const a = grade(rows, 'A');
  assert.deepEqual([a.from, a.to, a.change, a.changePct, a.fromShare], [0, 8, 8, 'new', 0]);

  const s = grade(rows, 'S');
  assert.deepEqual([s.from, s.to, s.change, s.changePct, s.points], [0, 0, 0, null, 0]);
});

test('growth: some to 0 is -100%', () => {
  const a = grade(growth(bucket([4.2, 4.5, 3]), bucket([3, 3])), 'A');
  assert.deepEqual([a.from, a.to, a.change, a.changePct], [2, 0, -2, -100]);
});

test('growth: points come from unrounded shares', () => {
  const s2 = [countGrades(y2025, 'all', 's2'), countGrades(y2026, 'all', 's2')];
  assert.equal(grade(growth(s2[0], s2[1]), 'C').points?.toFixed(1), '-4.3');
  assert.equal((s2[1].pct.C - s2[0].pct.C).toFixed(1), '-4.4');
});

test('growth: a year with nobody scored is unavailable, never 0', () => {
  const some = bucket([3, 2]);
  const none = bucket([null]);
  for (const row of growth(none, some)) {
    assert.deepEqual([row.from, row.fromShare, row.change, row.changePct, row.points], [null, null, null, null, null]);
  }
  const b = grade(growth(none, some), 'B');
  assert.deepEqual([b.to, b.toShare], [1, 50]);
  for (const row of growth(some, none)) {
    assert.deepEqual([row.to, row.toShare, row.change, row.changePct, row.points], [null, null, null, null, null]);
  }
});

test('company KPI ratings: pending while empty, and only a full valid pair counts', () => {
  assert.equal(isCompanyKpiPending(NO_RATINGS), true);
  assert.equal(isCompanyKpiPending(SAMPLE_RATINGS), false);
  assert.equal(isCompanyKpiPending({ Sales: 1, 'CM Selling': 5 }), false);
  const wrongRatings: CompanyKpiRatings[] = [
    { Sales: 3.1 },
    { 'CM Selling': 3.6 },
    { Sales: 3.1, 'CM selling': 3.6 },
    { ...SAMPLE_RATINGS, Other: 3 },
    { Sales: 0, 'CM Selling': 3.6 },
    { Sales: 3.1, 'CM Selling': 36 },
    { Sales: NaN, 'CM Selling': 3.6 },
  ];
  for (const wrong of wrongRatings) {
    assert.throws(() => isCompanyKpiPending(wrong), /must be empty or hold exactly "Sales" and "CM Selling"/);
  }
  assert.throws(() => loadEmployees({ Sales: 3.1 }), /must be empty or hold exactly/);
});

const madeUpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pa-made-up-'));
after(() => fs.rmSync(madeUpDir, { recursive: true }));

test('company KPI ratings: the year score of one made-up Support person, worked out by hand', () => {
  fs.writeFileSync(
    path.join(madeUpDir, 'pa-2026-employees.csv'),
    'Function,NIK,Name,Job Position,Team,Division,S1 Calibrated,S2 KPI Calibrated,S2 Competency Calibrated,S2 Calibrated,' +
      'PA 2026 Calibrated,DEUS Employee Status,DEUS End Date\n' +
      'Support,1,Made Up,Staff,Team,Commercial,3,2,3,2.2,2.6,ACTIVE,\n',
  );
  const note = 'Company KPI left empty for S2 (counts as 0)';
  fs.writeFileSync(
    path.join(madeUpDir, 'pa-2026-kpi-items.csv'),
    'NIK,Semester,Period,Item,Weight,Calibrated Weighted,Note\n' +
      `1,S2,S2,Sales,0.1,,${note}\n1,S2,S2,CM Selling,0.2,,${note}\n`,
  );
  const [before] = loadEmployees(NO_RATINGS, madeUpDir);
  assert.deepEqual([before.s1, before.s2, before.year, before.grade], [3, 2.2, 2.6, 'C']);
  // KPI: 2 + 0.1 x 3.1 + 0.2 x 3.6 = 3.03. S2: 80% x 3.03 + 20% x 3 = 3.024. Year: (3 + 3.024) / 2 = 3.012.
  const [rated] = loadEmployees(SAMPLE_RATINGS, madeUpDir);
  assert.deepEqual([rated.s1, rated.s2, rated.year, rated.grade], [3, 3.024, 3.012, 'B']);
});

test('company KPI ratings: Core and every S1 stay the same, Support S2 moves', () => {
  const rated = loadEmployees(SAMPLE_RATINGS);
  assert.equal(rated.length, y2026.length);
  const changed = (pick: (e: Employee) => unknown, who: (e: Employee) => boolean) =>
    y2026.filter((e, i) => who(e) && pick(e) !== pick(rated[i])).length;
  assert.equal(changed(e => JSON.stringify(e), e => e.isCore), 0);
  assert.equal(changed(e => e.s1, () => true), 0);
  assert.ok(changed(e => e.s2, e => !e.isCore) > 150);
});

test('the Core quarter text covers the quarters that have scores', () => {
  assert.equal(
    quarterText(periodCounts(y2025).core),
    'Karyawan Core: proporsi grade B atau lebih tinggi pada KPI kuartal tercatat **76.3% di Q1** (100 dari 131), ' +
      '**7.7% di Q2** (10 dari 130), **5.6% di Q3** (8 dari 142) dan **32.6% di Q4** (47 dari 144). ' +
      'Grade D tercatat 7.6%, 57.7%, 49.3% dan 13.2% pada keempat kuartal tersebut.',
  );
  const text2026 = quarterText(periodCounts(y2026).core);
  assert.match(text2026, /di Q2\*\* \(\d+ dari \d+\) dan \*\*[\d.]+% di Q3\*\*/);
  assert.match(text2026, /pada ketiga kuartal tersebut\.$/);
  assert.doesNotMatch(text2026, /Q4/);
});

test('the Core quarter text reads well with one quarter or none', () => {
  const none = bucket([]);
  const core = { Q1: bucket([3, 1]), Q2: none, Q3: none, Q4: none };
  assert.equal(
    quarterText(core),
    'Karyawan Core: proporsi grade B atau lebih tinggi pada KPI kuartal tercatat **50% di Q1** (1 dari 2). ' +
      'Grade D tercatat 50% pada kuartal tersebut.',
  );
  assert.equal(quarterText({ ...core, Q1: none }), 'Karyawan Core: belum ada KPI kuartal yang dinilai.');
});
