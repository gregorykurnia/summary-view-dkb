'use client';

import Icon from './Icon';
import { YEARS, type Year } from '@/lib/years';

/** Which year's results are shown. Native radio buttons, so Tab and the arrow keys work. */
export default function YearSwitch({ year, onChange }: { year: Year; onChange: (year: Year) => void }) {
  return (
    <fieldset className="years">
      <legend className="sr-only">Year of the results</legend>
      <span aria-hidden="true">Results for</span>
      <div className="switch">
        {YEARS.map(y => (
          <label key={y}>
            <input type="radio" name="year" value={y} checked={y === year} onChange={() => onChange(y)} className="sr-only" />
            {y === year && <Icon name="check" />}
            {y}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
