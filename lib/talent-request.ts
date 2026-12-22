import type { TalentRow } from './talent2026.ts';

export type TalentResult = 'loading' | 'error' | TalentRow[];

function validRow(value: unknown): value is TalentRow {
  if (!value || typeof value !== 'object') return false;
  const row = value as Partial<TalentRow>;
  const rated = (level: unknown) => level === 'High' || level === 'Low';
  return [row.nik, row.name, row.division].every(v => typeof v === 'string' && v.trim()) &&
    typeof row.team === 'string' && typeof row.isCore === 'boolean' &&
    (row.semester === 'S1' || row.semester === 'S2') &&
    ((row.skill === null && row.will === null) || (rated(row.skill) && rated(row.will)));
}

async function fetchTalent(signal: AbortSignal, get: typeof fetch): Promise<TalentRow[]> {
  const response = await get('/api/talent-data', { signal, cache: 'no-store' });
  if (!response.ok) throw new Error('Talent request failed');
  const rows: unknown = await response.json();
  if (!Array.isArray(rows) || !rows.every(validRow)) throw new Error('Invalid talent data');

  const seen = { S1: new Set<string>(), S2: new Set<string>() };
  for (const row of rows) {
    const ids = seen[row.semester];
    const id = row.nik.trim().toLowerCase();
    if (ids.has(id)) throw new Error('Repeated employee in semester');
    ids.add(id);
  }
  // Both semesters are selectable. A missing one would read as zero employees.
  if (!seen.S1.size || !seen.S2.size) throw new Error('Missing semester');
  return rows;
}

/** Only this attempt can publish its result, until it times out or the tab closes. */
export function requestTalent(publish: (result: TalentResult) => void, get: typeof fetch = fetch) {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
    publish('error');
  }, 30_000);

  function finish(result: TalentResult) {
    clearTimeout(timer);
    if (!controller.signal.aborted) publish(result);
  }
  fetchTalent(controller.signal, get).then(finish, () => finish('error'));
  return () => {
    clearTimeout(timer);
    controller.abort();
  };
}
