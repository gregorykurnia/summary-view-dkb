import { NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import path from 'path';
import fs from 'fs';

type Grade = 'S' | 'A' | 'B' | 'C' | 'D' | 'Not Eligible';

function getGrade(score: unknown): Grade {
  if (score === null || score === undefined || score === '') return 'Not Eligible';
  const s = parseFloat(String(score));
  if (isNaN(s) || s === 0) return 'Not Eligible';
  if (s >= 5) return 'S';
  if (s >= 4) return 'A';
  if (s >= 3) return 'B';
  if (s >= 2) return 'C';
  return 'D';
}

function initGrades() {
  return { S: 0, A: 0, B: 0, C: 0, D: 0, 'Not Eligible': 0 };
}

function toPct(grades: Record<string, number>, total: number) {
  const result: Record<string, number> = {};
  for (const [k, v] of Object.entries(grades)) {
    result[k] = total > 0 ? Math.round((v / total) * 1000) / 10 : 0;
  }
  return result;
}

export async function GET() {
  const filePath = path.join(process.cwd(), 'data', 'performance-appraisal-period.xlsx');
  const buf = fs.readFileSync(filePath);
  const wb = XLSX.read(buf, { type: 'buffer' });

  type Row = (string | number | null)[];

  function sheetRows(name: string): Row[] {
    const ws = wb.Sheets[name];
    return (XLSX.utils.sheet_to_json<Row>(ws, { header: 1 }) as Row[]).slice(1);
  }

  // Q1: use KPI Score row
  const q1scores: Record<string, unknown> = {};
  for (const row of sheetRows('Q1')) {
    const username = row[0];
    const summary = row[12];
    const results = row[13];
    if (!username) continue;
    if (summary === 'KPI Score') q1scores[String(username)] = results;
  }

  // Q2: use Final Score row
  const q2scores: Record<string, unknown> = {};
  for (const row of sheetRows('Q2')) {
    const username = row[0];
    const summary = row[12];
    const results = row[13];
    if (!username) continue;
    if (summary === 'Final Score') q2scores[String(username)] = results;
  }

  // S1: use Final Score row
  const s1scores: Record<string, unknown> = {};
  for (const row of sheetRows('S1')) {
    const username = row[0];
    const summary = row[12];
    const results = row[13];
    if (!username) continue;
    if (summary === 'Final Score') s1scores[String(username)] = results;
  }

  const coreUserSet = new Set([...Object.keys(q1scores), ...Object.keys(q2scores)]);
  const coreUsers = Array.from(coreUserSet);
  const supportingUsers = Object.keys(s1scores).filter(u => !coreUserSet.has(u));

  const q1grades = initGrades();
  let q1n = 0;
  for (const u of coreUsers) {
    if (u in q1scores) {
      const grade = getGrade(q1scores[u]);
      if (grade === 'Not Eligible') continue;
      q1n++; q1grades[grade]++;
    }
  }

  const q2grades = initGrades();
  let q2n = 0;
  for (const u of coreUsers) {
    if (u in q2scores) {
      const grade = getGrade(q2scores[u]);
      if (grade === 'Not Eligible') continue;
      q2n++; q2grades[grade]++;
    }
  }

  const s1grades = initGrades();
  let s1n = 0;
  for (const u of supportingUsers) {
    const grade = getGrade(s1scores[u]);
    if (grade === 'Not Eligible') continue;
    s1n++; s1grades[grade]++;
  }

  // Validation warnings (expected counts after excluding Not Eligible)
  const expected = {
    coreTotal: 150, q1n: 137, q2n: 111, s1n: 191,
  };
  const actuals = { coreTotal: coreUsers.length, q1n, q2n, s1n };
  for (const [k, v] of Object.entries(expected)) {
    const actual = actuals[k as keyof typeof actuals];
    if (Math.abs(actual - v) > 2) {
      console.warn(`[pa-period-data] Validation warning: ${k} expected ${v}, got ${actual}`);
    }
  }

  return NextResponse.json({
    core: {
      total: coreUsers.length,
      Q1: { total: q1n, grades: q1grades, pct: toPct(q1grades, q1n) },
      Q2: { total: q2n, grades: q2grades, pct: toPct(q2grades, q2n) },
    },
    supporting: {
      total: s1n,
      S1: { total: s1n, grades: s1grades, pct: toPct(s1grades, s1n) },
    },
  });
}
