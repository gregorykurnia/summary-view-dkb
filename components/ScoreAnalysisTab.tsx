'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList,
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

export default function ScoreAnalysisTab({ employees }: { employees: EmployeeWithGrade[] }) {
  const withScore = employees.filter(e => e.finalScore !== null) as (EmployeeWithGrade & { finalScore: number })[];

  const sorted = [...withScore].sort((a, b) => b.finalScore - a.finalScore);
  const topPerformers = sorted.filter(e => e.grade === 'A');
  const needsAttention = sorted.filter(e => e.grade === 'D').sort((a, b) => a.finalScore - b.finalScore);

  // Average score by division
  const divMap: Record<string, number[]> = {};
  for (const e of withScore) {
    if (!divMap[e.division]) divMap[e.division] = [];
    divMap[e.division].push(e.finalScore);
  }
  const divAvgData = Object.entries(divMap)
    .map(([div, scores]) => ({
      div: div.replace(' Division', '').replace(' & ', ' & '),
      avg: scores.reduce((a, b) => a + b, 0) / scores.length,
      count: scores.length,
    }))
    .sort((a, b) => b.avg - a.avg);

  // Score stats
  const scores = withScore.map(e => e.finalScore).sort((a, b) => a - b);
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  const median = scores.length % 2 === 0
    ? (scores[scores.length / 2 - 1] + scores[scores.length / 2]) / 2
    : scores[Math.floor(scores.length / 2)];
  const stdDev = Math.sqrt(scores.reduce((sum, s) => sum + (s - mean) ** 2, 0) / scores.length);

  const ScoreTable = ({ title, list }: { title: string; list: typeof topPerformers }) => {
    const scrollable = list.length > 10;
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-700">{title}</h2>
          {scrollable && (
            <span className="text-xs text-gray-400">{list.length} total · scroll for more ↓</span>
          )}
        </div>
        <div className="relative">
          <div className={scrollable ? 'max-h-[440px] overflow-y-auto' : undefined}>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-400 uppercase border-b border-gray-100 sticky top-0 bg-white">
                  <th className="py-2 text-left">Name</th>
                  <th className="py-2 text-left">Division</th>
                  <th className="py-2 text-right">Score</th>
                  <th className="py-2 text-left pl-3">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {list.map(e => (
                  <tr key={e.name} className="hover:bg-gray-50">
                    <td className="py-2.5 font-medium text-gray-800">{e.name}</td>
                    <td className="py-2.5 text-gray-500 text-xs">{e.division}</td>
                    <td className="py-2.5 text-right font-bold" style={{ color: gradeColor(e.grade) }}>
                      {e.finalScore.toFixed(2)}
                    </td>
                    <td className="py-2.5 pl-3"><GradeBadge grade={e.grade} short /></td>
                  </tr>
                ))}
                {list.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-gray-400">No employees in this group</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {scrollable && (
            <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white to-transparent rounded-b-xl" />
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Score stats summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Average Score', value: mean.toFixed(2) },
          { label: 'Median Score', value: median.toFixed(2) },
        ].map(stat => (
          <div key={stat.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 text-center">
            <div className="text-2xl font-bold text-gray-800">{stat.value}</div>
            <div className="text-xs text-gray-400 mt-1">{stat.label}</div>
          </div>
        ))}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 text-center relative">
          <div className="text-2xl font-bold text-gray-800">{stdDev.toFixed(2)}</div>
          <div className="text-xs text-gray-400 mt-1 flex items-center justify-center gap-1">
            Std Deviation
            <span
              className="relative group inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-gray-200 text-gray-500 text-[9px] font-bold cursor-help"
              tabIndex={0}
            >
              i
              <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 rounded-lg bg-gray-800 text-white text-[11px] leading-snug px-3 py-2 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity z-10 text-left normal-case font-normal">
                Standar deviasi mengukur seberapa tersebar skor akhir dari rata-rata. Nilai yang lebih rendah berarti skor mengumpul dekat rata-rata; nilai yang lebih tinggi berarti variasi antar karyawan lebih besar.
                <br /><br />
                Cara hitungnya: untuk tiap karyawan, lihat selisih skornya dari rata-rata, lalu kuadratkan selisih itu (biar yang minus jadi positif). Rata-ratakan semua hasil kuadrat tadi, lalu akarkan hasilnya — itulah standar deviasinya.
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Average score by division */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-base font-semibold text-gray-700 mb-4">Average Score by Division</h2>
        <ResponsiveContainer width="100%" height={divAvgData.length * 40 + 20}>
          <BarChart data={divAvgData} layout="vertical" margin={{ top: 4, right: 64, left: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F3F4F6" />
            <XAxis type="number" domain={[0, 5]} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9CA3AF' }} />
            <YAxis type="category" dataKey="div" width={150} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#374151' }} />
            <Tooltip formatter={(v) => (typeof v === 'number' ? v.toFixed(2) : v)} />
            <Bar dataKey="avg" radius={[0, 6, 6, 0]}>
              {divAvgData.map(entry => (
                <Cell
                  key={entry.div}
                  fill={entry.avg >= 5 ? '#8B5CF6' : entry.avg >= 4 ? '#22C55E' : entry.avg >= 3 ? '#3B82F6' : entry.avg >= 2 ? '#F59E0B' : '#EF4444'}
                />
              ))}
              <LabelList dataKey="avg" position="right" formatter={(v: unknown) => typeof v === 'number' ? v.toFixed(2) : String(v)} style={{ fontSize: 11, fontWeight: 600, fill: '#374151' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <ScoreTable title="Top Performers" list={topPerformers} />
        <ScoreTable title="Needs Attention" list={needsAttention} />
      </div>
    </div>
  );
}
