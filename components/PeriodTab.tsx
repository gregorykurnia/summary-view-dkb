'use client';

import { GradeLetters, GradePlot } from './GradeBars';
import { GradeKeys } from './GradeBadge';
import PeriodInsightCard from './PeriodInsightCard';
import { s2CompanyKpiPending } from '@/lib/company-kpi';
import type { Employee } from '@/lib/pa2026';
import { percentTicks } from '@/lib/scale';
import { bOrAbove, periodCounts, type PeriodBucket } from '@/lib/totals';
import type { Year } from '@/lib/years';

/** One group's charts, all on the same scale so their bars compare. */
function Section({ title, badge, badgeClass, note, periods, className = '' }: {
  title: string; badge: string; badgeClass: string; note: string; periods: Partial<Record<string, PeriodBucket>>; className?: string;
}) {
  const shown = Object.entries(periods).filter((p): p is [string, PeriodBucket] => p[1] !== undefined);
  const ticks = percentTicks(shown.flatMap(([, b]) => Object.values(b.pct)));
  return (
    <section className="panel periods">
      <div className="title">
        <h2>{title}</h2>
        <span className={`func ${badgeClass}`}>{badge}</span>
      </div>
      <p className="subtitle">{note}</p>
      <div className={`charts ${className}`}>
        {shown.map(([label, b]) => {
          const passed = bOrAbove(b);
          return (
            <figure key={label}>
              <figcaption><b>{label}</b><span>n = {b.total}</span></figcaption>
              <GradePlot values={b.pct} ticks={ticks} unit="%" detail={g => `${b.grades[g]} ${b.grades[g] === 1 ? 'person' : 'people'}`} />
              <GradeLetters />
              <p className="result"><strong>{label}:</strong> <strong>{passed.count} of {b.total} ({passed.pct}%)</strong> at B or above</p>
            </figure>
          );
        })}
      </div>
    </section>
  );
}

export default function PeriodTab({ employees, year }: { employees: Employee[]; year: Year }) {
  const data = periodCounts(employees);
  const is2025 = year === 2025;
  const named = is2025 ? ' 2025' : '';

  // 2026 only: company KPIs still missing from Support's S2, which also lowers S2 for everyone together.
  const pending = !is2025 && s2CompanyKpiPending ? ' S2 is provisional: Support’s company KPI counts as 0 until 18 January.' : '';

  return (
    <div className="report">
      <aside className="panel guide"><GradeKeys /></aside>

      <Section
        title={`S1 vs S2${named} — All Employees`}
        badge="All"
        badgeClass="all"
        note={is2025 ? 'Final semester score, as recorded.' : `Final semester score. Employees who resigned are counted in S1.${pending}`}
        periods={data.all}
      />
      <Section
        title={`Performance by Period${named} — Core Function`}
        badge="Core"
        badgeClass="core"
        note={`KPI score per quarter. S2 uses ${is2025 ? 'Q3 and Q4' : 'Q3'}.`}
        periods={is2025 ? data.core : { ...data.core, Q4: undefined }}
        className={is2025 ? 'core-charts four' : 'core-charts'}
      />
      <Section
        title={`Performance by Period${named} — Supporting Function`}
        badge="Supporting"
        badgeClass="support"
        note={`Final semester score (80% KPI, 20% competency).${pending}`}
        periods={data.supporting}
      />

      <PeriodInsightCard data={data} year={year} />
    </div>
  );
}
