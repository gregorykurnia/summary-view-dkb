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
      <p className="text-sm font-semibold text-blue-900 mb-3">💡 Period Insight</p>
      <div className="space-y-2 text-sm text-blue-800">
        <p>
          Core employees showed a {coreDeclined ? 'decline' : 'change'} from Q1 → Q2:
        </p>
        <ul className="list-disc list-inside ml-2 space-y-0.5">
          <li>Q1: {q1BorAbovePct}% at B or above (B+A+S)</li>
          <li>Q2: {q2BorAbovePct}% at B or above</li>
        </ul>
        <p className="mt-2">Supporting employees (S1 semester average):</p>
        <ul className="list-disc list-inside ml-2">
          <li>S1: {s1BorAbovePct}% at B or above</li>
        </ul>
        {supportingBetter && (
          <p className="mt-2 font-medium">Supporting outperforms Core in S1 overall score.</p>
        )}
      </div>
    </div>
  );
}
