/** One line per division with a bar, on a shared scale from 0 to the last tick. */
export default function Ranking({ rows, ticks }: {
  rows: { name: string; value: number; label: string; className?: string }[];
  ticks: number[];
}) {
  const top = ticks[ticks.length - 1];
  return (
    <>
      <dl className="ranking">
        {rows.map(r => (
          <div key={r.name} className={`division ${r.className ?? ''}`}>
            <dt>{r.name}</dt>
            <dd><span className="track" style={{ '--counted': `${(r.value / top) * 100}%` } as React.CSSProperties} /><strong>{r.label}</strong></dd>
          </div>
        ))}
      </dl>
      <div className="scale" aria-hidden="true">{ticks.map(t => <span key={t}>{t}</span>)}</div>
    </>
  );
}
