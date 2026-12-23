'use client';

import { useState } from 'react';
import { GradeKeys, gradeClass } from './GradeBadge';
import Icon from './Icon';
import type { Grade, ScoredGrade } from '@/lib/grades';
import type { Employee } from '@/lib/pa2026';
import type { Year } from '@/lib/years';

type EmployeeWithGrade = Pick<Employee, 'division' | 'team' | 'grade' | 'isCore'>;

const SCORED: ScoredGrade[] = ['S', 'A', 'B', 'C', 'D'];

type Counts = Record<Grade, number>;

interface SubGroup {
  label: string;
  match: (team: string) => boolean;
}

const sameTeam = (name: string) => (team: string) => team?.trim().toLowerCase() === name.toLowerCase();

/** The named teams, then one group with everyone else in the division, so nobody is left out. */
function namedTeams(names: string[], rest: string): SubGroup[] {
  const teams = names.map(label => ({ label, match: sameTeam(label) }));
  return [...teams, { label: rest, match: team => !teams.some(group => group.match(team)) }];
}

/**
 * Sub-filters on a division, by Team (Supporting Function only). "All" is always first.
 * Team names are matched ignoring case: the export has both "Sample Room" and "sample room".
 */
const SUPPORT_SUBGROUPS: Record<string, SubGroup[]> = {
  Commercial: [
    { label: 'Support staff', match: team => !sameTeam('Distribution Centre')(team) },
    { label: 'Distribution Centre', match: sameTeam('Distribution Centre') },
  ],
  'Supply Chain Management': namedTeams(['Quality Management', 'Material Management', 'Sample Room'], 'SCM staff'),
  'Finance, Accounting & Tax': [
    { label: 'Finance staff', match: team => !sameTeam('Inventory Control')(team) },
    { label: 'Inventory Control', match: sameTeam('Inventory Control') },
  ],
};

/** The Supply Chain teams had other names in 2025; the other divisions' teams are the same in both years. */
const SUPPORT_SUBGROUPS_2025: Record<string, SubGroup[]> = {
  ...SUPPORT_SUBGROUPS,
  'Supply Chain Management': namedTeams(['Quality Assurance', 'Procurement'], 'SCM staff'),
};

const emptyCounts = (): Counts => ({ S: 0, A: 0, B: 0, C: 0, D: 0, Partial: 0, Resigned: 0 });

export function countGrades(employees: Pick<Employee, 'grade'>[]): Counts {
  const counts = emptyCounts();
  for (const e of employees) counts[e.grade]++;
  return counts;
}

function buildDivisions(employees: EmployeeWithGrade[]) {
  const divisionMap: Record<string, EmployeeWithGrade[]> = {};
  for (const e of employees) (divisionMap[e.division] ??= []).push(e);
  return Object.entries(divisionMap).sort((a, b) => b[1].length - a[1].length);
}

function DivisionRow({ division, employees, subgroups }: { division: string; employees: EmployeeWithGrade[]; subgroups?: SubGroup[] }) {
  const [selected, setSelected] = useState('All');
  const group = subgroups?.find(g => g.label === selected);
  const shown = group ? employees.filter(e => group.match(e.team)) : employees;
  const counts = countGrades(shown);
  const total = shown.length;
  // The shares, the bar and the passing rate all count graded people only.
  const graded = SCORED.reduce((s, g) => s + counts[g], 0);
  const pct = (n: number) => (graded ? Math.round((n / graded) * 100) : 0);
  const got = SCORED.filter(g => counts[g] > 0);

  return (
    <article className="row">
      <div className="who">
        <h3>{division}</h3>
        <p>{total} {total === 1 ? 'employee' : 'employees'}</p>
        {subgroups && (
          <div className="team">
            <select aria-label={`${division} team filter`} value={selected} onChange={e => setSelected(e.target.value)}>
              <option value="All">All ({employees.length})</option>
              {subgroups.map(g => (
                <option key={g.label} value={g.label}>{g.label} ({employees.filter(e => g.match(e.team)).length})</option>
              ))}
            </select>
            <Icon name="down" />
          </div>
        )}
      </div>
      <div className="shares">
        <ul aria-label={`Grade shares of the ${graded} graded employees`}>
          {SCORED.map(g => (
            <li key={g} className={counts[g] ? undefined : 'none'}>
              <span className={`grade ${gradeClass(g)}`}>{g}{counts[g] > 0 && <> <b>{pct(counts[g])}%</b></>}</span>
              <span className="fraction"><b>{counts[g]}</b> of {graded}</span>
            </li>
          ))}
        </ul>
        {total > graded && (
          <p className="foot">
            Not graded:{' '}
            {counts.Partial > 0 && <span>Partial Data: <strong>{counts.Partial}</strong></span>}{' '}
            {counts.Resigned > 0 && <span>Resigned: <strong>{counts.Resigned}</strong></span>}
          </p>
        )}
      </div>
      <div className="graded">
        <p className="rate">
          <strong>{pct(counts.B + counts.A + counts.S)}%</strong>{' '}
          <span>Passing rate <small>(B & above, of {graded} graded)</small></span>
        </p>
        <div className="strip" aria-hidden="true">
          {got.map(g => <i key={g} className={gradeClass(g)} style={{ '--v': counts[g] } as React.CSSProperties} />)}
        </div>
      </div>
    </article>
  );
}

function DivisionGroup({ title, subtitle, employees, subgroups }: { title: string; subtitle: string; employees: EmployeeWithGrade[]; subgroups?: Record<string, SubGroup[]> }) {
  return (
    <section className="group">
      <header>
        <h2>{title}</h2>
        <p className="subtitle">{subtitle}</p>
      </header>
      <div className="panel">
        {buildDivisions(employees).map(([division, people]) => (
          <DivisionRow key={division} division={division} employees={people} subgroups={subgroups?.[division]} />
        ))}
      </div>
    </section>
  );
}

export default function DivisionTab({ employees, year }: { employees: EmployeeWithGrade[]; year: Year }) {
  const is2025 = year === 2025;

  return (
    <div className="report">
      <div className="guide">
        <GradeKeys />
        <p>
          Grades use the full-year {year} score{is2025 ? ', as recorded' : ' (average of the semesters a person was scored in)'}. Percentages count graded employees only.
        </p>
      </div>

      <DivisionGroup
        title={is2025 ? 'Core Function 2025' : 'Core Function'}
        subtitle={`KPI per quarter (Q1, Q2, Q3${is2025 ? ', Q4' : ''}) plus competency`}
        employees={employees.filter(e => e.isCore)}
      />

      <DivisionGroup
        title={is2025 ? 'Supporting Function 2025' : 'Supporting Function'}
        subtitle="KPI and competency per semester (S1, S2)"
        employees={employees.filter(e => !e.isCore)}
        subgroups={is2025 ? SUPPORT_SUBGROUPS_2025 : SUPPORT_SUBGROUPS}
      />
    </div>
  );
}
