'use client';

import Bold from './Bold';
import { s2CompanyKpiPending } from '@/lib/company-kpi';
import { quarterText } from '@/lib/ringkasan';
import { bOrAbove, type PeriodData } from '@/lib/totals';
import type { Year } from '@/lib/years';

const move = (from: number, to: number, up = 'naik', down = 'turun') => (to > from ? up : to < from ? down : 'tetap');

export default function PeriodInsightCard({ data, year }: { data: PeriodData; year: Year }) {
  const is2025 = year === 2025;
  const { all, core, supporting } = data;
  const a1 = bOrAbove(all.S1), a2 = bOrAbove(all.S2);
  const s1 = bOrAbove(supporting.S1), s2 = bOrAbove(supporting.S2);

  return (
    <div className="rounded-xl border border-blue-200 bg-[#EFF6FF] p-5">
      <p className="text-sm font-semibold text-blue-900 mb-3">💡 Insight Periode{is2025 && ' 2025'}</p>
      <div className="space-y-3 text-sm text-blue-800 leading-relaxed">
        <p>
          Secara keseluruhan{is2025 && ' di 2025'}, <strong>{all.S1.total} karyawan</strong> dinilai di S1 dan <strong>{all.S2.total} karyawan</strong> di S2. Proporsi grade B atau lebih tinggi {move(a1.pct, a2.pct)} dari <strong>{a1.pct}% di S1</strong> ({a1.count} orang) menjadi <strong>{a2.pct}% di S2</strong> ({a2.count} orang), sementara grade D {move(all.S1.pct.D, all.S2.pct.D)} dari {all.S1.pct.D}% menjadi {all.S2.pct.D}%.
        </p>
        <p>
          <Bold text={quarterText(core)} />
        </p>
        <p>
          Karyawan Supporting: proporsi grade B atau lebih tinggi {move(s1.pct, s2.pct)} dari <strong>{s1.pct}% di S1</strong> ({s1.count} dari {supporting.S1.total}) menjadi <strong>{s2.pct}% di S2</strong> ({s2.count} dari {supporting.S2.total}).{!is2025 && s2CompanyKpiPending && ' KPI company S2 masih dikosongkan (dihitung 0) sampai angka final tersedia 18 Januari.'}
        </p>
      </div>
    </div>
  );
}
