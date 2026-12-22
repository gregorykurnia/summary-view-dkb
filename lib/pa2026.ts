import path from 'path';
import fs from 'fs';

import { COMPANY_KPI_S2, isCompanyKpiPending } from './company-kpi.ts';
import { scoreGrade, type Grade, type ScoredGrade } from './grades.ts';

export type { Grade, ScoredGrade } from './grades.ts';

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

/** One person's results in one year, 2025 or 2026: only what the screens use. */
export interface Employee {
  /** Unique within its year: the NIK in 2026, made from the row number in 2025. */
  id: string;
  name: string;
  isCore: boolean;
  division: string;
  team: string;
  position: string;
  /** Null for 2025: its file has today's status, not that year's. */
  active: boolean | null;
  s1: number | null;
  s2: number | null;
  year: number | null;
  /** Core only: quarter KPI score (in 2026 the sum of calibrated weighted items). 2026 has no Q4. */
  q1: number | null;
  q2: number | null;
  q3: number | null;
  q4: number | null;
  s1Grade: ScoredGrade | null;
  s2Grade: ScoredGrade | null;
  grade: Grade;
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

export const num = (v: string | undefined): number | null => {
  if (v === undefined || v === '' || v === 'Null') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const round4 = (n: number) => Math.round(n * 10000) / 10000;

/** The 2026 results. Tests give their own company KPI ratings, so they don't depend on the real ones. */
export function loadEmployees(
  companyKpiS2 = COMPANY_KPI_S2,
  dataDir = path.join(process.cwd(), 'data'),
): Employee[] {
  const companyKpiPending = isCompanyKpiPending(companyKpiS2);

  const people = parseCsv(fs.readFileSync(path.join(dataDir, 'pa-2026-employees.csv'), 'utf8'));
  const items = parseCsv(fs.readFileSync(path.join(dataDir, 'pa-2026-kpi-items.csv'), 'utf8'));

  // Company KPI points to add back to S2 KPI, and Core quarter KPI sums.
  const companyAdd: Record<string, number> = {};
  const s1CompanyFix: Record<string, number> = {};
  const quarter: Record<string, { sum: number; n: number }> = {};
  for (const r of items) {
    if (r.Semester === 'S2' && r.Note.startsWith('Company KPI left empty')) {
      // While the ratings are pending the items count as 0, as in the export.
      if (companyKpiPending) continue;
      const rating = companyKpiS2[r.Item];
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

  return people.map(p => {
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
      id: p.NIK,
      name: p.Name,
      isCore,
      division: p.Division,
      team: p.Team,
      position: p['Job Position'],
      active,
      s1,
      s2,
      year,
      q1: isCore ? q(p.NIK, 'Q1') : null,
      q2: isCore ? q(p.NIK, 'Q2') : null,
      q3: isCore ? q(p.NIK, 'Q3') : null,
      q4: null,
      s1Grade: s1 !== null ? scoreGrade(s1) : null,
      s2Grade: s2 !== null ? scoreGrade(s2) : null,
      grade: year !== null ? scoreGrade(year) : active ? 'Partial' : 'Resigned',
    };
  });
}
