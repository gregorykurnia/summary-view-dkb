'use client';

import Bold from './Bold';
import { s2CompanyKpiPending } from '@/lib/company-kpi';
import { quarterText, semesterChange } from '@/lib/ringkasan';
import { bOrAbove, type PeriodData } from '@/lib/totals';
import type { Year } from '@/lib/years';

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
          Secara keseluruhan{is2025 && ' pada 2025'}, <strong>{all.S1.total} karyawan</strong> dinilai di S1 dan <strong>{all.S2.total} karyawan</strong> di S2. Proporsi grade B atau lebih tinggi <Bold text={semesterChange(a1.pct, a2.pct,
            `**${a1.pct}% di S1** (${a1.count} orang)`, `**${a2.pct}% di S2** (${a2.count} orang)`)} />, sementara proporsi grade D {semesterChange(all.S1.pct.D, all.S2.pct.D, `${all.S1.pct.D}% di S1`, `${all.S2.pct.D}% di S2`)}.
        </p>
        <p>
          <Bold text={quarterText(core)} />
        </p>
        <p>
          Karyawan Supporting: proporsi grade B atau lebih tinggi <Bold text={semesterChange(s1.pct, s2.pct,
            `**${s1.pct}% di S1** (${s1.count} dari ${supporting.S1.total})`, `**${s2.pct}% di S2** (${s2.count} dari ${supporting.S2.total})`)} />.{!is2025 && s2CompanyKpiPending && ' KPI perusahaan pada S2 masih dihitung sebagai 0 hingga angka final tersedia pada 18 Januari.'}
        </p>
      </div>
    </div>
  );
}
