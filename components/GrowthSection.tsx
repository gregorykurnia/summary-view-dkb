'use client';

import { useState } from 'react';
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Bold from './Bold';
import GradeBadge, { GRADE_GUIDE, gradeColor } from './GradeBadge';
import { axisTop } from './PeriodBarChart';
import { s2CompanyKpiPending } from '@/lib/company-kpi';
import type { ScoredGrade } from '@/lib/grades';
import {
  formatChange, formatChangePct, formatShare, growthNotes, growthText, isProvisional, type GrowthPeriod, type YearSide,
} from '@/lib/growth-text';
import type { Employee } from '@/lib/pa2026';
import { averageScore, countGrades, growth, type GradeGrowth, type Group } from '@/lib/totals';
import type { Year, YearResult } from '@/lib/years';

const PERIODS: [GrowthPeriod, string][] = [['year', 'Full year'], ['s1', 'S1'], ['s2', 'S2']];
const GROUPS: [Group, string][] = [['all', 'All'], ['core', 'Core'], ['support', 'Support']];
/** 2025 is the quiet one: the same grey for every grade. */
const COLOR_2025 = '#94A3B8';

export default function GrowthSection({ from, to, onRetry }: {
  from: YearResult | undefined;
  to: YearResult | undefined;
  onRetry: (year: Year) => void;
}) {
  // S1 has no missing ratings; once S2's company KPIs are in, the full year is the better opening.
  const [period, setPeriod] = useState<GrowthPeriod>(s2CompanyKpiPending ? 's1' : 'year');
  const [group, setGroup] = useState<Group>('all');

  const failed: Year[] = [];
  if (from?.status === 'error') failed.push(2025);
  if (to?.status === 'error') failed.push(2026);
  const ready = from?.status === 'ready' && to?.status === 'ready';

  return (
    <section aria-labelledby="growth-title" className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div>
          <h2 id="growth-title" className="text-lg font-semibold text-gray-900">Growth by Grade: 2025 vs 2026</h2>
          <p className="mt-0.5 text-sm text-gray-600">Share of scored people at each grade.{ready && ' Always shows both years.'}</p>
        </div>
        {ready && (
          <div className="flex flex-wrap gap-2 sm:gap-3">
            <Choice legend="Period to compare" name="growth-period" options={PERIODS} value={period} onChange={setPeriod} />
            <Choice legend="Function to compare" name="growth-group" options={GROUPS} value={group} onChange={setGroup} />
          </div>
        )}
      </div>

      {ready ? (
        <Comparison from={from.employees} to={to.employees} period={period} group={group} />
      ) : failed.length ? (
        <div role="alert" className="flex min-h-64 flex-col items-center justify-center gap-4 text-center">
          <div>
            <p className="text-base font-semibold text-gray-900">The years can’t be compared right now</p>
            <p className="mt-1 text-sm text-gray-600">The {failed.join(' and ')} results didn’t load. Check your connection, then try again.</p>
          </div>
          <button
            type="button"
            onClick={() => failed.forEach(onRetry)}
            className="h-10 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Load the comparison again
          </button>
        </div>
      ) : (
        <div role="status" className="flex min-h-64 items-center justify-center text-sm text-gray-500">Loading 2025 and 2026 results…</div>
      )}
    </section>
  );
}

/** One choice out of a few. Native radio buttons, like the year switch, so Tab and the arrow keys work. */
function Choice<T extends string>({ legend, name, options, value, onChange }: {
  legend: string;
  name: string;
  options: [T, string][];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
        {options.map(([option, label]) => (
          <label
            key={option}
            className={`relative flex h-9 cursor-pointer items-center justify-center whitespace-nowrap rounded-md px-3 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-600 has-[:focus-visible]:ring-offset-1 ${
              option === value ? 'bg-white font-semibold text-blue-700 shadow-sm' : 'font-medium text-gray-600 hover:text-gray-900'
            }`}
          >
            <input type="radio" name={name} value={option} checked={option === value} onChange={() => onChange(option)} className="sr-only" />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Comparison({ from, to, period, group }: { from: Employee[]; to: Employee[]; period: GrowthPeriod; group: Group }) {
  const side = (people: Employee[]): YearSide => ({
    bucket: countGrades(people, group, period),
    average: averageScore(people, group, period),
  });
  const a = side(from);
  const b = side(to);
  const rows = growth(a.bucket, b.bucket);
  const provisional = isProvisional(group, period, s2CompanyKpiPending);

  return (
    <>
      <p aria-live="polite" className="mt-5 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm leading-relaxed text-blue-900 [text-wrap:pretty]">
        <Bold text={growthText(a, b, group, period, provisional)} />
      </p>

      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-700">
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-sm" style={{ background: COLOR_2025 }} />
          <span><strong className="font-semibold text-gray-900">2025</strong> · {a.bucket.total} people</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="flex overflow-hidden rounded-sm">
            {(['D', 'C', 'B', 'A'] as const).map(g => <span key={g} className="h-3 w-1.5" style={{ background: gradeColor(g) }} />)}
          </span>
          <span><strong className="font-semibold text-gray-900">2026</strong> · {b.bucket.total} people</span>
          {provisional && (
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-700">provisional</span>
          )}
        </span>
      </div>

      <GrowthChart rows={rows} />
      {!hasS(rows) && (
        <p className="mt-3 text-xs text-gray-600">Nobody got an S (Outstanding) in either year, so the chart leaves it out.</p>
      )}
      <GrowthTable rows={rows} />

      <ul className="mt-4 space-y-1.5 text-xs leading-relaxed text-gray-600">
        {growthNotes(group, period, s2CompanyKpiPending).map(note => (
          <li key={note} className="flex gap-2">
            <span aria-hidden="true" className="text-gray-400">•</span>
            {note}
          </li>
        ))}
      </ul>
    </>
  );
}

/** Least height in px: a tiny share stays visible. Nobody gets no visible bar, but recharts drops the 0% label at exactly 0. */
const barFloor = (share: unknown) => (share ? 2 : 0.01);

/** The chart shows S only once somebody has it; the table always does. */
const hasS = (rows: GradeGrowth[]) => rows.some(r => r.grade === 'S' && (r.from || r.to));

const gradeName = (grade: ScoredGrade) => {
  const label = GRADE_GUIDE.find(([g]) => g === grade)?.[1] ?? '';
  return label.slice(0, label.indexOf(' ('));
};

function GrowthChart({ rows }: { rows: GradeGrowth[] }) {
  const [width, setWidth] = useState(0);
  // Lowest grade first, as in the other charts.
  const data = [...rows].reverse().filter(r => r.grade !== 'S' || hasS(rows));
  const top = axisTop(rows.map(r => ({ pct: { from: r.fromShare ?? 0, to: r.toShare ?? 0 } })));
  const wide = width >= 600;
  const roomy = width / data.length >= 72;
  const label = { fontSize: wide ? 13 : roomy ? 11 : 9, fontWeight: 600 };
  // On a phone a label is wider than its bar, so a grade's two labels lean away from each other.
  const lean = (px: number) => (wide ? undefined : `translateX(${px}px)`);
  const share = (v: unknown) => (typeof v === 'number' ? formatShare(v) : '');

  return (
    <div className="mt-2" role="img" aria-label="Bar chart of the share of people at each grade in 2025 and 2026. The table below has the same numbers.">
      <ResponsiveContainer width="100%" height={wide ? 300 : 260} onResize={setWidth}>
        <BarChart data={data} accessibilityLayer={false} barGap={wide ? 4 : 2} barCategoryGap={wide ? '22%' : '9%'} margin={{ top: 22, right: 0, left: 0, bottom: 0 }}>
          <YAxis hide domain={[0, top]} />
          <XAxis
            dataKey="grade" interval={0} height={wide ? 44 : 52} tickLine={false} axisLine={{ stroke: '#CBD5E1' }}
            tick={({ x, y, payload }) => {
              const name = gradeName(payload.value);
              return (
                <text x={x} y={Number(y) + 10} textAnchor="middle" fill="#4B5563" fontSize={wide ? 12 : roomy ? 11 : 9}>
                  <tspan x={x} fontSize={14} fontWeight={700} fill="#111827">{payload.value}</tspan>
                  {(wide ? [name] : name.split(' ')).map((line, i) => <tspan key={line} x={x} dy={i ? 12 : 15}>{line}</tspan>)}
                </text>
              );
            }}
          />
          <Tooltip
            cursor={{ fill: '#F8FAFC' }}
            itemStyle={{ color: '#374151' }}
            labelFormatter={grade => `Grade ${grade}`}
            formatter={(value, name, item) => {
              const people = name === '2025' ? item?.payload?.from : item?.payload?.to;
              return [`${people} people (${share(value)})`, name];
            }}
          />
          <Bar name="2025" dataKey="fromShare" fill={COLOR_2025} maxBarSize={104} minPointSize={barFloor} radius={[4, 4, 0, 0]} isAnimationActive={false}>
            <LabelList dataKey="fromShare" position="top" formatter={share} style={{ ...label, fill: '#4B5563', transform: lean(-3) }} />
          </Bar>
          <Bar name="2026" dataKey="toShare" maxBarSize={104} minPointSize={barFloor} radius={[4, 4, 0, 0]} isAnimationActive={false}>
            {data.map(r => <Cell key={r.grade} fill={gradeColor(r.grade)} />)}
            <LabelList dataKey="toShare" position="top" formatter={share} style={{ ...label, fill: '#111827', transform: lean(3) }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function GrowthTable({ rows }: { rows: GradeGrowth[] }) {
  const count = (n: number | null) => n ?? '—';
  // A phone has no room for the % column, so there the % sits under the change in people.
  return (
    <table className="mt-6 w-full text-xs tabular-nums max-[380px]:-mx-2 max-[380px]:w-[calc(100%+1rem)] max-[359px]:text-[10px] sm:text-sm [&_td]:py-2.5 [&_td]:text-right [&_th]:font-semibold">
      <caption className="sr-only">People and share per grade in 2025 and 2026, and the change</caption>
      <thead className="text-gray-600 sm:text-xs">
        <tr>
          <td />
          <GroupHeading phoneSpan={3} span={4}>People</GroupHeading>
          <GroupHeading phoneSpan={3} span={3}>Share of people</GroupHeading>
        </tr>
        <tr className="border-b border-gray-300 [&_th]:pb-2 [&_th]:pt-1.5 [&_th]:text-right max-sm:[&_th+th]:pl-1 sm:[&_th]:w-[11%]">
          <th scope="col" className="!w-auto !text-left">Grade</th>
          <th scope="col">2025</th>
          <th scope="col">2026</th>
          <th scope="col">Change</th>
          <th scope="col" className="hidden sm:table-cell">Change %</th>
          <th scope="col" className="pl-2">2025</th>
          <th scope="col">2026</th>
          <th scope="col">Points</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(r => (
          <tr key={r.grade} className="border-b border-gray-100 text-gray-700">
            <th scope="row" className="py-2.5 text-left">
              <span className="sm:hidden"><GradeBadge grade={r.grade} short /></span>
              <span className="hidden sm:inline"><GradeBadge grade={r.grade} /></span>
            </th>
            <td>{count(r.from)}</td>
            <td className="font-semibold text-gray-900">{count(r.to)}</td>
            <td>
              {formatChange(r.change)}
              <span className="block text-gray-500 sm:hidden">{formatChangePct(r.changePct)}</span>
            </td>
            <td className="hidden sm:table-cell">{formatChangePct(r.changePct)}</td>
            <td className="pl-2">{formatShare(r.fromShare)}</td>
            <td className="font-semibold text-gray-900 max-sm:pl-2">{formatShare(r.toShare)}</td>
            <td className="max-sm:pl-1.5">{formatChange(r.points, 1)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** A heading over a group of columns, with a line as wide as the group. The first group is a column shorter on a phone. */
function GroupHeading({ phoneSpan, span, children }: { phoneSpan: number; span: number; children: string }) {
  const line = <span className="ml-3 block border-b border-gray-300 pb-1 text-center text-gray-900 sm:ml-8">{children}</span>;
  if (phoneSpan === span) return <th scope="colgroup" colSpan={span}>{line}</th>;
  return (
    <>
      <th scope="colgroup" colSpan={phoneSpan} className="sm:hidden">{line}</th>
      <th scope="colgroup" colSpan={span} className="hidden sm:table-cell">{line}</th>
    </>
  );
}
