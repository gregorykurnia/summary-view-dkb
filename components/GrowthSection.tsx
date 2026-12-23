'use client';

import { useState } from 'react';
import Bold from './Bold';
import GradeBadge, { gradeClass, gradeName } from './GradeBadge';
import Icon from './Icon';
import { s2CompanyKpiPending } from '@/lib/company-kpi';
import {
  formatChange, formatChangePct, formatShare, growthNotes, growthText, isProvisional, type GrowthPeriod, type YearSide,
} from '@/lib/growth-text';
import type { Employee } from '@/lib/pa2026';
import { percentTicks } from '@/lib/scale';
import { averageScore, countGrades, growth, type GradeGrowth, type Group } from '@/lib/totals';
import type { Year, YearResult } from '@/lib/years';

const PERIODS: [GrowthPeriod, string][] = [['year', 'Full year'], ['s1', 'S1'], ['s2', 'S2']];
const GROUPS: [Group, string][] = [['all', 'All'], ['core', 'Core'], ['support', 'Support']];

export default function GrowthSection({ from, to, onRetry }: {
  from: YearResult | undefined;
  to: YearResult | undefined;
  onRetry: (year: Year) => void;
}) {
  const [period, setPeriod] = useState<GrowthPeriod>('year');
  const [group, setGroup] = useState<Group>('all');

  const failed: Year[] = [];
  if (from?.status === 'error') failed.push(2025);
  if (to?.status === 'error') failed.push(2026);
  const ready = from?.status === 'ready' && to?.status === 'ready';

  return (
    <section aria-labelledby="growth-title" className="panel growth">
      <div className="intro">
        <div>
          <h2 id="growth-title">Growth by Grade: 2025 vs 2026</h2>
          <p className="subtitle">Share of scored people at each grade.{ready && ' Always shows both years.'}</p>
        </div>
        {ready && (
          <div className="comparators">
            <Choice legend="Period to compare" name="growth-period" options={PERIODS} value={period} onChange={setPeriod} />
            <Choice legend="Function to compare" name="growth-group" options={GROUPS} value={group} onChange={setGroup} />
          </div>
        )}
      </div>

      {ready ? (
        <Comparison from={from.employees} to={to.employees} period={period} group={group} />
      ) : failed.length ? (
        <div role="alert" className="state">
          <p><b>The years can’t be compared right now</b>The {failed.join(' and ')} results didn’t load. Check your connection, then try again.</p>
          <button type="button" onClick={() => failed.forEach(onRetry)}>Load the comparison again</button>
        </div>
      ) : (
        <div role="status" className="state">Loading 2025 and 2026 results…</div>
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
      <div className="switch">
        {options.map(([option, label]) => (
          <label key={option}>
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
      <p aria-live="polite" lang="id" className="reading">
        <Bold text={growthText(a, b, group, period, provisional)} />
      </p>
      <div className="comparison">
        <figure className="history">
          <figcaption className="years-key">
            <span><i className="prior" /><span>2025 · {a.bucket.total} people</span></span>
            <span>
              <i className="palette">{(['D', 'C', 'B', 'A'] as const).map(g => <i key={g} className={gradeClass(g)} />)}</i>
              <span><strong>2026</strong> · {b.bucket.total} people</span>
              {provisional && <span className="func core">provisional</span>}
            </span>
          </figcaption>
          <GrowthChart rows={rows} />
          {!hasS(rows) && <p className="omit">Nobody got an S (Outstanding) in either year, so the chart leaves it out.</p>}
        </figure>
        <GrowthTable rows={rows} />
      </div>
      <aside className="note">
        <div>
          <Icon name="info" />
          <ul>{growthNotes(group, period, s2CompanyKpiPending).map(note => <li key={note}>{note}</li>)}</ul>
        </div>
      </aside>
    </>
  );
}

/** The chart shows S only once somebody has it; the table always does. */
const hasS = (rows: GradeGrowth[]) => rows.some(r => r.grade === 'S' && (r.from || r.to));

function GrowthChart({ rows }: { rows: GradeGrowth[] }) {
  // Lowest grade first, as in the other charts.
  const shown = [...rows].reverse().filter(r => r.grade !== 'S' || hasS(rows));
  const top = percentTicks(rows.flatMap(r => [r.fromShare ?? 0, r.toShare ?? 0])).at(-1)!;
  const bar = (share: number | null, className: string) => share !== null && (
    <div className={`bar ${className}`} style={{ '--value': `${(share / top) * 100}%` } as React.CSSProperties}>
      <strong>{formatShare(share)}</strong>
    </div>
  );

  return (
    <div className="pairs" role="img" aria-label="Bar chart of the share of people at each grade in 2025 and 2026. The table has the same numbers.">
      {shown.map(r => (
        <div key={r.grade} className={`pair ${gradeClass(r.grade)}`}>
          <div className="category"><GradeBadge grade={r.grade} /> <span>{gradeName(r.grade)}</span></div>
          <div className="duo">
            {bar(r.fromShare, 'prior')}
            {bar(r.toShare, '')}
          </div>
        </div>
      ))}
    </div>
  );
}

function GrowthTable({ rows }: { rows: GradeGrowth[] }) {
  const count = (n: number | null) => n ?? '—';
  // A phone has no room for the % column, so there the % sits under the change in people.
  return (
    <table className="compare">
      <caption className="sr-only">People and share per grade in 2025 and 2026, and the change</caption>
      <thead>
        <tr>
          <th rowSpan={2} scope="col">Grade</th>
          <th colSpan={4} className="long" scope="colgroup">People</th>
          <th colSpan={3} className="compact" scope="colgroup">People</th>
          <th colSpan={3} className="share" scope="colgroup">Share of people</th>
        </tr>
        <tr>
          <th scope="col">2025</th>
          <th scope="col" className="now">2026</th>
          <th scope="col">Change</th>
          <th scope="col" className="long">Change %</th>
          <th scope="col" className="share">2025</th>
          <th scope="col" className="now">2026</th>
          <th scope="col">Points</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(r => (
          <tr key={r.grade}>
            <th scope="row"><GradeBadge grade={r.grade} /><span className="long"> · {gradeName(r.grade)}</span></th>
            <td className="past">{count(r.from)}</td>
            <td className="now">{count(r.to)}</td>
            <td>{formatChange(r.change)}<span className="compact">{formatChangePct(r.changePct)}</span></td>
            <td className="long">{formatChangePct(r.changePct)}</td>
            <td className="past share">{formatShare(r.fromShare)}</td>
            <td className="now">{formatShare(r.toShare)}</td>
            <td>{formatChange(r.points, 1)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
