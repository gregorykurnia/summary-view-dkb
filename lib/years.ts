/** The years the dashboard can show, and how each one's results are fetched. Safe to use in browser code. */
import { scoreGrade } from './grades.ts';
import type { Employee } from './pa2026.ts';

export type Year = 2026 | 2025;

/** In the order the switch shows them; the first is the one a visit starts on. */
export const YEARS: readonly Year[] = [2026, 2025];

/** One year's results. Each year has its own, so one never waits for, fails with or shows the other. */
export type YearResult = { status: 'loading' } | { status: 'error' } | { status: 'ready'; employees: Employee[] };

const SOURCE: Record<Year, string> = { 2026: '/api/pa-data', 2025: '/api/pa-2025-data' };

/** Without an answer after this long, the year counts as failed, so Try again appears. */
const TIMEOUT_MS = 30_000;

const SCORES = ['s1', 's2', 'year', 'q1', 'q2', 'q3', 'q4'] as const;

/**
 * What is wrong with one row, or null when the screens can use it. Never names the person.
 * Null scores are fine, and so are quarter scores below zero and a blank team or job position.
 */
function rowProblem(row: unknown): string | null {
  if (typeof row !== 'object' || row === null) return 'not a person';
  const e = row as Record<keyof Employee, unknown>;
  for (const key of ['id', 'name', 'division'] as const) {
    if (typeof e[key] !== 'string' || !e[key].trim()) return `no ${key}`;
  }
  for (const key of ['team', 'position'] as const) if (typeof e[key] !== 'string') return `no ${key}`;
  if (typeof e.isCore !== 'boolean') return 'no isCore';
  if (typeof e.active !== 'boolean' && e.active !== null) return 'no active';
  for (const key of SCORES) if (e[key] !== null && !Number.isFinite(e[key])) return `${key} is not a score`;
  // The lists show these grades while the totals count the scores, so the two must agree.
  const gradeOf = (score: unknown) => (score === null ? null : scoreGrade(score as number));
  if (e.s1Grade !== gradeOf(e.s1)) return 's1Grade does not match s1';
  if (e.s2Grade !== gradeOf(e.s2)) return 's2Grade does not match s2';
  const gradeFits = e.year === null ? e.grade === 'Partial' || e.grade === 'Resigned' : e.grade === gradeOf(e.year);
  return gradeFits ? null : 'grade does not match year';
}

/**
 * One year's people. Throws on any answer that isn't a list of complete, different people, so a failure never reads
 * as zeros and a broken or repeated row never crashes a screen or changes a total. People may share a name, not an id.
 */
export async function fetchYear(year: Year, get: typeof fetch = fetch): Promise<Employee[]> {
  const response = await get(SOURCE[year], { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`${year} results: HTTP ${response.status}`);
  const people: unknown = await response.json();
  if (!Array.isArray(people) || people.length === 0) throw new Error(`${year} results: no people in the answer`);
  const ids = new Set<string>();
  people.forEach((row: unknown, i) => {
    const problem = rowProblem(row);
    if (problem) throw new Error(`${year} results: row ${i + 1}: ${problem}`);
    const id = (row as Employee).id.trim().toLowerCase();
    if (ids.has(id)) throw new Error(`${year} results: row ${i + 1}: repeated id`);
    ids.add(id);
  });
  return people as Employee[];
}
