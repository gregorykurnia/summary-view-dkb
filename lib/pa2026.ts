import path from 'path';
import fs from 'fs';

export type Grade = 'S' | 'A' | 'B' | 'C' | 'D' | 'Partial' | 'Resigned';
export type ScoredGrade = 'S' | 'A' | 'B' | 'C' | 'D';

/**
 * Support staff's company KPIs for S2 (Sales, CM Selling). The client asked to leave them
 * empty, counted as 0 as in the export, until the real S2 figures arrive on 18 January 2027
 * (Bu Lida, 19 Dec 2026). Put the real ratings here then, e.g. { Sales: 3.1, 'CM Selling': 3.6 }:
 * every S2 score, year score and grade follows.
 */
export const COMPANY_KPI_S2: Record<string, number> = {};

/**
 * S1 company KPI ratings, the same for every Support employee (team, 19 Dec 2026).
 * The export still has 2.39 / 2 for four E-Commerce staff; their S1 is corrected here.
 */
export const COMPANY_KPI_S1: Record<string, number> = {
  Sales: 3.015,
  'CM Selling': 3.775,
};

/** Semester final score = 80% KPI + 20% competency, never below 1 (as in the source file). */
const S2_KPI_WEIGHT = 0.8;

export interface Employee {
  nik: string;
  name: string;
  isCore: boolean;
  division: string;
  team: string;
  position: string;
  active: boolean;
  endDate: string;
  s1: number | null;
  s2: number | null;
  s2Kpi: number | null;
  s2Competency: number | null;
  year: number | null;
  /** Core only: quarter KPI score (sum of calibrated weighted items). */
  q1: number | null;
  q2: number | null;
  q3: number | null;
  s1Grade: ScoredGrade | null;
  s2Grade: ScoredGrade | null;
  grade: Grade;
}

export function scoreGrade(score: number): ScoredGrade {
  if (score >= 5) return 'S';
  if (score >= 4) return 'A';
  if (score >= 3) return 'B';
  if (score >= 2) return 'C';
  return 'D';
}

/** RFC 4180 CSV: quoted fields may hold commas, quotes and line breaks. */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  const src = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') { field += '"'; i++; }
        else quoted = false;
      } else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(field); field = '';
      rows.push(row); row = [];
    } else field += ch;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  const [header, ...body] = rows;
  return body
    .filter(r => r.some(v => v !== ''))
    .map(r => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
}

const num = (v: string | undefined): number | null => {
  if (v === undefined || v === '' || v === 'Null') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const round4 = (n: number) => Math.round(n * 10000) / 10000;

let cache: Employee[] | null = null;

export function loadEmployees(dataDir = path.join(process.cwd(), 'data')): Employee[] {
  if (cache) return cache;

  const people = parseCsv(fs.readFileSync(path.join(dataDir, 'pa-2026-employees.csv'), 'utf8'));
  const items = parseCsv(fs.readFileSync(path.join(dataDir, 'pa-2026-kpi-items.csv'), 'utf8'));

  // Company KPI points to add back to S2 KPI, and Core quarter KPI sums.
  const companyAdd: Record<string, number> = {};
  const s1CompanyFix: Record<string, number> = {};
  const quarter: Record<string, { sum: number; n: number }> = {};
  for (const r of items) {
    if (r.Semester === 'S2' && r.Note.startsWith('Company KPI left empty')) {
      // While COMPANY_KPI_S2 is empty the items count as 0, as in the export.
      if (Object.keys(COMPANY_KPI_S2).length === 0) continue;
      const rating = COMPANY_KPI_S2[r.Item];
      if (rating === undefined) throw new Error(`No S2 company KPI rating for item "${r.Item}"`);
      companyAdd[r.NIK] = (companyAdd[r.NIK] ?? 0) + (num(r.Weight) ?? 0) * rating;
    }
    if (r.Semester === 'S1' && r.Period === 'S1' && COMPANY_KPI_S1[r.Item] !== undefined) {
      const weight = num(r.Weight) ?? 0;
      const diff = weight * COMPANY_KPI_S1[r.Item] - (num(r['Calibrated Weighted']) ?? 0);
      if (Math.abs(diff) > 0.00005) s1CompanyFix[r.NIK] = (s1CompanyFix[r.NIK] ?? 0) + diff;
    }
    if (r.Period === 'Q1' || r.Period === 'Q2' || r.Period === 'Q3') {
      const w = num(r['Calibrated Weighted']);
      if (w === null) continue;
      const key = `${r.NIK}|${r.Period}`;
      quarter[key] = quarter[key] ?? { sum: 0, n: 0 };
      quarter[key].sum += w;
      quarter[key].n++;
    }
  }
  const q = (nik: string, p: string) => {
    const v = quarter[`${nik}|${p}`];
    return v ? round4(v.sum) : null;
  };

  cache = people.map(p => {
    let s1 = num(p['S1 Calibrated']);
    if (s1 !== null && s1CompanyFix[p.NIK] !== undefined) {
      s1 = round4(Math.max(1, s1 + S2_KPI_WEIGHT * s1CompanyFix[p.NIK]));
    }
    let s2Kpi = num(p['S2 KPI Calibrated']);
    const s2Competency = num(p['S2 Competency Calibrated']);
    let s2 = num(p['S2 Calibrated']);
    if (companyAdd[p.NIK] !== undefined && s2Kpi !== null && s2Competency !== null) {
      s2Kpi = round4(s2Kpi + companyAdd[p.NIK]);
      s2 = round4(Math.max(1, S2_KPI_WEIGHT * s2Kpi + (1 - S2_KPI_WEIGHT) * s2Competency));
    }
    // The year score is the average of the semesters the person has (S1 and S2, or just one).
    // People the file gives no year score (resigned, no Q3 KPI yet) keep none.
    const semesters = [s1, s2].filter((s): s is number => s !== null);
    const hasYear = num(p['PA 2026 Calibrated']) !== null && semesters.length > 0;
    const year = hasYear ? round4(semesters.reduce((a, b) => a + b, 0) / semesters.length) : null;
    const active = p['DEUS Employee Status'] !== 'INACTIVE';
    const isCore = p.Function === 'Core';

    return {
      nik: p.NIK,
      name: p.Name,
      isCore,
      division: p.Division,
      team: p.Team,
      position: p['Job Position'],
      active,
      endDate: p['DEUS End Date'],
      s1,
      s2,
      s2Kpi,
      s2Competency,
      year,
      q1: isCore ? q(p.NIK, 'Q1') : null,
      q2: isCore ? q(p.NIK, 'Q2') : null,
      q3: isCore ? q(p.NIK, 'Q3') : null,
      s1Grade: s1 !== null ? scoreGrade(s1) : null,
      s2Grade: s2 !== null ? scoreGrade(s2) : null,
      grade: year !== null ? scoreGrade(year) : active ? 'Partial' : 'Resigned',
    };
  });
  return cache;
}

export interface PeriodBucket {
  total: number;
  grades: Record<ScoredGrade, number>;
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
