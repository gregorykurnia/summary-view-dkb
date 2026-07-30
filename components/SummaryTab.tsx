'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList,
} from 'recharts';
import StatCard from './StatCard';
import GradeBadge, { gradeColor } from './GradeBadge';
import type { Grade } from '@/lib/parseExcel';

interface EmployeeWithGrade {
  division: string;
  grade: Grade;
  finalScore: number | null;
}

const GRADES: Grade[] = ['D', 'C', 'B', 'A', 'S'];

export default function SummaryTab({ employees }: { employees: EmployeeWithGrade[] }) {
  // Grade distribution
  const gradeCounts = GRADES.reduce((acc, g) => ({ ...acc, [g]: 0 }), {} as Record<Grade, number>);
  let notFound = 0;
  let partial = 0;
  for (const e of employees) {
    if (e.grade === 'Not Eligible') notFound++;
    else if (e.grade === '-') partial++;
    else gradeCounts[e.grade as Grade]++;
  }

  const gradeChartData = GRADES.map(g => ({ grade: g, count: gradeCounts[g] }));

  const dominantGrade = GRADES.reduce((best, g) => gradeCounts[g] > gradeCounts[best] ? g : best, GRADES[0]);

  // Division breakdown
  const divisionMap: Record<string, Record<Grade, number> & { total: number }> = {};
  for (const e of employees) {
    if (!divisionMap[e.division]) {
      divisionMap[e.division] = { S: 0, A: 0, B: 0, C: 0, D: 0, 'Not Eligible': 0, '-': 0, total: 0 };
    }
    divisionMap[e.division][e.grade]++;
    divisionMap[e.division].total++;
  }

  const divisionData = Object.entries(divisionMap)
    .sort((a, b) => b[1].total - a[1].total)
    .map(([div, counts]) => {
      const dominant = (['S', 'A', 'B', 'C', 'D'] as Grade[]).find(g => counts[g] > 0) || 'Not Eligible';
      return { div: div.replace(' Division', '').replace(' & ', ' & '), total: counts.total, dominant };
    });

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Karyawan" value={employees.length} sub="S1 2026" />
        <StatCard
          title="Most Grades"
          value={<GradeBadge grade={dominantGrade as Grade} />}
          sub={`${gradeCounts[dominantGrade as Grade]} employees`}
        />
        <StatCard title="Period" value="S1 2026" sub="Semester 1, 2026" />
        <StatCard title="Review Status" value={<span className="text-2xl">Ended</span>} sub="Performance Appraisal S1 2026" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Grade distribution bar chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-gray-700 mb-4">Grade Distribution</h2>
          <div className="flex flex-wrap gap-3 text-xs mb-4">
            {([['S', 'Outstanding (≥5.0)'], ['A', 'Above Expectation (4.0–4.99)'], ['B', 'Meet Expectation (3.0–3.99)'], ['C', 'Below Expectation (2.0–2.99)'], ['D', 'Poor Performance (1.0–1.99)']] as [Grade, string][]).map(([g, label]) => (
              <div key={g} className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full inline-block" style={{ background: gradeColor(g) }} />
                <span className="font-semibold text-gray-900">{g}</span>
                <span className="text-gray-900">{label}</span>
              </div>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={gradeChartData} margin={{ top: 20, right: 16, left: 8, bottom: 12 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
              <XAxis
                dataKey="grade"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 13, fontWeight: 600 }}
                label={{ value: 'Grade', position: 'insideBottom', offset: -8, style: { fontSize: 12, fill: '#6B7280' } }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#9CA3AF' }}
                label={{ value: 'Count', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#6B7280', textAnchor: 'middle' } }}
              />
              <Tooltip cursor={{ fill: '#F9FAFB' }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {gradeChartData.map(entry => (
                  <Cell key={entry.grade} fill={gradeColor(entry.grade as Grade)} />
                ))}
                <LabelList dataKey="count" position="top" style={{ fontSize: 12, fontWeight: 600, fill: '#374151' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-2 text-right text-xs text-gray-300">Not Eligible: {notFound} · Partial Data: {partial}</div>
        </div>

        {/* Performance by Division */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-gray-700 mb-4">Headcount by Division</h2>
          <ResponsiveContainer width="100%" height={Math.max(260, divisionData.length * 44 + 16)}>
            <BarChart data={divisionData} layout="vertical" barCategoryGap={12} margin={{ top: 4, right: 48, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F3F4F6" />
              <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9CA3AF' }} />
              <YAxis type="category" dataKey="div" width={160} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#374151' }} interval={0} />
              <Tooltip cursor={{ fill: '#F9FAFB' }} />
              <Bar dataKey="total" radius={[0, 6, 6, 0]}>
                {divisionData.map(entry => (
                  <Cell key={entry.div} fill="#0D9488" />
                ))}
                <LabelList dataKey="total" position="right" style={{ fontSize: 12, fontWeight: 600, fill: '#374151' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Highlight card */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 text-sm text-blue-900 leading-relaxed">
        <span className="font-semibold block mb-1 text-blue-700">Ringkasan S1 2026</span>
        Total <strong>{employees.length} karyawan</strong> mengikuti PA S1 2026. Mayoritas karyawan berada di grade B (Meet Expectation) sebanyak <strong>{gradeCounts.B} orang</strong>. Sebanyak <strong>{gradeCounts.A} karyawan</strong> mencapai grade A (Above Expectation). Terdapat <strong>{notFound} karyawan</strong> dengan data tidak lengkap (Not Eligible).
      </div>
    </div>
  );
}
