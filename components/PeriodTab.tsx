'use client';

import PeriodBarChart from './PeriodBarChart';
import PeriodInsightCard from './PeriodInsightCard';
import { GradeGuide } from './GradeBadge';
import type { Employee } from '@/lib/pa2026';
import { periodCounts, type PeriodBucket } from '@/lib/totals';
import type { Year } from '@/lib/years';

function Section({ title, badge, badgeClass, note, children }: {
  title: string; badge: string; badgeClass: string; note: string; children: React.ReactNode;
}) {
  return (
    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <div className="flex items-start justify-between mb-1">
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ml-3 ${badgeClass}`}>{badge}</span>
      </div>
      <p className="text-xs text-gray-500 mb-6">{note}</p>
      {children}
    </section>
  );
}

export default function PeriodTab({ employees, year }: { employees: Employee[]; year: Year }) {
  const data = periodCounts(employees);
  const is2025 = year === 2025;
  const named = is2025 ? ' 2025' : '';

  const chart = (label: string, b: PeriodBucket) => (
    <PeriodBarChart periodLabel={label} total={b.total} grades={b.grades} pct={b.pct} />
  );

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <GradeGuide />
      </div>

      <Section
        title={`S1 vs S2${named} — All Employees`}
        badge="All"
        badgeClass="bg-gray-100 text-gray-700"
        note={is2025 ? 'Final semester score, as recorded.' : 'Final semester score. Employees who resigned are counted in S1.'}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {chart('S1', data.all.S1)}
          {chart('S2', data.all.S2)}
        </div>
      </Section>

      <Section
        title={`Performance by Period${named} — Core Function`}
        badge="Core"
        badgeClass="bg-blue-100 text-blue-700"
        note={`KPI score per quarter. S2 uses ${is2025 ? 'Q3 and Q4' : 'Q3'}.`}
      >
        <div className={`grid grid-cols-1 gap-6 sm:grid-cols-2 ${is2025 ? 'xl:grid-cols-4' : 'lg:grid-cols-3'}`}>
          {chart('Q1', data.core.Q1)}
          {chart('Q2', data.core.Q2)}
          {chart('Q3', data.core.Q3)}
          {is2025 && chart('Q4', data.core.Q4)}
        </div>
      </Section>

      <Section
        title={`Performance by Period${named} — Supporting Function`}
        badge="Supporting"
        badgeClass="bg-sky-100 text-sky-700"
        note="Final semester score (80% KPI, 20% competency)."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {chart('S1', data.supporting.S1)}
          {chart('S2', data.supporting.S2)}
        </div>
      </Section>

      <PeriodInsightCard data={data} year={year} />
    </div>
  );
}
