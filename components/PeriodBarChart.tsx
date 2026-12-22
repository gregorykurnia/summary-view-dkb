'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  LabelList, ResponsiveContainer, Cell,
} from 'recharts';

export interface PeriodBarChartProps {
  periodLabel: string;
  total: number;
  grades: Record<string, number>;
  pct: Record<string, number>;
  /** Top of the axis in %, from `axisTop`: the same for charts shown side by side, so their bars compare. */
  top: number;
}

/** The first 20% line that leaves room above the tallest bar of these charts for its label. */
export const axisTop = (charts: { pct: Record<string, number> }[]) =>
  Math.ceil((Math.max(...charts.flatMap(c => Object.values(c.pct))) + 5) / 20) * 20;

const GRADE_ORDER = ['D', 'C', 'B', 'A', 'S'] as const;
const GRADE_COLORS: Record<string, string> = {
  D: '#DC2626',
  C: '#D97706',
  B: '#2563EB',
  A: '#059669',
  S: '#7C3AED',
};
const GRADE_LABELS: Record<string, string> = {
  D: 'D', C: 'C', B: 'B', A: 'A', S: 'S',
};
const PERIOD_COLOR: Record<string, string> = {
  Q1: '#1D4ED8',
  Q2: '#1D4ED8',
  Q3: '#1D4ED8',
  Q4: '#1D4ED8',
  S1: '#0369A1',
  S2: '#0369A1',
};

export default function PeriodBarChart({ periodLabel, total, grades, pct, top }: PeriodBarChartProps) {
  const data = GRADE_ORDER
    .map(g => ({
      grade: GRADE_LABELS[g],
      key: g,
      pct: pct[g] ?? 0,
      count: grades[g] ?? 0,
    }));

  const bOrAbove = (grades['B'] ?? 0) + (grades['A'] ?? 0) + (grades['S'] ?? 0);
  const bOrAbovePct = total > 0 ? Math.round((bOrAbove / total) * 1000) / 10 : 0;

  const yTicks = Array.from({ length: top / 20 + 1 }, (_, i) => i * 20);

  return (
    <div className="flex flex-col gap-3">
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 relative">
        {/* Period badge */}
        <span
          className="absolute top-3 right-3 text-xs font-bold text-white px-2.5 py-1 rounded-full"
          style={{ backgroundColor: PERIOD_COLOR[periodLabel] ?? '#1D4ED8' }}
        >
          {periodLabel}
        </span>
        <div className="text-xs text-gray-500 mb-3">n = {total}</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
            <XAxis dataKey="grade" tick={{ fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, top]} ticks={yTicks} interval={0} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
            <Tooltip
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(value: any, _name: any, props: any) => [
                `${value}% (${props?.payload?.count ?? ''})`,
                'Share',
              ]}
              cursor={{ fill: '#F8FAFC' }}
            />
            <Bar dataKey="pct" radius={[4, 4, 0, 0]}>
              {data.map(entry => (
                <Cell key={entry.key} fill={GRADE_COLORS[entry.key]} />
              ))}
              <LabelList
                dataKey="pct"
                position="top"
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                formatter={(v: any) => (v > 0 ? `${v}%` : '')}
                style={{ fontSize: 11, fontWeight: 600, fill: '#374151' }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="text-sm text-gray-600">
        <span className="font-semibold">{periodLabel}:</span>{' '}
        {bOrAbove} of {total} ({bOrAbovePct}%) at B or above
      </p>
    </div>
  );
}
