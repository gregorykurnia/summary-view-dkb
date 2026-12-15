import { gradeLabel, grades, guide, swatch, type Direction } from '@/lib/report';

export function Heading({ people = false }: { people?: boolean }) {
  return (
    <header className={people ? 'heading' : 'wrap heading'}>
      <h1 id="report">{people ? 'People' : 'Performance appraisal'}</h1>
      <p className="term">Semester 1, 2026 <span>Cycle closed</span></p>
    </header>
  );
}

export function Guide({ overview, eligibleOnly }: { overview?: boolean; eligibleOnly: boolean }) {
  return (
    <details className="guide">
      <summary>{overview ? 'Grade & score guide' : 'Grade guide'} <span className="plus" aria-hidden="true" /></summary>
      <div className="guide-copy">
        <dl className="scale">
          {grades.filter(g => !eligibleOnly || g !== 'Not Eligible').map(g => (
            <div key={g} className={swatch(g)}>
              <dt>{swatch(g) === 'i' ? gradeLabel(g) : g + '  ' + guide[g].meaning}</dt>
              <dd>{guide[g].range}</dd>
            </div>
          ))}
        </dl>
        <p>Incomplete means a competency score is available, but there is no KPI score or grade yet.</p>
        {overview && <>
          <p><b>At B or above</b> includes grades S, A and B. The <b>average</b> is the mean final score. The <b>median</b> is the middle score. <b>Standard deviation</b> describes how far scores typically fall from the average.</p>
          <p lang="id">Standar deviasi mengukur seberapa tersebar skor akhir dari rata-rata. Nilai yang lebih rendah berarti skor mengumpul dekat rata-rata. Nilai yang lebih tinggi berarti variasi antar karyawan lebih besar.</p>
        </>}
      </div>
    </details>
  );
}

export function Chevron({ toggle = false }: { toggle?: boolean }) {
  return (
    <svg className={toggle ? 'toggle' : undefined} aria-hidden="true" width={toggle ? 19 : 16} height={toggle ? 19 : 16} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="m4 7 6 6 6-6" />
    </svg>
  );
}

export function SortHeader({ direction, onClick, children, className }: {
  direction?: Direction; onClick: () => void; children: React.ReactNode; className: string;
}) {
  return (
    <th scope="col" className={className} aria-sort={direction && (direction === 'asc' ? 'ascending' : 'descending')}>
      <button onClick={onClick}>
        {children}
        {direction && <span aria-hidden="true" className="order">{direction === 'asc' ? '↑' : '↓'}</span>}
      </button>
    </th>
  );
}
