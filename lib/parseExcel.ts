import * as XLSX from 'xlsx';
import path from 'path';
import fs from 'fs';

export interface Employee {
  username: string;
  name: string;
  division: string;
  department: string;
  position: string;
  reportTo: string;
  srStatus: string;
  lrStatus: string;
  finalScore: number | null;
  kpiScore: number | null;
  competencyScore: number | null;
  feedback: string | null;
  isCore: boolean;
}

export type Grade = 'S' | 'A' | 'B' | 'C' | 'D' | 'Not Eligible' | '-';

export function getGrade(
  score: number | null | undefined,
  kpiScore?: number | null,
  competencyScore?: number | null,
): Grade {
  if (score === null || score === undefined) {
    const hasKpi = kpiScore !== null && kpiScore !== undefined;
    const hasCompetency = competencyScore !== null && competencyScore !== undefined;
    return hasKpi || hasCompetency ? '-' : 'Not Eligible';
  }
  const s = parseFloat(String(score));
  if (isNaN(s)) return 'Not Eligible';
  if (s >= 5) return 'S';
  if (s >= 3.9) return 'A';
  if (s >= 2.9) return 'B';
  if (s >= 1.9) return 'C';
  return 'D';
}

let cache: Employee[] | null = null;

export function parseEmployees(): Employee[] {
  if (cache) return cache;

  const filePath = path.join(process.cwd(), 'data', 'performance-appraisal-team-members-2026-S1.xlsx');
  const buf = fs.readFileSync(filePath);
  const wb = XLSX.read(buf, { type: 'buffer' });

  const coreUsernames = new Set<string>();
  for (const sheetName of ['Q1', 'Q2']) {
    const sheet = wb.Sheets[sheetName];
    if (!sheet) continue;
    const sheetRows = XLSX.utils.sheet_to_json<(string | number | null)[]>(sheet, { header: 1 });
    for (let i = 1; i < sheetRows.length; i++) {
      const username = sheetRows[i][0];
      if (username) coreUsernames.add(String(username));
    }
  }

  const ws = wb.Sheets['S1'];
  const rows = XLSX.utils.sheet_to_json<(string | number | null)[]>(ws, { header: 1 });

  const employees: Record<string, Employee> = {};

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const [username, name, division, department, position, reportTo, , , , , , , summaryType, results] = row as (string | number | null)[];

    if (!username || !name) continue;

    const key = String(username);
    if (summaryType === 'Final Score') {
      employees[key] = {
        username: key,
        name: String(name),
        division: String(division ?? ''),
        department: String(department ?? ''),
        position: String(position ?? ''),
        reportTo: String(reportTo ?? ''),
        srStatus: '',
        lrStatus: '',
        finalScore: results !== null && results !== undefined && results !== '' ? Number(results) : null,
        kpiScore: null,
        competencyScore: null,
        feedback: null,
        isCore: coreUsernames.has(key),
      };
    } else if (employees[key]) {
      if (summaryType === 'KPI Score') {
        employees[key].kpiScore = results !== null && results !== undefined && results !== '' ? Number(results) : null;
      } else if (summaryType === 'Competency Score') {
        employees[key].competencyScore = results !== null && results !== undefined && results !== '' ? Number(results) : null;
      } else if (summaryType === 'Feedback') {
        employees[key].feedback = results ? String(results) : null;
      }
    }
  }

  cache = Object.values(employees);
  return cache;
}
