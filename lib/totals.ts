/** The one place that counts grades, for both years. Safe to use in browser code (no file reads). */
import { SCORED_GRADES, scoreGrade, type ScoredGrade } from './grades.ts';
import type { Employee } from './pa2026.ts';

export interface PeriodBucket {
  total: number;
  grades: Record<ScoredGrade, number>;
  /** Shares rounded to one decimal, for showing. Don't calculate with them: use grades and total. */
  pct: Record<ScoredGrade, number>;
}

export function bucket(scores: (number | null)[]): PeriodBucket {
  const grades: Record<ScoredGrade, number> = { S: 0, A: 0, B: 0, C: 0, D: 0 };
  let total = 0;
  for (const s of scores) {
    if (s === null) continue;
    grades[scoreGrade(s)]++;
    total++;
  }
  const pct = Object.fromEntries(
    Object.entries(grades).map(([g, n]) => [g, total ? Math.round((n / total) * 1000) / 10 : 0]),
  ) as Record<ScoredGrade, number>;
  return { total, grades, pct };
}

/** People at B or above, and their share rounded to one decimal, for showing. */
export function bOrAbove({ grades, total }: PeriodBucket): { count: number; pct: number } {
  const count = grades.B + grades.A + grades.S;
  return { count, pct: total ? Math.round((count / total) * 1000) / 10 : 0 };
}

export type Period = 'year' | 's1' | 's2' | 'q1' | 'q2' | 'q3' | 'q4';
export type Group = 'all' | 'core' | 'support';

/** How many people of a group got each grade in a period. */
export function countGrades(employees: Employee[], group: Group, period: Period): PeriodBucket {
  return bucket(groupScores(employees, group, period));
}

/** The average of a group's scores in a period, unrounded; null when nobody was scored. */
export function averageScore(employees: Employee[], group: Group, period: Period): number | null {
  const scores = groupScores(employees, group, period).filter(s => s !== null);
  return scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
}

function groupScores(employees: Employee[], group: Group, period: Period): (number | null)[] {
  const people = group === 'all' ? employees : employees.filter(e => e.isCore === (group === 'core'));
  return people.map(e => e[period]);
}

export interface PeriodData {
  all: { S1: PeriodBucket; S2: PeriodBucket };
  /** Q4 has nobody scored in 2026. */
  core: { Q1: PeriodBucket; Q2: PeriodBucket; Q3: PeriodBucket; Q4: PeriodBucket };
  supporting: { S1: PeriodBucket; S2: PeriodBucket };
}

/** The counts Performance by Period shows. */
export function periodCounts(employees: Employee[]): PeriodData {
  const count = (group: Group, period: Period) => countGrades(employees, group, period);
  return {
    all: { S1: count('all', 's1'), S2: count('all', 's2') },
    core: { Q1: count('core', 'q1'), Q2: count('core', 'q2'), Q3: count('core', 'q3'), Q4: count('core', 'q4') },
    supporting: { S1: count('support', 's1'), S2: count('support', 's2') },
  };
}

export interface GradeGrowth {
  grade: ScoredGrade;
  /** People with this grade; null when nobody at all was scored that year. */
  from: number | null;
  to: number | null;
  /** Share of that year's scored people, in %, unrounded. */
  fromShare: number | null;
  toShare: number | null;
  /** Change in people; null when either year has nobody scored. */
  change: number | null;
  /** Change as % of the first year, unrounded. 'new' from 0 to some; null from 0 to 0 or without both years. */
  changePct: number | 'new' | null;
  /** Change in share, in percentage points, unrounded. */
  points: number | null;
}

/** How each grade moved between two years, highest grade first. Round only when showing. */
export function growth(from: PeriodBucket, to: PeriodBucket): GradeGrowth[] {
  const both = from.total > 0 && to.total > 0;
  return SCORED_GRADES.map(grade => {
    const a = from.grades[grade];
    const b = to.grades[grade];
    const fromShare = from.total > 0 ? (a / from.total) * 100 : null;
    const toShare = to.total > 0 ? (b / to.total) * 100 : null;
    let changePct: number | 'new' | null = null;
    if (both && a > 0) changePct = ((b - a) / a) * 100;
    else if (both && b > 0) changePct = 'new';
    return {
      grade,
      from: from.total > 0 ? a : null,
      to: to.total > 0 ? b : null,
      fromShare,
      toShare,
      change: both ? b - a : null,
      changePct,
      points: fromShare !== null && toShare !== null ? toShare - fromShare : null,
    };
  });
}
