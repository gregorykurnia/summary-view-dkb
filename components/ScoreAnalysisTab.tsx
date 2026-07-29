'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList,
  ScatterChart, Scatter, ZAxis, Legend,
} from 'recharts';
import GradeBadge, { gradeColor } from './GradeBadge';
import type { Grade } from '@/lib/parseExcel';

interface EmployeeWithGrade {
  name: string;
  division: string;
  finalScore: number | null;
  kpiScore: number | null;
  competencyScore: number | null;
  grade: Grade;
}

const BUCKETS = [
  { label: '1.0–1.99', min: 1, max: 2, grade: 'D' as Grade },
  { label: '2.0–2.49', min: 2, max: 2.5, grade: 'C' as Grade },
  { label: '2.50–2.99', min: 2.5, max: 3, grade: 'C' as Grade },
  { label: '3.0–3.49', min: 3, max: 3.5, grade: 'B' as Grade },
  { label: '3.50–3.99', min: 3.5, max: 4, grade: 'B' as Grade },
  { label: '4.0–4.99', min: 4, max: 5, grade: 'A' as Grade },
  { label: '5.0', min: 5, max: 5.01, grade: 'S' as Grade },
];

export default function ScoreAnalysisTab({ employees }: { employees: EmployeeWithGrade[] }) {
  const withScore = employees.filter(e => e.finalScore !== null) as (EmployeeWithGrade & { finalScore: number })[];

  const histData = BUCKETS.map(b => ({
    label: b.label,
    count: withScore.filter(e => e.finalScore >= b.min && e.finalScore < b.max).length,
    grade: b.grade,
  }));

  const scatterData = employees
    .filter(e => e.kpiScore !== null && e.competencyScore !== null)
    .map(e => ({ x: e.kpiScore!, y: e.competencyScore!, grade: e.grade, name: e.name }));

  const gradeGroups = (['S', 'A', 'B', 'C', 'D'] as Grade[]).map(g => ({
    grade: g,
    data: scatterData.filter(d => d.grade === g),
  })).filter(g => g.data.length > 0);

  const sorted = [...withScore].sort((a, b) => b.finalScore - a.finalScore);
  const top10 = sorted.slice(0, 10);
  const bottom10 = sorted.slice(-10).reverse();

  const ScoreTable = ({ title, list, reversed }: { title: string; list: typeof top10; reversed?: boolean }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h2 className="text-base font-semibold text-gray-700 mb-4">{title}</h2>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-xs text-gray-400 uppercase border-b border-gray-100">
            <th className="py-2 text-left">Rank</th>
            <th className="py-2 text-left">Name</th>
            <th className="py-2 text-left">Division</th>
            <th className="py-2 text-right">Score</th>
            <th className="py-2 text-left pl-3">Grade</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {list.map((e, i) => (
            <tr key={e.name} className="hover:bg-gray-50">
              <td className="py-2.5 text-gray-400 font-medium">{reversed ? list.length - i : i + 1}</td>
              <td className="py-2.5 font-medium text-gray-800">{e.name}</td>
              <td className="py-2.5 text-gray-500 text-xs">{e.division}</td>
              <td className="py-2.5 text-right font-bold" style={{ color: gradeColor(e.grade) }}>
                {e.finalScore.toFixed(2)}
              </td>
              <td className="py-2.5 pl-3"><GradeBadge grade={e.grade} short /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Histogram */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-base font-semibold text-gray-700 mb-4">Score Distribution</h2>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={histData} margin={{ top: 20, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9CA3AF' }} />
            <Tooltip />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {histData.map(entry => (
                <Cell key={entry.label} fill={gradeColor(entry.grade)} />
              ))}
              <LabelList dataKey="count" position="top" style={{ fontSize: 11, fontWeight: 600, fill: '#374151' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Scatter plot */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-base font-semibold text-gray-700 mb-4">KPI vs Competency Score</h2>
        <ResponsiveContainer width="100%" height={300}>
          <ScatterChart margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
            <XAxis type="number" dataKey="x" name="KPI Score" domain={['auto', 'auto']} tick={{ fontSize: 11 }} label={{ value: 'KPI Score', position: 'insideBottom', offset: -2, fontSize: 12 }} />
            <YAxis type="number" dataKey="y" name="Competency Score" tick={{ fontSize: 11 }} label={{ value: 'Competency', angle: -90, position: 'insideLeft', fontSize: 12 }} />
            <ZAxis range={[40, 40]} />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} content={({ payload }) => {
              if (!payload?.length) return null;
              const d = payload[0].payload;
              return (
                <div className="bg-white shadow-lg rounded-lg p-3 text-xs border border-gray-100">
                  <p className="font-semibold text-gray-800">{d.name}</p>
                  <p className="text-gray-500">KPI: {d.x} · Competency: {d.y}</p>
                  <GradeBadge grade={d.grade} short />
                </div>
              );
            }} />
            <Legend />
            {gradeGroups.map(g => (
              <Scatter key={g.grade} name={`Grade ${g.grade}`} data={g.data} fill={gradeColor(g.grade)} fillOpacity={0.7} />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <ScoreTable title="Top 10 Performers" list={top10} />
        <ScoreTable title="Needs Attention (Bottom 10)" list={bottom10} reversed />
      </div>
    </div>
  );
}
