'use client';

import type { Grade } from '@/lib/parseExcel';

const CONFIG: Record<Grade, { bg: string; text: string; label: string }> = {
  S: { bg: 'bg-violet-100', text: 'text-violet-700', label: 'S · Outstanding' },
  A: { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'A · Above Expectation' },
  B: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'B · Meet Expectation' },
  C: { bg: 'bg-amber-100', text: 'text-amber-700', label: 'C · Below Expectation' },
  D: { bg: 'bg-red-100', text: 'text-red-700', label: 'D · Poor Performance' },
  'Not Eligible': { bg: 'bg-gray-100', text: 'text-gray-500', label: 'Not Eligible' },
  '-': { bg: 'bg-gray-100', text: 'text-gray-400', label: '-' },
};

export function gradeColor(grade: Grade): string {
  const map: Record<Grade, string> = {
    S: '#7C3AED',
    A: '#059669',
    B: '#2563EB',
    C: '#D97706',
    D: '#DC2626',
    'Not Eligible': '#9CA3AF',
    '-': '#D1D5DB',
  };
  return map[grade];
}

export default function GradeBadge({ grade, short }: { grade: Grade; short?: boolean }) {
  const c = CONFIG[grade];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${c.bg} ${c.text}`}>
      {short ? grade : c.label}
    </span>
  );
}
