'use client';

import type { Grade } from '@/lib/pa2026';

const CONFIG: Record<Grade, { bg: string; text: string; label: string }> = {
  S: { bg: 'bg-violet-100', text: 'text-violet-700', label: 'S · Outstanding' },
  A: { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'A · Above Expectation' },
  B: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'B · Meet Expectation' },
  C: { bg: 'bg-amber-100', text: 'text-amber-700', label: 'C · Need Improvement' },
  D: { bg: 'bg-red-100', text: 'text-red-700', label: 'D · Under Performance' },
  Partial: { bg: 'bg-gray-100', text: 'text-gray-500', label: 'Partial Data' },
  Resigned: { bg: 'bg-gray-100', text: 'text-gray-400', label: 'Resigned' },
};

export function gradeColor(grade: Grade): string {
  const map: Record<Grade, string> = {
    S: '#7C3AED',
    A: '#059669',
    B: '#2563EB',
    C: '#D97706',
    D: '#DC2626',
    Partial: '#9CA3AF',
    Resigned: '#D1D5DB',
  };
  return map[grade];
}

export default function GradeBadge({ grade, short }: { grade: Grade; short?: boolean }) {
  const c = CONFIG[grade];
  const shortLabel = grade === 'Partial' ? 'Partial' : grade === 'Resigned' ? 'Resigned' : grade;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${c.bg} ${c.text}`}>
      {short ? shortLabel : c.label}
    </span>
  );
}

export const GRADE_GUIDE: [Grade, string][] = [
  ['S', 'Outstanding (5)'],
  ['A', 'Above Expectation (4 to below 5)'],
  ['B', 'Meet Expectation (3 to below 4)'],
  ['C', 'Need Improvement (2 to below 3)'],
  ['D', 'Under Performance (below 2)'],
];

export function GradeGuide({ className = '' }: { className?: string }) {
  return (
    <div className={`flex flex-wrap gap-3 text-xs ${className}`}>
      {GRADE_GUIDE.map(([g, label]) => (
        <div key={g} className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full inline-block" style={{ background: gradeColor(g) }} />
          <span className="font-semibold text-gray-900">{g}</span>
          <span className="text-gray-900">{label}</span>
        </div>
      ))}
    </div>
  );
}
