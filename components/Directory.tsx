'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  columns, defaultSort, divisionName, gradeLabel, grades, headcount, nextSort, numeric,
  selectPeople, type Person, type PersonKey, type Sort,
} from '@/lib/report';
import { Status, useReport } from './Report';
import { Chevron, Guide, Heading, SortHeader } from './Shared';
import PersonRow from './PersonRow';

const pageSize = 25;
const keys = Object.keys(columns) as PersonKey[];
const visible = { name: 'name', position: 'job', division: 'unit', grade: 'grade', final: 'final', kpi: 'kpi', competency: 'competency' };
const visibleKeys = Object.keys(visible) as (keyof typeof visible)[];

export default function Directory() {
  const { people } = useReport();
  return people.data ? <Results people={people.data} /> : (
    <div className="wrap people-head"><Heading people /><Status resource={people} /></div>
  );
}

function Results({ people }: { people: Person[] }) {
  const params = useSearchParams();
  const heading = useRef<HTMLHeadingElement>(null);
  const [open, setOpen] = useState<string>();
  const divisions = Array.from(new Set(people.map(p => divisionName(p.division)))).sort();
  const eligibleOnly = !people.some(p => p.grade === 'Not Eligible');
  const options = grades.filter(g => !eligibleOnly || g !== 'Not Eligible');
  const q = params.get('q') || '';
  const [search, setSearch] = useState(q);
  useEffect(() => {
    // A navigation can finish while a newer keystroke is already in the URL.
    if (q === (new URLSearchParams(window.location.search).get('q') || '')) setSearch(q);
  }, [q]);
  const grade = params.getAll('grade').join(',');
  const division = params.get('division') || '';
  const group = params.get('function') || '';
  const key = keys.find(k => k === params.get('sort')) ?? defaultSort.key;
  const sort: Sort<PersonKey> = { key, direction: params.get('dir') === 'asc' ? 'asc' : 'desc' };
  const matches = selectPeople(people, { q, grade, division, function: group }, sort);
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(params.get('page'))) || 1));
  const start = (page - 1) * pageSize;
  const rows = matches.slice(start, start + pageSize);

  function update(values: Record<string, string>, replace = false) {
    const query = new URLSearchParams(window.location.search);
    query.delete('page');
    for (const [name, value] of Object.entries(values)) {
      if (value) query.set(name, value);
      else query.delete(name);
    }
    const url = '/people' + (query.size ? '?' + query : '');
    if (replace) window.history.replaceState(null, '', url);
    else window.history.pushState(null, '', url);
    setOpen(undefined);
  }

  function orderBy({ key, direction }: Sort<PersonKey>) {
    update({ sort: key, dir: direction });
  }

  function goTo(n: number) {
    update({ page: String(n) });
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'start' });
  }

  return (
    <>
      <div className="wrap">
        <div className="people-head">
          <Heading people />
          <Guide eligibleOnly={eligibleOnly} />
        </div>
        <div className="tools" role="search" aria-label="Find a person">
          <label className="find">
            <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="10.5" cy="10.5" r="7.5" /><path d="m16 16 5.5 5.5" />
            </svg>
            <input type="search" aria-label="Search by name" placeholder="Search by name" autoComplete="off"
              value={search} onChange={event => {
                setSearch(event.target.value);
                update({ q: event.target.value }, !!search);
              }} />
          </label>
          <label>
            <select aria-label="Filter by division" value={division} onChange={e => update({ division: e.target.value })}>
              <option value="">All divisions</option>
              {divisions.map(name => <option key={name}>{name}</option>)}
            </select>
            <Chevron />
          </label>
          <label>
            <select aria-label="Filter by grade" value={grade} onChange={e => update({ grade: e.target.value })}>
              <option value="">All grades</option>
              {(people.some(p => p.grade === 'S') || grade === 'S,A') && <option value="S,A">S and A</option>}
              {options.map(g => <option key={g} value={g}>{gradeLabel(g)}</option>)}
            </select>
            <Chevron />
          </label>
          <label>
            <select aria-label="Filter by function" value={group} onChange={e => update({ function: e.target.value })}>
              <option value="">All functions</option>
              <option>Core</option><option>Supporting</option>
            </select>
            <Chevron />
          </label>
        </div>
      </div>
      <section className="wrap" aria-labelledby="count">
        <header className="results">
          <h2 id="count" ref={heading} tabIndex={-1} aria-live="polite">
            {headcount(matches.length)} {rows.length > 0 && <span>{start + 1}–{start + rows.length} shown</span>}
          </h2>
          <label className="sort"><span>Sort by</span>
            <select aria-label="Sort by" value={sort.key + '-' + sort.direction}
              onChange={e => {
                const [sort, dir] = e.target.value.split('-');
                update({ sort, dir });
              }}>
              {keys.map(k => (
                <optgroup label={columns[k]} key={k}>
                  <option value={k + '-desc'}>{columns[k]} · {numeric(k) ? 'high to low' : 'Z to A'}</option>
                  <option value={k + '-asc'}>{columns[k]} · {numeric(k) ? 'low to high' : 'A to Z'}</option>
                </optgroup>
              ))}
            </select>
            <Chevron />
          </label>
        </header>
        <div className="directory">
          <table aria-labelledby="count">
            <thead>
              <tr className="columns">
                {visibleKeys.map(k => (
                  <SortHeader className={visible[k]} key={k} direction={key === k ? sort.direction : undefined}
                    onClick={() => orderBy(nextSort(sort, k, numeric(k) ? 'desc' : 'asc'))}>
                    {columns[k]}{k === 'final' && <span className="limits">1–5</span>}
                  </SortHeader>
                ))}
              </tr>
            </thead>
            {rows.map(person => <PersonRow key={person.username} person={person} expanded={open === person.username}
              toggle={() => setOpen(open === person.username ? undefined : person.username)} />)}
          </table>
          {!rows.length ? (
            <div className="status">
              Nobody matches.
              <button onClick={() => update({ q: '', division: '', grade: '', function: '' })}>Clear filters</button>
            </div>
          ) : (
            <div className="pagination">
              <button disabled={page === 1} onClick={() => goTo(page - 1)}>Previous</button>
              <span>Page {page} of {pages}</span>
              <button disabled={page === pages} onClick={() => goTo(page + 1)}>Next</button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
