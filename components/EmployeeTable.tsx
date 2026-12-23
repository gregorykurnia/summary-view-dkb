'use client';

import { useMemo, useRef, useState, type ReactNode, type SelectHTMLAttributes } from 'react';
import GradeBadge, { gradeClass } from './GradeBadge';
import Icon from './Icon';
import { formatScore, scoreGrade, type Grade } from '@/lib/grades';
import type { Employee } from '@/lib/pa2026';
import type { Year } from '@/lib/years';

type SortKey = 'name' | 'division' | 'team' | 'function' | 's1' | 's2' | 'year' | 'grade' | 'period' | 'periodGrade';

const PAGE_SIZE = 20;
const GRADES: (Grade | 'All')[] = ['All', 'S', 'A', 'B', 'C', 'D', 'Partial', 'Resigned'];
const GRADE_RANK: Record<Grade, number> = { S: 5, A: 4, B: 3, C: 2, D: 1, Partial: 0, Resigned: -1 };
const fmt = (n: number | null) => (n !== null ? formatScore(n) : '—');
const FUNCTIONS = ['All', 'Core', 'Support'] as const;

/** Which score the Grade filter and Grade column use. Only 2025 has a fourth Core quarter. */
const PERIODS = ['Year', 'S1', 'S2', 'Q1', 'Q2', 'Q3', 'Q4'] as const;
type Period = (typeof PERIODS)[number];
const QUARTER_KEY = { Q1: 'q1', Q2: 'q2', Q3: 'q3', Q4: 'q4' } as const;

function periodLabel(period: Period, year: Year) {
  return `${period} ${year}${period in QUARTER_KEY ? ' (Core)' : ''}`;
}

function periodScore(e: Employee, period: Period): number | null {
  if (period === 'Year') return e.year;
  if (period === 'S1') return e.s1;
  if (period === 'S2') return e.s2;
  return e[QUARTER_KEY[period]];
}

/** The year keeps Partial/Resigned; a single period has a grade only when it has a score. */
function periodGrade(e: Employee, period: Period): Grade | null {
  if (period === 'Year') return e.grade;
  const score = periodScore(e, period);
  return score !== null ? scoreGrade(score) : null;
}

function scoreKey(period: Period): SortKey {
  if (period === 'Year') return 'year';
  if (period === 'S1') return 's1';
  if (period === 'S2') return 's2';
  return 'period';
}

function FilterSelect({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <label className={`field ${className}`}><select {...props} /><Icon name="down" /></label>;
}

type Direction = 'ascending' | 'descending';

/** Both arrows while unsorted, one bold arrow for the direction in use. */
function SortIcon({ direction }: { direction?: Direction }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12">
      {direction === 'ascending' ? <path d="M6 10.5v-9M2.5 5 6 1.5 9.5 5" />
        : direction === 'descending' ? <path d="M6 1.5v9M2.5 7 6 10.5 9.5 7" />
        : <path d="M3 4.5l3-3 3 3M3 7.5l3 3 3-3" />}
    </svg>
  );
}

interface Column {
  /** The cell's class, which places it in each layout. */
  name: string;
  label: string;
  /** Left out when the list can't be sorted by it. */
  sort?: SortKey;
  cell: (e: Employee) => ReactNode;
  /** Colours the cell by another grade than the row's. */
  grade?: (e: Employee) => Grade | null;
}

export default function EmployeeTable({ employees = [], year }: { employees?: Employee[]; year: Year }) {
  const [previousYear, setPreviousYear] = useState(year);
  const [search, setSearch] = useState('');
  const [divFilter, setDivFilter] = useState('All');
  const [gradeFilter, setGradeFilter] = useState<Grade | 'All'>('All');
  const [functionFilter, setFunctionFilter] = useState<(typeof FUNCTIONS)[number]>('All');
  const [period, setPeriod] = useState<Period>('Year');
  const [sortKey, setSortKey] = useState<SortKey>('year');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const table = useRef<HTMLTableElement>(null);

  const divisions = useMemo(() => ['All', ...Array.from(new Set(employees.map(e => e.division))).sort()], [employees]);

  /** Everyone the search, division and function filters leave, before the period and grade are looked at. */
  const people = useMemo(() => {
    let list = employees;
    const query = search.trim().toLowerCase();
    if (query) list = list.filter(e => e.name.toLowerCase().includes(query));
    if (divFilter !== 'All') list = list.filter(e => e.division === divFilter);
    if (functionFilter !== 'All') list = list.filter(e => (e.isCore ? 'Core' : 'Support') === functionFilter);
    return list;
  }, [employees, search, divFilter, functionFilter]);

  /** In a single period, only the people with a score in it. The year keeps Partial and Resigned. */
  const scored = useMemo(
    () => (period === 'Year' ? people : people.filter(e => periodScore(e, period) !== null)),
    [people, period],
  );

  const filtered = useMemo(() => {
    const list = gradeFilter === 'All' ? scored : scored.filter(e => periodGrade(e, period) === gradeFilter);
    return [...list].sort((a, b) => {
      let av: string | number, bv: string | number;
      if (sortKey === 'name') { av = a.name; bv = b.name; }
      else if (sortKey === 'division') { av = a.division; bv = b.division; }
      else if (sortKey === 'team') { av = a.team; bv = b.team; }
      else if (sortKey === 's1') { av = a.s1 ?? -99; bv = b.s1 ?? -99; }
      else if (sortKey === 's2') { av = a.s2 ?? -99; bv = b.s2 ?? -99; }
      else if (sortKey === 'grade') { av = GRADE_RANK[a.grade]; bv = GRADE_RANK[b.grade]; }
      else if (sortKey === 'periodGrade') {
        const ag = periodGrade(a, period), bg = periodGrade(b, period);
        av = ag ? GRADE_RANK[ag] : -99; bv = bg ? GRADE_RANK[bg] : -99;
      }
      else if (sortKey === 'period') { av = periodScore(a, period) ?? -99; bv = periodScore(b, period) ?? -99; }
      else if (sortKey === 'function') { av = a.isCore ? 'Core' : 'Support'; bv = b.isCore ? 'Core' : 'Support'; }
      else { av = a.year ?? -99; bv = b.year ?? -99; }
      if (av < bv) return sortAsc ? -1 : 1;
      if (av > bv) return sortAsc ? 1 : -1;
      return 0;
    });
  }, [scored, gradeFilter, period, sortKey, sortAsc]);

  const isQuarter = period in QUARTER_KEY;
  const periods = PERIODS.filter(p => p !== 'Q4' || year === 2025);
  const gradeOptions = GRADES.filter(g => {
    if (g === 'Resigned') return period === 'Year' && year === 2026;
    if (g === 'Partial') return period === 'Year';
    return true;
  });

  // Adjust before painting, including when the destination year is already cached.
  if (previousYear !== year) {
    setPreviousYear(year);
    setPage(1);
    if (!periods.includes(period)) changePeriod('Year');
    if (!gradeOptions.includes(gradeFilter)) setGradeFilter('All');
  }
  // Wait for the list before deciding whether a division is missing.
  if (!employees.length) return null;
  if (!divisions.includes(divFilter)) setDivFilter('All');

  function changePeriod(p: Period) {
    setPeriod(p);
    if (p !== 'Year' && (gradeFilter === 'Partial' || gradeFilter === 'Resigned')) setGradeFilter('All');
    // Follow the selected score unless the user sorted by a different column.
    if (sortKey === scoreKey(period) || (sortKey === 'periodGrade' && p === 'Year')) {
      setSortKey(scoreKey(p));
      setSortAsc(false);
    }
    setPage(1);
  }

  const article = period.startsWith('S') ? 'an' : 'a';
  const counter =
    people.length === 0 ? '0 employees'
    : period === 'Year' ? `${filtered.length} of ${employees.length} employees`
    : gradeFilter === 'All' ? `${filtered.length} with ${article} ${period} score, of ${people.length}`
    : `${filtered.length} with grade ${gradeFilter} in ${period}, of ${scored.length} scored`;
  const emptyText =
    isQuarter && functionFilter === 'Support'
      ? 'Quarter scores exist for Core employees only.'
      : 'No employees match these filters.';

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  /** Back to the first row, but only when it has scrolled away under the tabs. */
  function showFirstRow() {
    const el = table.current;
    if (el && el.getBoundingClientRect().top < parseFloat(getComputedStyle(el).scrollMarginTop)) el.scrollIntoView();
  }

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortAsc(a => !a);
    else { setSortKey(key); setSortAsc(true); }
    setPage(1);
    showFirstRow();
  }

  function changePage(next: number) {
    setPage(next);
    showFirstRow();
  }

  const columns: Column[] = [
    { name: 'c-name', label: 'Name', sort: 'name', cell: e => e.name },
    // The selected score and its grade come first, beside the name.
    ...(period === 'Year' ? [] : [
      { name: 'c-period', label: period, sort: scoreKey(period), cell: (e: Employee) => <b>{fmt(periodScore(e, period))}</b>, grade: (e: Employee) => periodGrade(e, period) },
      { name: 'c-pgrade', label: `Grade ${period}`, sort: 'periodGrade' as const, cell: (e: Employee) => { const g = periodGrade(e, period); return g && <GradeBadge grade={g} />; } },
    ]),
    { name: 'c-year', label: String(year), sort: 'year', cell: e => <b>{fmt(e.year)}</b> },
    { name: 'c-grade', label: `Grade ${year}`, sort: 'grade', cell: e => <GradeBadge grade={e.grade} /> },
    ...(period === 'S1' ? [] : [{ name: 'c-s1', label: 'S1', sort: 's1' as const, cell: (e: Employee) => fmt(e.s1) }]),
    ...(period === 'S2' ? [] : [{ name: 'c-s2', label: 'S2', sort: 's2' as const, cell: (e: Employee) => fmt(e.s2) }]),
    { name: 'c-div', label: 'Division', sort: 'division', cell: e => e.division },
    { name: 'c-team', label: 'Team', sort: 'team', cell: e => e.team },
    { name: 'c-pos', label: 'Position', cell: e => e.position || '—' },
    { name: 'c-func', label: 'Function', sort: 'function', cell: e => <span className={`func ${e.isCore ? 'core' : 'support'}`}>{e.isCore ? 'Core' : 'Support'}</span> },
  ];

  return (
    <section className="panel list">
      <div className="tools">
        <label className="field find">
          <Icon name="search" />
          <input
            type="text"
            aria-label="Search by name"
            placeholder="Search by name..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </label>
        <FilterSelect aria-label="Division" className="by-div" value={divFilter} onChange={e => { setDivFilter(e.target.value); setPage(1); }}>
          {divisions.map(d => <option key={d} value={d}>{d === 'All' ? 'All Divisions' : d}</option>)}
        </FilterSelect>
        <FilterSelect aria-label="Grade period" className="by-period" value={period} onChange={e => changePeriod(e.target.value as Period)}>
          {periods.map(p => <option key={p} value={p}>Grade by {periodLabel(p, year)}</option>)}
        </FilterSelect>
        <FilterSelect aria-label="Grade" className="by-grade" value={gradeFilter} onChange={e => { setGradeFilter(e.target.value as Grade | 'All'); setPage(1); }}>
          {gradeOptions.map(g => <option key={g} value={g}>{g === 'All' ? 'All Grades' : g === 'Partial' ? 'Partial Data' : g}</option>)}
        </FilterSelect>
        <FilterSelect aria-label="Function" className="by-func" value={functionFilter} onChange={e => { setFunctionFilter(e.target.value as (typeof FUNCTIONS)[number]); setPage(1); }}>
          {FUNCTIONS.map(f => <option key={f} value={f}>{f === 'All' ? 'All Functions' : f}</option>)}
        </FilterSelect>
        <p className="count" role="status">{counter}</p>
      </div>

      {filtered.length === 0 ? <p className="state">{emptyText}</p> : <>
        {/* The roles keep it a table for screen readers in the layouts that turn rows into cards. */}
        <table ref={table} role="table" aria-label={`Employee scores for ${year}`} className={period === 'Year' ? undefined : 'with-period'}>
          <thead role="rowgroup">
            <tr role="row">
              <th className="c-rank" scope="col" role="columnheader"><span>#</span></th>
              {columns.map(({ name, label, sort }) => {
                const direction: Direction | undefined = sort && sortKey === sort ? (sortAsc ? 'ascending' : 'descending') : undefined;
                return (
                  <th key={name} className={name} scope="col" role="columnheader" aria-sort={direction}>
                    {sort ? <button type="button" onClick={() => toggleSort(sort)}>{label}<SortIcon direction={direction} /></button> : <span>{label}</span>}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {paginated.map((e, i) => (
              <tr key={e.id} role="row" className={gradeClass(e.grade)}>
                <td className="c-rank" role="cell">{(page - 1) * PAGE_SIZE + i + 1}</td>
                {columns.map(({ name, label, cell, grade }) => {
                  const own = grade?.(e);
                  return <td key={name} className={own ? `${name} ${gradeClass(own)}` : name} role="cell" data-label={label}>{cell(e)}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>

        <div className="pages">
          <span>Page {page} of {totalPages}</span>
          <div>
            <button type="button" onClick={() => changePage(page - 1)} disabled={page === 1}>Prev</button>
            <button type="button" onClick={() => changePage(page + 1)} disabled={page === totalPages}>Next</button>
          </div>
        </div>
      </>}
    </section>
  );
}
