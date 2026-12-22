'use client';

import { YEARS, type Year } from '@/lib/years';

/** Which year's results are shown. Native radio buttons, so Tab and the arrow keys work. */
export default function YearSwitch({ year, onChange }: { year: Year; onChange: (year: Year) => void }) {
  return (
    <fieldset className="flex items-center gap-3">
      <legend className="sr-only">Year of the results</legend>
      <span aria-hidden="true" className="text-sm font-medium text-gray-600">Results for</span>
      <div className="flex gap-1 rounded-lg border border-gray-200 bg-white p-1 shadow-sm">
        {YEARS.map(y => (
          <label
            key={y}
            className={`relative flex h-9 w-24 cursor-pointer items-center justify-center gap-1.5 rounded-md text-sm tabular-nums has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-600 has-[:focus-visible]:ring-offset-2 ${
              y === year ? 'bg-blue-600 font-semibold text-white' : 'font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`}
          >
            <input type="radio" name="year" value={y} checked={y === year} onChange={() => onChange(y)} className="sr-only" />
            {y === year && (
              <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3.5 8.5l3 3 6-7" />
              </svg>
            )}
            {y}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
