'use client';

import { useEffect, useRef, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList,
} from 'recharts';
import GradeBadge, { GRADE_GUIDE, gradeColor } from './GradeBadge';
import { formatScore, scoreGrade, type Grade } from '@/lib/grades';
import type { Employee } from '@/lib/pa2026';
import type { Year } from '@/lib/years';

export default function ScoreAnalysisTab({ employees, year }: { employees: Employee[]; year: Year }) {
  const withScore = employees
    .filter(e => e.year !== null)
    .map(e => ({ ...e, finalScore: e.year as number }));

  if (!withScore.length) {
    return <p className="rounded-xl bg-white p-6 text-sm text-gray-600">No full-year scores for {year}.</p>;
  }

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
      div: div.replace(' Division', ''),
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

  const ScoreTable = ({ grade, list }: { grade: 'A' | 'D'; list: typeof topPerformers }) => {
    const title = grade === 'A' ? 'Top Performers (Grade A)' : 'Needs Attention (Grade D)';
    const scrollable = list.length > 10;
    const table = useRef<HTMLTableElement>(null);
    // At the bottom, stop at a row boundary even when names wrap to different heights.
    useEffect(() => {
      const el = table.current;
      if (!el || !scrollable) return;
      const viewport = el.parentElement!;
      const observer = new ResizeObserver(() => {
        let height = el.tHead!.offsetHeight;
        const rows = el.tBodies[0].rows;
        for (let i = rows.length - 1; i >= 0; i--) {
          if (height + rows[i].offsetHeight > 448 && i < rows.length - 1) break;
          height += rows[i].offsetHeight;
        }
        viewport.style.maxHeight = `${height}px`;
      });
      observer.observe(el);
      return () => observer.disconnect();
    }, [scrollable]);

    if (!list.length) {
      return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6">
          <h2 className="text-base font-semibold text-gray-700">{title}</h2>
          <p className="mt-1 text-sm text-gray-600">No one earned a full-year {grade} in {year}.</p>
        </div>
      );
    }
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6">
        <div className="flex flex-wrap gap-x-3 gap-y-1 items-baseline justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-700">{title}</h2>
          {scrollable && (
            <span className="text-xs text-gray-600">{list.length} total</span>
          )}
        </div>
        <div className={scrollable ? 'max-h-[28rem] overflow-y-auto' : undefined}>
          <table ref={table} className="w-full border-separate border-spacing-0 text-sm tabular-nums">
            <thead>
              <tr className={`text-xs text-gray-600 uppercase bg-white shadow-[0_1px_0_#cbd5e1] ${scrollable ? 'sticky top-0' : ''}`}>
                <th className="py-2.5 pr-2 text-left">#</th>
                <th className="py-2.5 text-left">Name<span className="sm:hidden"> / Division</span></th>
                <th className="hidden py-2 text-left sm:table-cell">Division</th>
                <th className="py-2 text-right">Score</th>
                <th className="py-2 text-left pl-3">Grade</th>
              </tr>
            </thead>
            <tbody className="[&_td]:border-b [&_td]:border-gray-100">
              {list.map((e, i) => (
                <tr key={e.id} className="hover:bg-gray-50">
                  <td className="w-8 py-2.5 pr-2 text-xs text-gray-500">{i + 1}</td>
                  <td className="py-2.5 pr-2 font-medium text-gray-800 [overflow-wrap:anywhere]">
                    {e.name}
                    <span className="block text-xs font-normal text-gray-500 sm:hidden">{e.division}</span>
                  </td>
                  <td className="hidden py-2.5 pr-2 text-gray-500 text-xs [overflow-wrap:anywhere] sm:table-cell">{e.division}</td>
                  <td className="py-2.5 text-right font-bold" style={{ color: gradeColor(e.grade) }}>
                    {formatScore(e.finalScore)}
                  </td>
                  <td className="py-2.5 pl-3"><GradeBadge grade={e.grade} short /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Growth by Grade above can show another period or function, so say what these cover. */}
      <div className="pt-2">
        <h2 className="text-lg font-semibold text-gray-900">Full-year {year} results</h2>
        <p className="mt-0.5 text-sm text-gray-600">Everyone with a full-year score, Core and Support together.</p>
      </div>

      {/* Score stats summary */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {[
          { label: `Average Score ${year}`, value: formatScore(mean) },
          { label: `Median Score ${year}`, value: formatScore(median) },
        ].map(stat => (
          <div key={stat.label} className="bg-white rounded-xl shadow-sm border border-gray-100 px-1 py-4 sm:p-5 text-center">
            <div className="text-2xl font-bold text-gray-800">{stat.value}</div>
            <div className="text-xs text-gray-600 mt-1 text-balance">{stat.label}</div>
          </div>
        ))}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 px-1 py-4 sm:p-5 text-center relative">
          <div className="text-2xl font-bold text-gray-800">{stdDev.toFixed(2)}</div>
          <div className="text-xs text-gray-600 mt-1">
            Std Deviation{'\u00a0'}
            <span
              className="relative group inline-flex shrink-0 items-center justify-center w-3.5 h-3.5 rounded-full bg-gray-200 text-gray-500 text-[9px] font-bold cursor-help"
              tabIndex={0}
            >
              i
              <span className="pointer-events-none absolute bottom-full right-0 lg:right-auto lg:left-1/2 lg:-translate-x-1/2 mb-2 w-56 rounded-lg bg-gray-800 text-white text-[11px] leading-snug px-3 py-2 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity z-10 text-left whitespace-normal normal-case font-normal">
                Standar deviasi mengukur seberapa tersebar skor akhir tahun dari rata-rata. Nilai yang lebih rendah berarti skor mengumpul dekat rata-rata; nilai yang lebih tinggi berarti variasi antar karyawan lebih besar.
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Average score by division */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6">
        <h2 className="text-base font-semibold text-gray-700 mb-1">Average Score by Division</h2>
        <p className="text-xs text-gray-500 mb-2">
          {year === 2025 ? 'Full-year 2025 scores, as recorded' : 'Full-year 2026 score (average of the semesters a person was scored in)'}
        </p>
        <DivisionChart data={divAvgData} />
      </div>

      <div className={`grid gap-6 ${topPerformers.length && needsAttention.length ? 'lg:grid-cols-2' : ''}`}>
        <ScoreTable grade="A" list={topPerformers} />
        <ScoreTable grade="D" list={needsAttention} />
      </div>
    </div>
  );
}

// Keep short words with their neighbours when the left axis only has phone width.
const COMPACT_LABELS: Record<string, string[]> = {
  'Finance, Accounting & Tax': ['Finance,', 'Accounting & Tax'],
  'Business Development & Project Management': ['Business Development', '& Project Management'],
  'Supply Chain Management': ['Supply Chain', 'Management'],
};

function DivisionChart({ data }: { data: { div: string; avg: number }[] }) {
  const [wide, setWide] = useState(false);
  const grades = new Set<Grade>(data.map(entry => scoreGrade(entry.avg)));
  return (
    <>
      <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600">
        {GRADE_GUIDE.map(([grade, label]) => grades.has(grade) && (
          <span key={grade} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: gradeColor(grade) }} />
            Grade {grade} {label.slice(label.lastIndexOf('('))}
          </span>
        ))}
      </div>
      <ResponsiveContainer width="100%" height={data.length * 34 + 30} onResize={width => setWide(width >= 600)}>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 36, left: 12, bottom: 0 }}>
          <XAxis type="number" domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} interval={0} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748B' }} />
          <YAxis
            type="category" dataKey="div" width={wide ? 280 : 144} interval={0} axisLine={false} tickLine={false}
            tick={({ x, y, payload }) => {
              const name = payload.value;
              const lines = wide ? [name] : COMPACT_LABELS[name] ?? [name];
              return (
                <text x={x} y={y} fontSize={wide ? 12 : 11} fill="#374151" textAnchor="end">
                  {lines.map((line: string, i: number) => (
                    <tspan key={line} x={x} dy={i ? 14 : lines.length > 1 ? -3 : 4}>{line}</tspan>
                  ))}
                </text>
              );
            }}
          />
          <Tooltip formatter={(v) => (typeof v === 'number' ? formatScore(v) : v)} />
          <Bar dataKey="avg" radius={[0, 6, 6, 0]} maxBarSize={26}>
            {data.map(entry => <Cell key={entry.div} fill={gradeColor(scoreGrade(entry.avg))} />)}
            <LabelList dataKey="avg" position="right"
              formatter={(v: unknown) => typeof v === 'number' ? formatScore(v) : String(v)}
              style={{ fontSize: 11, fontWeight: 600, fill: '#374151' }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </>
  );
}
