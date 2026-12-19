import path from 'path';
import fs from 'fs';
import { parseCsv } from './pa2026';

export type Level = 'High' | 'Low';
export type Semester = 'S1' | 'S2';

/** One employee in one semester, from the client's talent mapping (scripts/prepare-talent.py). */
export interface TalentRow {
  nik: string;
  name: string;
  semester: Semester;
  isCore: boolean;
  division: string;
  team: string;
  /** Null when the person was not rated that semester. */
  skill: Level | null;
  will: Level | null;
}

let cache: TalentRow[] | null = null;

export function loadTalent(dataDir = path.join(process.cwd(), 'data')): TalentRow[] {
  if (cache) return cache;
  const level = (v: string): Level | null => (v === 'High' || v === 'Low' ? v : null);
  cache = parseCsv(fs.readFileSync(path.join(dataDir, 'talent-mapping-2026.csv'), 'utf8')).map(r => ({
    nik: r.NIK,
    name: r.Name,
    semester: r.Semester as Semester,
    isCore: r.Function === 'Core',
    division: r.Division,
    team: r.Team,
    skill: level(r.Skill),
    will: level(r.Will),
  }));
  return cache;
}
