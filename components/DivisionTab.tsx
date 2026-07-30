'use client';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { gradeColor } from './GradeBadge';
import type { Grade } from '@/lib/parseExcel';

interface EmployeeWithGrade {
  division: string;
  grade: Grade;
  isCore: boolean;
}

const ALL_GRADES: Grade[] = ['S', 'A', 'B', 'C', 'D', 'Not Eligible', '-'];

const GRADE_GUIDE: [Grade, string][] = [
  ['S', 'Outstanding (≥5.0)'],
  ['A', 'Above Expectation (3.9–4.99)'],
  ['B', 'Meet Expectation (2.9–3.89)'],
  ['C', 'Need Improvement (1.9–2.89)'],
  ['D', 'Under Performance (1.0–1.89)'],
];

function buildDivisions(employees: EmployeeWithGrade[]) {
  const divisionMap: Record<string, Record<Grade, number>> = {};
  for (const e of employees) {
    if (!divisionMap[e.division]) {
      divisionMap[e.division] = { S: 0, A: 0, B: 0, C: 0, D: 0, 'Not Eligible': 0, '-': 0 };
    }
    divisionMap[e.division][e.grade]++;
  }

  return Object.entries(divisionMap).sort((a, b) => {
    const totalA = Object.values(a[1]).reduce((s, v) => s + v, 0);
    const totalB = Object.values(b[1]).reduce((s, v) => s + v, 0);
    return totalB - totalA;
  });
}

function DivisionGrid({ title, subtitle, employees }: { title: string; subtitle: string; employees: EmployeeWithGrade[] }) {
  const divisions = buildDivisions(employees);

  return (
    <div>
      <div className="mb-3">
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
        <p className="text-xs text-gray-400">{subtitle}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {divisions.map(([division, counts]) => {
        const total = Object.values(counts).reduce((s, v) => s + v, 0);
        const passingRate = Math.round(((counts.B + counts.A + counts.S) / total) * 100);
        const pieData = ALL_GRADES.filter(g => counts[g] > 0).map(g => ({ name: g, value: counts[g] }));

        return (
          <div key={division} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="mb-3">
              <h3 className="text-sm font-semibold text-gray-800 leading-tight">{division}</h3>
              <p className="text-xs text-gray-400 mt-0.5">{total} employees</p>
            </div>

            <ResponsiveContainer width="100%" height={110}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={30} outerRadius={50} dataKey="value" paddingAngle={2}>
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
                    <span className="text-gray-600">Grade {g}</span>
                  </div>
                  <span className="font-medium text-gray-800">{counts[g]} <span className="text-gray-400">({Math.round((counts[g] / total) * 100)}%)</span></span>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-gray-100">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Passing rate (B & above)</span>
                <span className="font-semibold text-blue-600">{passingRate}%</span>
              </div>
              <div className="mt-1.5 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${passingRate}%` }} />
              </div>
            </div>
          </div>
        );
      })}
      </div>
    </div>
  );
}

export default function DivisionTab({ employees }: { employees: EmployeeWithGrade[] }) {
  const coreEmployees = employees.filter(e => e.isCore);
  const supportEmployees = employees.filter(e => !e.isCore);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-wrap gap-3 text-xs">
        {GRADE_GUIDE.map(([g, label]) => (
          <div key={g} className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full inline-block" style={{ background: gradeColor(g) }} />
            <span className="font-semibold text-gray-900">{g}</span>
            <span className="text-gray-900">{label}</span>
          </div>
        ))}
      </div>

      <DivisionGrid
        title="Core Function"
        subtitle="Employees appraised in Q1 and/or Q2"
        employees={coreEmployees}
      />

      <DivisionGrid
        title="Supporting Function"
        subtitle="Employees appraised only in S1"
        employees={supportEmployees}
      />
    </div>
  );
}
