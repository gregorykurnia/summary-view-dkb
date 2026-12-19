'use client';

import type { PeriodBucket } from '@/lib/pa2026';
import type { PeriodData } from './PeriodTab';

function bOrAbove(b: PeriodBucket) {
  const count = b.grades.B + b.grades.A + b.grades.S;
  const pct = b.total ? Math.round((count / b.total) * 1000) / 10 : 0;
  return { count, pct };
}

const move = (from: number, to: number, up = 'naik', down = 'turun') => (to > from ? up : to < from ? down : 'tetap');

export default function PeriodInsightCard({ data }: { data: PeriodData }) {
  const { all, core, supporting } = data;
  const a1 = bOrAbove(all.S1), a2 = bOrAbove(all.S2);
  const q1 = bOrAbove(core.Q1), q2 = bOrAbove(core.Q2), q3 = bOrAbove(core.Q3);
  const s1 = bOrAbove(supporting.S1), s2 = bOrAbove(supporting.S2);

  return (
    <div className="rounded-xl border border-blue-200 bg-[#EFF6FF] p-5">
      <p className="text-sm font-semibold text-blue-900 mb-3">💡 Insight Periode</p>
      <div className="space-y-3 text-sm text-blue-800 leading-relaxed">
        <p>
          Secara keseluruhan, <strong>{all.S1.total} karyawan</strong> dinilai di S1 dan <strong>{all.S2.total} karyawan</strong> di S2. Proporsi grade B atau lebih tinggi {move(a1.pct, a2.pct)} dari <strong>{a1.pct}% di S1</strong> ({a1.count} orang) menjadi <strong>{a2.pct}% di S2</strong> ({a2.count} orang), sementara grade D {move(all.S1.pct.D, all.S2.pct.D)} dari {all.S1.pct.D}% menjadi {all.S2.pct.D}%.
        </p>
        <p>
          Karyawan Core: proporsi grade B atau lebih tinggi pada KPI kuartal tercatat <strong>{q1.pct}% di Q1</strong> ({q1.count} dari {core.Q1.total}), <strong>{q2.pct}% di Q2</strong> ({q2.count} dari {core.Q2.total}) dan <strong>{q3.pct}% di Q3</strong> ({q3.count} dari {core.Q3.total}). Grade D tercatat {core.Q1.pct.D}%, {core.Q2.pct.D}% dan {core.Q3.pct.D}% pada ketiga kuartal tersebut.
        </p>
        <p>
          Karyawan Supporting: proporsi grade B atau lebih tinggi {move(s1.pct, s2.pct)} dari <strong>{s1.pct}% di S1</strong> ({s1.count} dari {supporting.S1.total}) menjadi <strong>{s2.pct}% di S2</strong> ({s2.count} dari {supporting.S2.total}). KPI company S2 sementara memakai rating company S1 sampai angka final tersedia 18 Januari.
        </p>
      </div>
    </div>
  );
}
