import { atLeastB, percentage, ratedGrades, swatch, type Period } from '@/lib/report';
import { Status, useReport } from './Report';

function rate(bucket: Period) {
  return percentage(atLeastB(bucket.grades), bucket.total).toFixed(1) + '%';
}

function PeriodChart({ label, bucket }: { label: string; bucket: Period }) {
  const shown = ratedGrades.filter(g => bucket.grades[g]);
  return (
    <div className="period">
      <p>{label} <span>{bucket.total} rated</span><strong>{bucket.total ? rate(bucket) : '—'}</strong></p>
      <div className="mix" style={{ gridTemplateColumns: shown.map(g => 'minmax(2ch,' + bucket.grades[g] + 'fr)').join(' ') }}>
        {shown.map(g => <span key={g} className={swatch(g)}>{g} <b>{bucket.grades[g]}</b></span>)}
      </div>
    </div>
  );
}

function CoreInsight({ label, bucket }: { label: string; bucket: Period }) {
  if (!bucket.total) return <>Pada {label}, belum ada karyawan Core yang dinilai. </>;
  return <>
    Pada {label}, {atLeastB(bucket.grades)} dari {bucket.total} karyawan Core yang dinilai ({rate(bucket)}) berada di grade B atau lebih tinggi dan {bucket.pct.D}% di grade D.{' '}
  </>;
}

export default function Periods() {
  const { periods } = useReport();
  const data = periods.data;
  return (
    <section className="wrap cycle" id="periods" aria-labelledby="period-title">
      <header className="cycle-head">
        <h2 id="period-title">Periods</h2>
        <p>At B or above</p>
      </header>
      {!data ? <Status resource={periods} /> : <>
        <div className="periods">
          <div>
            <h3>Core</h3>
            <PeriodChart label="Q1" bucket={data.core.Q1} />
            <PeriodChart label="Q2" bucket={data.core.Q2} />
          </div>
          <div className="support">
            <h3>Supporting</h3>
            <PeriodChart label="S1" bucket={data.supporting.S1} />
          </div>
        </div>
        <p className="insight" lang="id">
          <CoreInsight label="Q1" bucket={data.core.Q1} />
          <CoreInsight label="Q2" bucket={data.core.Q2} />
          {data.supporting.S1.total
            ? <>Dari {data.supporting.S1.total} karyawan Supporting yang dinilai pada S1, {rate(data.supporting.S1)} berada di grade B atau lebih tinggi, {data.supporting.S1.pct.C}% di grade C, dan {data.supporting.S1.pct.D}% di grade D.</>
            : 'Pada S1, belum ada karyawan Supporting yang dinilai.'}
        </p>
      </>}
    </section>
  );
}
