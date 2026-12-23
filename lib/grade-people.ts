import type { Grade } from './grades.ts';
import type { Employee } from './pa2026.ts';

type Person = Pick<Employee, 'name' | 'grade' | 'year' | 'team' | 'division' | 'position'>;

/** Everyone with this grade, highest score first. People with the same score, or with none, go by name. */
export function peopleWithGrade<T extends Person>(employees: T[], grade: Grade): T[] {
  return employees
    .filter(e => e.grade === grade)
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || a.name.localeCompare(b.name));
}

/** Position and team. The team is left out when it repeats the division, the position or the team already chosen. */
export function roleOf({ position, team, division }: Person, chosenTeam = ''): string {
  const key = (s: string) => s.trim().toLowerCase();
  const repeated = [division, position, chosenTeam].some(s => key(s) === key(team));
  return [position, repeated ? '' : team].map(s => s.trim()).filter(Boolean).join(' · ');
}
