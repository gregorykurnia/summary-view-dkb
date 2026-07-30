'use client';

interface PeriodInsightCardProps {
  q1BorAbovePct: number;
  q2BorAbovePct: number;
  s1BorAbovePct: number;
}

export default function PeriodInsightCard({ q1BorAbovePct, q2BorAbovePct, s1BorAbovePct }: PeriodInsightCardProps) {
  const coreDeclined = q2BorAbovePct < q1BorAbovePct;
  const supportingBetter = s1BorAbovePct > q2BorAbovePct;

  return (
    <div className="rounded-xl border border-blue-200 bg-[#EFF6FF] p-5">
      <p className="text-sm font-semibold text-blue-900 mb-3">💡 Insight Periode</p>
      <div className="space-y-2 text-sm text-blue-800">
        <p>
          Karyawan Core menunjukkan {coreDeclined ? 'penurunan' : 'perubahan'} dari Q1 → Q2:
        </p>
        <ul className="list-disc list-inside ml-2 space-y-0.5">
          <li>Q1: {q1BorAbovePct}% berada di B atau lebih tinggi (B+A+S)</li>
          <li>Q2: {q2BorAbovePct}% berada di B atau lebih tinggi</li>
        </ul>
        <p className="mt-2">Karyawan Supporting (rata-rata semester S1):</p>
        <ul className="list-disc list-inside ml-2">
          <li>S1: {s1BorAbovePct}% berada di B atau lebih tinggi</li>
        </ul>
        {supportingBetter && (
          <p className="mt-2 font-medium">Supporting mengungguli Core pada skor keseluruhan S1.</p>
        )}
      </div>
    </div>
  );
}
