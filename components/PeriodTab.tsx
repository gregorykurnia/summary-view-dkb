'use client';

import { useEffect, useState } from 'react';
import PeriodBarChart from './PeriodBarChart';
import PeriodInsightCard from './PeriodInsightCard';
import { gradeColor } from './GradeBadge';
import type { Grade } from '@/lib/parseExcel';

const GRADE_GUIDE: [Grade, string][] = [
  ['S', 'Outstanding (≥5.0)'],
  ['A', 'Above Expectation (4.0–4.99)'],
  ['B', 'Meet Expectation (3.0–3.99)'],
  ['C', 'Below Expectation (2.0–2.99)'],
  ['D', 'Poor Performance (1.0–1.99)'],
];

interface PeriodBucket {
  total: number;
  grades: Record<string, number>;
  pct: Record<string, number>;
}

interface PeriodData {
  core: { total: number; Q1: PeriodBucket; Q2: PeriodBucket };
  supporting: { total: number; S1: PeriodBucket };
}

function bOrAbovePct(bucket: PeriodBucket): number {
  const { B = 0, A = 0, S = 0 } = bucket.pct;
  return Math.round((B + A + S) * 10) / 10;
}

export default function PeriodTab() {
  const [data, setData] = useState<PeriodData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/pa-period-data')
      .then(r => r.json())
      .then((d: PeriodData) => { setData(d); setLoading(false); });
  }, []);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
        Loading period data...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Grade range guide */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-wrap gap-3 text-xs">
        {GRADE_GUIDE.map(([g, label]) => (
          <div key={g} className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full inline-block" style={{ background: gradeColor(g) }} />
            <span className="font-semibold text-gray-900">{g}</span>
            <span className="text-gray-900">{label}</span>
          </div>
        ))}
      </div>

      {/* Core Function */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-start justify-between mb-1">
          <h2 className="text-base font-semibold text-gray-900">
            Performance by Period — Core Function
          </h2>
          <span className="text-xs font-semibold bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full shrink-0 ml-3">
            Core
          </span>
        </div>
        <p className="text-sm text-gray-500 mb-6">
          Total {data.core.total} karyawan · Quarterly KPI-based review
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <PeriodBarChart
            periodLabel="Q1"
            total={data.core.Q1.total}
            grades={data.core.Q1.grades}
            pct={data.core.Q1.pct}
          />
          <PeriodBarChart
            periodLabel="Q2"
            total={data.core.Q2.total}
            grades={data.core.Q2.grades}
            pct={data.core.Q2.pct}
          />
        </div>
      </section>

      {/* Supporting Function */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-start justify-between mb-1">
          <h2 className="text-base font-semibold text-gray-900">
            Performance by Period — Supporting Function
          </h2>
          <span className="text-xs font-semibold bg-sky-100 text-sky-700 px-2.5 py-1 rounded-full shrink-0 ml-3">
            Supporting
          </span>
        </div>
        <p className="text-sm text-gray-500 mb-6">
          Total {data.supporting.total} karyawan · Semester review
        </p>
        <div className="max-w-sm mx-auto">
          <PeriodBarChart
            periodLabel="S1"
            total={data.supporting.S1.total}
            grades={data.supporting.S1.grades}
            pct={data.supporting.S1.pct}
          />
        </div>
      </section>

      {/* Insight card */}
      <PeriodInsightCard
        q1BorAbovePct={bOrAbovePct(data.core.Q1)}
        q2BorAbovePct={bOrAbovePct(data.core.Q2)}
        s1BorAbovePct={bOrAbovePct(data.supporting.S1)}
      />
    </div>
  );
}
