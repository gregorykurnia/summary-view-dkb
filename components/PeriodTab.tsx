'use client';

import { useEffect, useState } from 'react';
import PeriodBarChart from './PeriodBarChart';
import PeriodInsightCard from './PeriodInsightCard';
import { GradeGuide } from './GradeBadge';
import type { PeriodBucket } from '@/lib/pa2026';

export interface PeriodData {
  all: { S1: PeriodBucket; S2: PeriodBucket };
  core: { Q1: PeriodBucket; Q2: PeriodBucket; Q3: PeriodBucket };
  supporting: { S1: PeriodBucket; S2: PeriodBucket };
}

function Section({ title, badge, badgeClass, note, children }: {
  title: string; badge: string; badgeClass: string; note: string; children: React.ReactNode;
}) {
  return (
    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <div className="flex items-start justify-between mb-1">
        <h2 className="text-base font-semibold text-gray-900">{title}</h2>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ml-3 ${badgeClass}`}>{badge}</span>
      </div>
      <p className="text-xs text-gray-400 mb-6">{note}</p>
      {children}
    </section>
  );
}

export default function PeriodTab() {
  const [data, setData] = useState<PeriodData | null>(null);

  useEffect(() => {
    fetch('/api/pa-period-data')
      .then(r => r.json())
      .then((d: PeriodData) => setData(d));
  }, []);

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
        Loading period data...
      </div>
    );
  }

  const chart = (label: string, b: PeriodBucket) => (
    <PeriodBarChart periodLabel={label} total={b.total} grades={b.grades} pct={b.pct} />
  );

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <GradeGuide />
      </div>

      <Section
        title="S1 vs S2 — All Employees"
        badge="All"
        badgeClass="bg-gray-100 text-gray-700"
        note="Final semester score. Employees who resigned are counted in S1."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {chart('S1', data.all.S1)}
          {chart('S2', data.all.S2)}
        </div>
      </Section>

      <Section
        title="Performance by Period — Core Function"
        badge="Core"
        badgeClass="bg-blue-100 text-blue-700"
        note="KPI score per quarter. S2 uses Q3."
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {chart('Q1', data.core.Q1)}
          {chart('Q2', data.core.Q2)}
          {chart('Q3', data.core.Q3)}
        </div>
      </Section>

      <Section
        title="Performance by Period — Supporting Function"
        badge="Supporting"
        badgeClass="bg-sky-100 text-sky-700"
        note="Final semester score (80% KPI, 20% competency)."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {chart('S1', data.supporting.S1)}
          {chart('S2', data.supporting.S2)}
        </div>
      </Section>

      <PeriodInsightCard data={data} />
    </div>
  );
}
