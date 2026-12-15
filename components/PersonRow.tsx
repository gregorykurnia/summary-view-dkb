import { divisionName, functionName, gradeLabel, guide, score, swatch, type Person } from '@/lib/report';
import { Chevron } from './Shared';

function Metric({ label, value }: { label: string; value: number | null }) {
  return (
    <td className={label.toLowerCase()}>
      <span className="metric">{label} </span>
      <b className={value === null ? 'missing' : undefined}>{score(value)}</b>
      {value !== null && <i className="rail" aria-hidden="true" style={{ '--score': value } as React.CSSProperties} />}
    </td>
  );
}

export default function PersonRow({ person, expanded, toggle }: {
  person: Person; expanded: boolean; toggle: () => void;
}) {
  const { grade } = person;
  const label = gradeLabel(grade);
  return (
    <tbody className={'person ' + swatch(grade) + (expanded ? ' expanded' : '')}>
      <tr onClick={toggle}>
        <th scope="row" className="name"><button aria-expanded={expanded}>{person.name}</button></th>
        <td className="job">{person.position}</td>
        <td className="unit">{divisionName(person.division)}</td>
        <td className="work" colSpan={2}>{person.position} · {divisionName(person.division)}</td>
        <td className="grade"><span className="sr">Grade </span>{label}</td>
        <Metric label="Final" value={person.finalScore} />
        <Metric label="KPI" value={person.kpiScore} />
        <Metric label="Competency" value={person.competencyScore} />
        <td className="toggle" aria-hidden="true"><Chevron toggle /></td>
      </tr>
      {expanded && <tr><td colSpan={8}>
        <dl className="profile">
          <div><dt>Department</dt><dd>{person.department || '—'}</dd></div>
          <div><dt>Function</dt><dd>{functionName(person)}</dd></div>
          <div>
            <dt>{swatch(grade) === 'i' ? label : 'Grade ' + label}</dt>
            <dd>{swatch(grade) === 'i' ? guide[grade].range : <>{guide[grade].meaning} <span>{guide[grade].range}</span></>}</dd>
          </div>
        </dl>
      </td></tr>}
    </tbody>
  );
}
