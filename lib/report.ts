import type { Employee, Grade } from './parseExcel';

export type Person = Pick<Employee, 'username' | 'name' | 'position' | 'department' |
  'division' | 'isCore' | 'finalScore' | 'kpiScore' | 'competencyScore'> & { grade: Grade };

export const ratedGrades = ['S', 'A', 'B', 'C', 'D'] as const;
export const grades: Grade[] = [...ratedGrades, '-', 'Not Eligible'];
export const guide: Record<Grade, { meaning: string; range: string }> = {
  S: { meaning: 'Outstanding', range: '5.0 and up' },
  A: { meaning: 'Above Expectation', range: '4.0–4.99' },
  B: { meaning: 'Meet Expectation', range: '3.0–3.99' },
  C: { meaning: 'Need Improvement', range: '2.0–2.99' },
  D: { meaning: 'Under Performance', range: '1.0–1.99' },
  '-': { meaning: 'Incomplete', range: 'No KPI score' },
  'Not Eligible': { meaning: 'Not Eligible', range: 'No score' },
};

export const gradeLabel = (grade: Grade) => grade === '-' ? 'Incomplete' : grade;
export const swatch = (grade: Grade) => grade.length === 1 && grade !== '-' ? grade.toLowerCase() : 'i';
export const divisionName = (division: string) => division.replace(/ Division$/, '') || '—';
export const functionName = (person: Person) => person.isCore ? 'Core' : 'Supporting';
export const score = (value: number | null) => value?.toFixed(2) ?? 'no score';
export const headcount = (n: number) => n + (n === 1 ? ' person' : ' people');
export const percentage = (n: number, total: number) => total ? (n / total) * 100 : 0;
export const atLeastB = (counts: Record<'S' | 'A' | 'B', number>) => counts.S + counts.A + counts.B;

export type Period = {
  total: number;
  grades: Record<typeof ratedGrades[number], number>;
  pct: Record<typeof ratedGrades[number], number>;
};
export type Periods = { core: { Q1: Period; Q2: Period }; supporting: { S1: Period } };

export function summarize(people: Person[]) {
  const counts: Record<Grade, number> = { S: 0, A: 0, B: 0, C: 0, D: 0, '-': 0, 'Not Eligible': 0 };
  const values: number[] = [];
  let core = 0;
  for (const person of people) {
    counts[person.grade]++;
    if (person.isCore) core++;
    if (person.finalScore !== null) values.push(person.finalScore);
  }
  values.sort((a, b) => a - b);
  const n = values.length;
  const mean = n ? values.reduce((sum, value) => sum + value, 0) / n : 0;
  const median = n ? (values[Math.floor((n - 1) / 2)] + values[Math.floor(n / 2)]) / 2 : null;
  const deviation = n ? Math.sqrt(values.reduce((sum, x) => sum + (x - mean) ** 2, 0) / n) : null;
  return {
    counts, core, total: people.length, average: n ? mean : null, median, deviation,
    passing: atLeastB(counts), rate: percentage(atLeastB(counts), people.length),
  };
}

export type Direction = 'asc' | 'desc';
export type Sort<K extends string> = { key: K; direction: Direction };
export type DivisionKey = 'name' | 'total' | 'average' | 'rate';
export const columns = {
  name: 'Name', position: 'Position', division: 'Division', grade: 'Grade',
  final: 'Final', kpi: 'KPI', competency: 'Competency', department: 'Department', function: 'Function',
};
export type PersonKey = keyof typeof columns;
export const numeric = (key: PersonKey) => ['final', 'kpi', 'competency', 'grade'].includes(key);
export const defaultSort: Sort<PersonKey> = { key: 'final', direction: 'desc' };

export function nextSort<K extends string>(sort: Sort<K>, key: K, initial: Direction): Sort<K> {
  return { key, direction: sort.key === key ? (sort.direction === 'desc' ? 'asc' : 'desc') : initial };
}

const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
type Value = number | string | null;
function compare(a: Value, b: Value, direction: Direction) {
  if (a === null || b === null) return Number(a === null) - Number(b === null);
  const order = typeof a === 'number' && typeof b === 'number' ? a - b : collator.compare(String(a), String(b));
  return direction === 'asc' ? order : -order;
}

export function byDivision(people: Person[], sort: Sort<DivisionKey> = { key: 'total', direction: 'desc' }) {
  const groups = new Map<string, Person[]>();
  for (const person of people) {
    const name = divisionName(person.division);
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name)!.push(person);
  }
  return Array.from(groups, ([name, members]) => ({ name, ...summarize(members) }))
    .sort((a, b) => compare(a[sort.key], b[sort.key], sort.direction) || collator.compare(a.name, b.name));
}

function sortValue(person: Person, key: PersonKey): Value {
  switch (key) {
    case 'grade': return person.grade === '-' || person.grade === 'Not Eligible' ? null : -grades.indexOf(person.grade);
    case 'function': return functionName(person);
    case 'division': return divisionName(person.division);
    case 'final': return person.finalScore;
    case 'kpi': return person.kpiScore;
    case 'competency': return person.competencyScore;
    default: return person[key];
  }
}

export type Filters = { q?: string; division?: string; grade?: string; function?: string };
export function selectPeople(people: Person[], filters: Filters, sort = defaultSort) {
  const search = filters.q?.trim().toLowerCase();
  const selected = filters.grade?.split(',');
  return people.filter(person =>
    (!search || person.name.toLowerCase().includes(search)) &&
    (!filters.division || divisionName(person.division) === filters.division) &&
    (!filters.grade || selected?.includes(person.grade)) &&
    (!filters.function || functionName(person) === filters.function)
  ).sort((a, b) => compare(sortValue(a, sort.key), sortValue(b, sort.key), sort.direction)
    || collator.compare(a.name, b.name));
}
