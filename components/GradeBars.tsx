import GradeBadge, { gradeClass } from './GradeBadge';
import type { ScoredGrade } from '@/lib/grades';

/** Lowest grade first, in every chart. */
export const CHART_GRADES: ScoredGrade[] = ['D', 'C', 'B', 'A', 'S'];

/** The drawing area of a chart with one bar per grade. A grade nobody has shows no bar and no label. */
export function GradePlot({ values, ticks, unit = '', detail }: {
  values: Record<ScoredGrade, number>;
  /** From 0 up; the last one is the top of the chart. */
  ticks: number[];
  unit?: string;
  /** More about a grade, shown when its bar is pointed at or tapped. */
  detail?: (grade: ScoredGrade) => string;
}) {
  const top = ticks[ticks.length - 1];
  const share = (v: number) => `${(v / top) * 100}%`;
  return (
    <div className="plot">
      {ticks.map(t => (
        <div key={t} className="tick" aria-hidden="true" style={{ '--at': share(t) } as React.CSSProperties}><span>{t}{unit}</span></div>
      ))}
      <div className="bars">
        {CHART_GRADES.map(g => (
          <div
            key={g}
            className={`bar ${gradeClass(g)}`}
            style={{ '--value': share(values[g]) } as React.CSSProperties}
            role="img"
            aria-label={`${g} ${values[g]}${unit}${detail ? `, ${detail(g)}` : ''}`}
            // A tap only counts as pointing on iPhones when the element listens for clicks.
            onClick={detail && (() => {})}
          >
            {values[g] > 0 && <strong>{values[g]}{unit}</strong>}
            {values[g] > 0 && detail && <span className="tip">{detail(g)}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function GradeLetters() {
  return <div className="key" aria-hidden="true">{CHART_GRADES.map(g => <GradeBadge key={g} grade={g} />)}</div>;
}
