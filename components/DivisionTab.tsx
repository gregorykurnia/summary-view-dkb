'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { GradeKeys, gradeClass } from './GradeBadge';
import Icon from './Icon';
import { s2CompanyKpiPending } from '@/lib/company-kpi';
import { peopleWithGrade, roleOf } from '@/lib/grade-people';
import { formatScore, type Grade, type ScoredGrade } from '@/lib/grades';
import type { Employee } from '@/lib/pa2026';
import type { Year } from '@/lib/years';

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

function buildDivisions(employees: Employee[]) {
  const divisionMap: Record<string, Employee[]> = {};
  for (const e of employees) (divisionMap[e.division] ??= []).push(e);
  return Object.entries(divisionMap).sort((a, b) => b[1].length - a[1].length);
}

/** A long list starts with this many. One that is only a little longer is shown whole. */
const FIRST = 10;

/** The people behind one grade, opened under their division's row. */
function GradePeople({ id, grade, division, team, employees, year, onClose }: {
  id: string; grade: Grade; division: string; team?: string; employees: Employee[]; year: Year; onClose: () => void;
}) {
  const [all, setAll] = useState(false);
  const section = useRef<HTMLElement>(null);
  const people = peopleWithGrade(employees, grade);
  const long = people.length > FIRST + 2;
  const shown = long && !all ? people.slice(0, FIRST) : people;
  const scored = grade !== 'Partial' && grade !== 'Resigned';
  const provisional = scored && year === 2026 && s2CompanyKpiPending && people.some(e => !e.isCore);
  const label = grade === 'Partial' ? 'Partial Data' : grade;

  // A list that opens below the screen looks like nothing happened, so bring its row up to the tabs.
  useEffect(() => {
    const list = section.current!;
    if (list.getBoundingClientRect().top < window.innerHeight - 160) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    list.parentElement!.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  }, []);

  function toggleAll() {
    setAll(!all);
    // Folding a long list would leave the reader somewhere further down the page.
    if (all) section.current?.scrollIntoView({ block: 'start' });
  }

  return (
    <section ref={section} id={id} className={`names ${gradeClass(grade)}`} aria-label={`${division}${team ? `, ${team}` : ''}, ${scored ? 'grade ' : ''}${label}`}>
      <header>
        <h4>
          {scored && <span className="sr">Grade </span>}<span className="grade">{label}</span>{' '}
          <span>{people.length} {people.length === 1 ? 'employee' : 'employees'} in {team ?? division}</span>
        </h4>
        <p>
          {scored ? `Full-year ${year} score${people.length > 1 ? ', highest first' : ''}.` : `No full-year ${year} score, so no grade.`}
          {provisional && ' Provisional: the company KPI counts as 0 for S2 until 18\u00a0January, so these grades may change.'}
        </p>
        <button type="button" onClick={onClose}>Close</button>
      </header>
      <ul style={{ '--rows': Math.ceil(shown.length / 2) } as React.CSSProperties}>
        {shown.map(e => (
          <li key={e.id}>
            <span className="name">{e.name}</span>
            <span className="role">{roleOf(e, team)}</span>
            {e.year !== null && <span className="score"><span className="sr">Score </span>{formatScore(e.year)}</span>}
          </li>
        ))}
      </ul>
      {long && <button type="button" className="more" aria-expanded={all} onClick={toggleAll}>{all ? `Show only the first ${FIRST}` : `Show all ${people.length}`}</button>}
    </section>
  );
}

function DivisionRow({ division, employees, subgroups, year }: { division: string; employees: Employee[]; subgroups?: SubGroup[]; year: Year }) {
  const [selected, setSelected] = useState('All');
  const [open, setOpen] = useState<Grade | null>(null);
  const row = useRef<HTMLElement>(null);
  const listId = useId();
  const group = subgroups?.find(g => g.label === selected);
  const shown = group ? employees.filter(e => group.match(e.team)) : employees;
  const counts = countGrades(shown);
  const total = shown.length;
  // The shares, the bar and the passing rate all count graded people only.
  const graded = SCORED.reduce((s, g) => s + counts[g], 0);
  const pct = (n: number) => (graded ? Math.round((n / graded) * 100) : 0);
  const got = SCORED.filter(g => counts[g] > 0);

  function changeTeam(label: string) {
    setSelected(label);
    const team = subgroups?.find(g => g.label === label);
    // The open list follows the team, and closes when nobody in that team has the grade.
    if (team && !employees.some(e => e.grade === open && team.match(e.team))) setOpen(null);
  }

  /** The button that opens a grade's names, or closes them again. */
  const opener = (g: Grade) => ({
    type: 'button' as const,
    'data-grade': g,
    'aria-expanded': open === g,
    'aria-controls': open === g ? listId : undefined,
    onClick: () => setOpen(open === g ? null : g),
  });

  function close() {
    // The Close button goes away with the list, so the keyboard goes back to the grade.
    row.current?.querySelector<HTMLElement>(`[data-grade="${open}"]`)?.focus();
    setOpen(null);
  }

  return (
    <article className="row" ref={row}>
      <div className="who">
        <h3>{division}</h3>
        <p>{total} {total === 1 ? 'employee' : 'employees'}</p>
        {subgroups && (
          <div className="team">
            <select aria-label={`${division} team filter`} value={selected} onChange={e => changeTeam(e.target.value)}>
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
            <li key={g} className={counts[g] ? gradeClass(g) : 'none'}>
              {counts[g] > 0 ? (
                <button {...opener(g)}>
                  <span className="grade">{g} <b>{pct(counts[g])}%</b></span>{' '}
                  <span className="fraction"><span><b>{counts[g]}</b> of {graded}</span><Icon name="down" /></span>
                </button>
              ) : <>
                <span className="grade">{g}</span>
                <span className="fraction"><b>0</b> of {graded}</span>
              </>}
            </li>
          ))}
        </ul>
        {total > graded && (
          <p className="foot">
            Not graded:{' '}
            {counts.Partial > 0 && <button {...opener('Partial')}>Partial Data: <strong>{counts.Partial}</strong><Icon name="down" /></button>}{' '}
            {counts.Resigned > 0 && <button {...opener('Resigned')}>Resigned: <strong>{counts.Resigned}</strong><Icon name="down" /></button>}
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
      {open && (
        <GradePeople
          key={`${selected} ${open}`}
          id={listId}
          grade={open}
          division={division}
          team={group?.label}
          employees={shown}
          year={year}
          onClose={close}
        />
      )}
    </article>
  );
}

function DivisionGroup({ title, subtitle, employees, subgroups, year }: { title: string; subtitle: string; employees: Employee[]; subgroups?: Record<string, SubGroup[]>; year: Year }) {
  return (
    <section className="group">
      <header>
        <h2>{title}</h2>
        <p className="subtitle">{subtitle}</p>
      </header>
      <div className="panel">
        {buildDivisions(employees).map(([division, people]) => (
          <DivisionRow key={division} division={division} employees={people} subgroups={subgroups?.[division]} year={year} />
        ))}
      </div>
    </section>
  );
}

export default function DivisionTab({ employees, year }: { employees: Employee[]; year: Year }) {
  const is2025 = year === 2025;

  return (
    <div className="report">
      <div className="guide">
        <GradeKeys />
        <p>
          <strong>Choose a grade to see who got it.</strong> Grades use the full-year {year} score{is2025 ? ', as recorded' : ' (average of the semesters a person was scored in)'}. Percentages count graded employees only.
        </p>
      </div>

      <DivisionGroup
        title={is2025 ? 'Core Function 2025' : 'Core Function'}
        subtitle={`KPI per quarter (Q1, Q2, Q3${is2025 ? ', Q4' : ''}) plus competency`}
        employees={employees.filter(e => e.isCore)}
        year={year}
      />

      <DivisionGroup
        title={is2025 ? 'Supporting Function 2025' : 'Supporting Function'}
        subtitle="KPI and competency per semester (S1, S2)"
        employees={employees.filter(e => !e.isCore)}
        year={year}
        subgroups={is2025 ? SUPPORT_SUBGROUPS_2025 : SUPPORT_SUBGROUPS}
      />
    </div>
  );
}
