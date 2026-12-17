'use client';

interface PeriodBucket {
  total: number;
  grades: Record<string, number>;
  pct: Record<string, number>;
}

interface PeriodInsightCardProps {
  q1: PeriodBucket;
  q2: PeriodBucket;
  s1: PeriodBucket;
}

function borAbove(bucket: PeriodBucket) {
  const count = (bucket.grades.B ?? 0) + (bucket.grades.A ?? 0) + (bucket.grades.S ?? 0);
  const pct = Math.round(((bucket.pct.B ?? 0) + (bucket.pct.A ?? 0) + (bucket.pct.S ?? 0)) * 10) / 10;
  return { count, pct };
}

export default function PeriodInsightCard({ q1, q2, s1 }: PeriodInsightCardProps) {
  const q1BorAbove = borAbove(q1);
  const q2BorAbove = borAbove(q2);
  const s1BorAbove = borAbove(s1);
  const coreDeclined = q2BorAbove.pct < q1BorAbove.pct;

  return (
    <div className="rounded-xl border border-blue-200 bg-[#EFF6FF] p-5">
      <p className="text-sm font-semibold text-blue-900 mb-3">💡 Insight Periode</p>
      <div className="space-y-3 text-sm text-blue-800 leading-relaxed">
        <p>
          Karyawan Core (total <strong>{q1.total > q2.total ? q1.total : q2.total} orang yang dinilai</strong>) mengalami {coreDeclined ? 'penurunan performa' : 'perubahan performa'} dari Q1 ke Q2. Dari yang berhasil dinilai, proporsi grade B atau lebih tinggi {coreDeclined ? 'turun' : 'berubah'} dari <strong>{q1BorAbove.pct}% pada Q1</strong> ({q1BorAbove.count} dari {q1.total} orang) menjadi <strong>{q2BorAbove.pct}% pada Q2</strong> ({q2BorAbove.count} dari {q2.total} orang). Proporsi grade D juga {(q2.pct.D ?? 0) > (q1.pct.D ?? 0) ? 'naik' : 'turun'} dari {q1.pct.D ?? 0}% menjadi {q2.pct.D ?? 0}%.
        </p>
        <p>
          Karyawan Supporting (total <strong>{s1.total} orang</strong> yang dinilai) menunjukkan hasil yang lebih solid: <strong>{s1BorAbove.pct}% berada di grade B atau lebih tinggi</strong>, dengan {s1.pct.C ?? 0}% di grade C dan {s1.pct.D ?? 0}% di grade D.
        </p>
      </div>
    </div>
  );
}
