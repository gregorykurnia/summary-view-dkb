'use client';

import { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { gradeColor, GradeGuide } from './GradeBadge';
import type { Employee, Grade } from '@/lib/pa2026';
import type { Year } from '@/lib/years';

type EmployeeWithGrade = Pick<Employee, 'division' | 'team' | 'grade' | 'isCore'>;

const ALL_GRADES: Grade[] = ['S', 'A', 'B', 'C', 'D', 'Partial', 'Resigned'];
const SCORED: Grade[] = ['S', 'A', 'B', 'C', 'D'];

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
 * Sub-filters on a division card, by Team (Supporting Function only). "All" is always first.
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

function DivisionCard({ division, employees, subgroups }: { division: string; employees: EmployeeWithGrade[]; subgroups?: SubGroup[] }) {
  const [selected, setSelected] = useState('All');
  const group = subgroups?.find(g => g.label === selected);
  const shown = group ? employees.filter(e => group.match(e.team)) : employees;
  const counts = countGrades(shown);
  const total = shown.length;
  const graded = SCORED.reduce((s, g) => s + counts[g], 0);
  const passingRate = graded ? Math.round(((counts.B + counts.A + counts.S) / graded) * 100) : 0;
  const pieData = ALL_GRADES.filter(g => counts[g] > 0).map(g => ({ name: g, value: counts[g] }));
  const options = subgroups
    ? [{ label: 'All', n: employees.length }, ...subgroups.map(g => ({ label: g.label, n: employees.filter(e => g.match(e.team)).length }))]
    : [];

  return (
    <div className="flex flex-col bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-gray-800 leading-tight">
          {division}
          {group && <span className="block font-normal text-gray-500">{group.label}</span>}
        </h3>
        <p className="text-xs text-gray-500 mt-0.5">{total} {total === 1 ? 'employee' : 'employees'}</p>
      </div>

      {options.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2" role="group" aria-label={`${division} team filter`}>
          {options.map(o => (
            <button
              key={o.label}
              type="button"
              onClick={() => setSelected(o.label)}
              aria-pressed={selected === o.label}
              className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${
                selected === o.label
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:text-gray-800'
              }`}
            >
              {o.label} <span className={selected === o.label ? 'text-blue-100' : 'text-gray-500'}>{o.n}</span>
            </button>
          ))}
        </div>
      )}

      <ResponsiveContainer width="100%" height={110}>
        <PieChart>
          <Pie
            data={pieData}
            cx="50%" cy="50%" innerRadius={30} outerRadius={50}
            dataKey="value"
            paddingAngle={2}
            stroke={pieData.length === 1 ? 'none' : '#fff'}
          >
            {pieData.map(entry => (
              <Cell key={entry.name} fill={gradeColor(entry.name as Grade)} />
            ))}
          </Pie>
          <Tooltip formatter={(v, n) => [`${v} (${Math.round((Number(v) / total) * 100)}%)`, n]} />
        </PieChart>
      </ResponsiveContainer>

      <div className="mt-3 space-y-1">
        {ALL_GRADES.filter(g => counts[g] > 0).map(g => (
          <div key={g} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: gradeColor(g) }} />
              <span className="text-gray-600">{SCORED.includes(g) ? `Grade ${g}` : g === 'Partial' ? 'Partial Data' : g}</span>
            </div>
            <span className="font-medium text-gray-800">{counts[g]} <span className="text-gray-500">({Math.round((counts[g] / total) * 100)}%)</span></span>
          </div>
        ))}
      </div>

      {/* At the bottom of the card, so the rates in a row line up. */}
      <div className="mt-auto pt-4">
        <div className="border-t border-gray-100 pt-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500">Passing rate (B & above, of {graded} graded)</span>
            <span className="font-semibold text-blue-600">{passingRate}%</span>
          </div>
          <div className="mt-1.5 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full" style={{ width: `${passingRate}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function DivisionGrid({ title, subtitle, employees, subgroups }: { title: string; subtitle: string; employees: EmployeeWithGrade[]; subgroups?: Record<string, SubGroup[]> }) {
  const divisions = buildDivisions(employees);

  return (
    <div>
      <div className="mb-3">
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
        <p className="text-xs text-gray-500">{subtitle}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {divisions.map(([division, people]) => (
          <DivisionCard key={division} division={division} employees={people} subgroups={subgroups?.[division]} />
        ))}
      </div>
    </div>
  );
}

export default function DivisionTab({ employees, year }: { employees: EmployeeWithGrade[]; year: Year }) {
  const is2025 = year === 2025;
  const coreEmployees = employees.filter(e => e.isCore);
  const supportEmployees = employees.filter(e => !e.isCore);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <GradeGuide />
        <p className="mt-2 text-xs text-gray-500">Grades use the full-year {year} score{is2025 ? ', as recorded' : ' (average of the semesters a person was scored in)'}.</p>
      </div>

      <DivisionGrid
        title={is2025 ? 'Core Function 2025' : 'Core Function'}
        subtitle={`KPI per quarter (Q1, Q2, Q3${is2025 ? ', Q4' : ''}) plus competency`}
        employees={coreEmployees}
      />

      <DivisionGrid
        title={is2025 ? 'Supporting Function 2025' : 'Supporting Function'}
        subtitle="KPI and competency per semester (S1, S2)"
        employees={supportEmployees}
        subgroups={is2025 ? SUPPORT_SUBGROUPS_2025 : SUPPORT_SUBGROUPS}
      />
    </div>
  );
}
