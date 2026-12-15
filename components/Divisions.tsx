import { useState } from 'react';
import { byDivision, gradeLabel, grades, nextSort, percentage, selectPeople, summarize, swatch,
  type DivisionKey, type Person, type Sort } from '@/lib/report';
import { Chevron, SortHeader } from './Shared';

export default function Divisions({ people }: { people: Person[] }) {
  const [group, setGroup] = useState('');
  const [sort, setSort] = useState<Sort<DivisionKey>>({ key: 'total', direction: 'desc' });
  const [open, setOpen] = useState('');
  const selected = selectPeople(people, { function: group });
  const { rate, counts } = summarize(selected);
  const rows = byDivision(selected, sort);

  function header(key: DivisionKey, className: string, label: React.ReactNode) {
    return (
      <SortHeader className={className} direction={key === sort.key ? sort.direction : undefined}
        onClick={() => setSort(nextSort(sort, key, key === 'name' ? 'asc' : 'desc'))}>
        {label}
      </SortHeader>
    );
  }

  return (
    <section className="wrap comparison" id="divisions" aria-labelledby="division-title">
      <header className="division-head">
        <h2 id="division-title">Divisions</h2>
        <fieldset className="functions" aria-label="Divisions by function">
          {['', 'Core', 'Supporting'].map(value => (
            <label key={value}>
              <input type="radio" name="function" value={value} checked={group === value}
                onChange={() => { setGroup(value); setOpen(''); }} />
              {value || 'All functions'}
            </label>
          ))}
        </fieldset>
      </header>
      <p className="reference">{group || 'Company'} at B or above <b>{Math.round(rate)}%</b></p>
      <table className="report-table divisions" aria-label="Results by division">
        <thead>
          <tr>
            {header('name', '', 'Division')}
            {header('total', 'pop', 'People')}
            {header('average', 'avg', <><span className="long">Average</span><span className="short">Avg.</span></>)}
            {header('rate', 'rate', <span><span className="long">At </span>B or above</span>)}
          </tr>
        </thead>
        {rows.map(row => {
          const expanded = open === row.name;
          return (
            <tbody key={row.name} className={expanded ? 'expanded' : ''}>
              <tr onClick={() => setOpen(expanded ? '' : row.name)}>
                <th scope="row"><button aria-expanded={expanded}><Chevron toggle />{row.name}</button></th>
                <td>{row.total}</td>
                <td>{row.average === null ? <span aria-label="no score">—</span> : row.average.toFixed(2)}</td>
                <td>
                  <span className="compare">
                    <i aria-hidden="true" className="bar" style={{ '--rate': row.rate + '%', '--mark': rate + '%' } as React.CSSProperties} />
                    {Math.round(row.rate)}%
                  </span>
                </td>
              </tr>
              {expanded && <tr><td colSpan={4}>
                <dl className="breakdown">
                  {grades.filter(g => g !== 'Not Eligible' || counts[g]).map(g => (
                    <div key={g} className={swatch(g)}>
                      <dt>{gradeLabel(g)}</dt>
                      <dd>{row.counts[g]} <span>({Math.round(percentage(row.counts[g], row.total))}%)</span></dd>
                    </div>
                  ))}
                </dl>
              </td></tr>}
            </tbody>
          );
        })}
      </table>
      {!rows.length && <p className="status">No people in this group.</p>}
    </section>
  );
}
