import path from 'path';
import fs from 'fs';

import { scoreGrade } from './grades.ts';
import { num, parseCsv, type Employee } from './pa2026.ts';

/**
 * The 2025 results in the same shape as 2026. Scores are used as recorded, never recalculated:
 * some recorded year scores differ from the average of the semesters.
 */
export function loadEmployees2025(dataDir = path.join(process.cwd(), 'data')): Employee[] {
  const people = parseCsv(fs.readFileSync(path.join(dataDir, 'pa-2025-employees.csv'), 'utf8'));
  return people.map((p, i) => {
    const s1 = num(p['S1 Score']);
    const s2 = num(p['S2 Score']);
    const year = num(p['PA 2025 Calibrated']);
    return {
      id: `2025-${i + 1}`,
      name: p.Name,
      isCore: p.Function === 'Core',
      division: p.Division,
      team: p.Team,
      position: p['Job Position'],
      active: null,
      s1,
      s2,
      year,
      q1: num(p['Q1 KPI']),
      q2: num(p['Q2 KPI']),
      q3: num(p['Q3 KPI']),
      q4: num(p['Q4 KPI']),
      s1Grade: s1 !== null ? scoreGrade(s1) : null,
      s2Grade: s2 !== null ? scoreGrade(s2) : null,
      grade: year !== null ? scoreGrade(year) : 'Partial',
    };
  });
}
