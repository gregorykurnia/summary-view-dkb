/** The wording and number forms of Growth by Grade. Safe to use in browser code (no file reads). */
import { formatScore } from './grades.ts';
import { bOrAbove, type Group, type PeriodBucket } from './totals.ts';

export type GrowthPeriod = 'year' | 's1' | 's2';

/** A share of people: 28.0%, and a plain 0% for nobody. A share too small to show isn't written as nobody. */
export function formatShare(share: number | null): string {
  if (share === null) return '—';
  if (share === 0) return '0%';
  return share < 0.05 ? '<0.1%' : `${share.toFixed(1)}%`;
}

/** A change with its sign: +41.4, -19.0, +1,400. No sign once it rounds to 0. */
export function formatChange(value: number | null, decimals = 0): string {
  if (value === null) return '—';
  const places = Math.abs(value) >= 1000 ? 0 : decimals;
  const rounded = Number(value.toFixed(places));
  if (rounded === 0) return '0';
  const digits = Math.abs(rounded).toLocaleString('en-US', { minimumFractionDigits: places, maximumFractionDigits: places });
  return `${rounded > 0 ? '+' : '-'}${digits}`;
}

/** The change in people as a %, the way `growth()` gives it: a number, "new", or nothing to compare. */
export function formatChangePct(change: number | 'new' | null): string {
  if (change === 'new') return 'new';
  return change === null ? '—' : `${formatChange(change, 1)}%`;
}

/** Support's S2 company KPIs are still missing, and this selection counts them. */
export function isProvisional(group: Group, period: GrowthPeriod, kpiPending: boolean): boolean {
  return kpiPending && group !== 'core' && period !== 's1';
}

export interface YearSide {
  bucket: PeriodBucket;
  average: number | null;
}

const PERIOD_ID: Record<GrowthPeriod, string> = { year: 'Untuk satu tahun penuh', s1: 'Pada S1', s2: 'Pada S2' };
const GROUP_ID: Record<Group, string> = { all: '', core: ' Core', support: ' Supporting' };

/**
 * One sentence on how the grades were spread in 2025 and 2026. Text between ** is bold.
 * It compares two spreads and never says people improved: each year counts different people.
 */
export function growthText(from: YearSide, to: YearSide, group: Group, period: GrowthPeriod, provisional: boolean): string {
  if (from.average === null || to.average === null) {
    const empty = [from.average === null && '2025', to.average === null && '2026'].filter(Boolean).join(' dan ');
    return `${PERIOD_ID[period]}, belum ada karyawan${GROUP_ID[group]} yang dinilai pada ${empty}, jadi kedua tahun belum bisa dibandingkan.`;
  }
  const share = (side: YearSide) => `**${bOrAbove(side.bucket).pct.toFixed(1)}%**`;
  return (
    `${PERIOD_ID[period]}, ${share(from)} dari karyawan${GROUP_ID[group]} yang dinilai pada 2025 mendapat grade B atau lebih tinggi, ` +
    `dibandingkan ${share(to)} pada 2026${provisional ? ' (angka sementara)' : ''}; ` +
    // A hyphen that never ends a line, so the word stays whole.
    `skor rata\u2011ratanya **${formatScore(from.average)}** pada 2025 dan **${formatScore(to.average)}** pada 2026.`
  );
}

/** What makes the two years differ besides the scores themselves, only where it applies. */
export function growthNotes(group: Group, period: GrowthPeriod, kpiPending: boolean): string[] {
  const notes: string[] = [];
  if (isProvisional(group, period, kpiPending)) {
    notes.push(
      `2026 is provisional: Support’s S2 company KPIs count as 0 until the ratings arrive on 18 January 2027, so Support’s ${period === 'year' ? 'S2 and full-year' : 'S2'} scores are too low.`,
    );
  }
  if (period === 'year') notes.push('2025 includes people who have since left. In 2026, people who resigned have no full-year score.');
  if (period !== 's1' && group !== 'support') notes.push('Core’s S2 uses Q3 and Q4 results in 2025, but only Q3 in 2026.');
  const when = period === 'year' ? 'full-year' : period.toUpperCase();
  const who = { all: 'Core and Support', core: 'Core', support: 'Support' }[group];
  notes.push(`This table shows ${when} grades for ${who}. The people scored can differ by year, so a shift in grades doesn’t measure individual progress.`);
  return notes;
}
