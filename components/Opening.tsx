import { byDivision, grades, guide, percentage, score, summarize, swatch, type Person } from '@/lib/report';
import { Guide } from './Shared';

export default function Opening({ people }: { people: Person[] }) {
  const { total, counts, average, median, deviation, core, passing, rate } = summarize(people);
  const largest = byDivision(people)[0];
  const incomplete = people.filter(p => p.grade === '-' && p.kpiScore === null && p.competencyScore !== null);
  const eligibleOnly = counts['Not Eligible'] === 0;
  return (
    <div className="wrap distribution-layout">
      <section className="distribution" aria-labelledby="grade-title">
        <h2 id="grade-title">Grade distribution</h2>
        <Guide overview eligibleOnly={eligibleOnly} />
        <table aria-labelledby="grade-title">
          <thead>
            <tr>
              <th scope="col">Grade</th>
              <th scope="col" className="range">Final score</th>
              <th className="plot" aria-hidden="true" />
              <th scope="col" className="count">People</th>
              <th scope="col" className="share">Share</th>
            </tr>
          </thead>
          <tbody>
            {grades.filter(g => !eligibleOnly || g !== 'Not Eligible').map(g => {
              const share = percentage(counts[g], total);
              return (
                <tr key={g} className={swatch(g)}>
                  <th scope="row"><b>{swatch(g) === 'i' ? '—' : g}</b>{guide[g].meaning}</th>
                  <td className="range">{guide[g].range}</td>
                  <td className="plot" aria-hidden="true"><span><i style={{ width: share + '%' }} /></span></td>
                  <td className="count">{counts[g]}</td>
                  <td className="share">{Math.round(share)}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      <div className="account">
        <dl className="scores">
          <div><dt>At B or above</dt><dd>{Math.round(rate)}%</dd></div>
          <div><dt>Average score</dt><dd>{score(average)}</dd></div>
        </dl>
        <p className="finding" lang="id">
          {rate > 50 && 'Sebagian besar karyawan memenuhi ekspektasi: '}
          <strong>{passing} dari {total} orang</strong> berada di grade B atau lebih tinggi.{' '}
          {counts.D > 0 && <>Sebanyak {counts.D} orang di grade D memerlukan pendampingan lebih lanjut.</>}
        </p>
        <div className="register">
          <dl className="population">
            <div><dt>People</dt><dd>{total}</dd></div>
            <div><dt>Core</dt><dd>{core}</dd></div>
            <div><dt>Supporting</dt><dd>{total - core}</dd></div>
          </dl>
          <dl className="statistics">
            <div><dt>Median</dt><dd>{score(median)}</dd></div>
            <div><dt>Standard deviation</dt><dd>{score(deviation)}</dd></div>
          </dl>
        </div>
      </div>
      <p className="insight" lang="id">
        Sebanyak {counts.B} orang ({Math.round(percentage(counts.B, total))}%) berada di grade B, {counts.A} di grade A, {counts.C} di grade C, dan {counts.D} di grade D.{' '}
        {average !== null && <>Rata-rata skor akhir adalah {score(average)}. </>}
        {largest && <>Divisi dengan peserta terbanyak adalah {largest.name} ({largest.total} orang). </>}
        {incomplete.length > 0 && <>{incomplete.length} orang baru memiliki skor kompetensi tanpa skor KPI, yaitu {incomplete.map(p => p.name).join(', ')}. </>}
        {!eligibleOnly && <>{counts['Not Eligible']} orang berstatus Not Eligible.</>}
      </p>
    </div>
  );
}
