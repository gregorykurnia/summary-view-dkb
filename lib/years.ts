/** The years the dashboard can show, and how each one's results are fetched. Safe to use in browser code. */
import type { Employee } from './pa2026.ts';

export type Year = 2026 | 2025;

/** In the order the switch shows them; the first is the one a visit starts on. */
export const YEARS: readonly Year[] = [2026, 2025];

/** One year's results. Each year has its own, so one never waits for, fails with or shows the other. */
export type YearResult = { status: 'loading' } | { status: 'error' } | { status: 'ready'; employees: Employee[] };

const SOURCE: Record<Year, string> = { 2026: '/api/pa-data', 2025: '/api/pa-2025-data' };

/** Without an answer after this long, the year counts as failed, so Try again appears. */
const TIMEOUT_MS = 30_000;

/** One year's people. Throws on any answer that isn't a list of people, so a failure never reads as zeros. */
export async function fetchYear(year: Year, get: typeof fetch = fetch): Promise<Employee[]> {
  const response = await get(SOURCE[year], { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`${year} results: HTTP ${response.status}`);
  const people: unknown = await response.json();
  if (!Array.isArray(people) || people.length === 0) throw new Error(`${year} results: no people in the answer`);
  return people;
}
