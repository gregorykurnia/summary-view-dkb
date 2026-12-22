'use client';

import { useEffect, useMemo, useRef, useState, type FocusEvent, type ReactNode, type RefObject, type SelectHTMLAttributes } from 'react';
import GradeBadge, { gradeColor } from './GradeBadge';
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
  return (
    <div className={`relative ${className}`}>
      <select
        {...props}
        className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-3 pr-8 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-200"
      />
      <svg aria-hidden="true" viewBox="0 0 16 16" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500">
        <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/** Both arrows while unsorted, one bold arrow for the direction in use. */
function SortIcon({ direction }: { direction?: 'ascending' | 'descending' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" className={`h-3 w-3 shrink-0 ${direction ? '' : 'text-gray-500'}`} fill="none" stroke="currentColor" strokeWidth={direction ? 2 : 1.4} strokeLinecap="round" strokeLinejoin="round">
      {direction === 'ascending' ? <path d="M6 10.5v-9M2.5 5 6 1.5 9.5 5" />
        : direction === 'descending' ? <path d="M6 1.5v9M2.5 7 6 10.5 9.5 7" />
        : <path d="M3 4.5l3-3 3 3M3 7.5l3 3 3-3" />}
    </svg>
  );
}

/** A column header whose whole cell is the sort button. */
function SortHeader({ label, direction, onSort, className = '', center = false }: {
  label: string;
  direction?: 'ascending' | 'descending';
  onSort: () => void;
  className?: string;
  center?: boolean;
}) {
  return (
    <th scope="col" aria-sort={direction} className={`p-0 ${direction ? 'text-blue-700' : 'hover:text-gray-900'} ${className}`}>
      <button
        type="button"
        onClick={onSort}
        className={`flex w-full items-center gap-1 px-2 py-3 font-bold uppercase tracking-wide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${center ? 'justify-center' : ''}`}
      >
        {label} <SortIcon direction={direction} />
      </button>
    </th>
  );
}

function ScrollTable({ year, container, children }: {
  year: Year;
  container: RefObject<HTMLDivElement>;
  children: ReactNode;
}) {
  const [hint, setHint] = useState('');

  useEffect(() => {
    const el = container.current!;
    function updateHint() {
      const left = el.scrollLeft > 1;
      const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
      setHint(left && right ? '↔  Scroll both ways for more columns'
        : left ? '←  Scroll left for earlier columns'
        : right ? '→  Scroll right for more columns' : '');
    }
    const observer = new ResizeObserver(updateHint);
    observer.observe(el);
    el.addEventListener('scroll', updateHint);
    return () => {
      el.removeEventListener('scroll', updateHint);
      observer.disconnect();
    };
  }, [container]);

  /** Browsers leave a focused header under the pinned # and Name, or cut at the edge, so bring all of it into view. */
  function revealHeader(event: FocusEvent<HTMLDivElement>) {
    const cell = event.target.closest('th');
    // A mouse press must not move the header before the click lands.
    if (!cell || !event.target.matches(':focus-visible')) return;
    const el = event.currentTarget;
    const name = (cell.parentElement as HTMLTableRowElement).cells[1];
    if (cell === name) return;
    const box = cell.getBoundingClientRect();
    const hiddenLeft = name.getBoundingClientRect().right - box.left;
    const hiddenRight = box.right - (el.getBoundingClientRect().left + el.clientLeft + el.clientWidth);
    if (hiddenLeft > 0) el.scrollLeft -= Math.ceil(hiddenLeft);
    else if (hiddenRight > 0) el.scrollLeft += Math.ceil(hiddenRight);
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
      {hint && <p className="border-b border-gray-100 bg-slate-50 px-3 py-2 text-xs text-gray-600">{hint}</p>}
      <div
        ref={container}
        role="region"
        aria-label={`Employee scores for ${year}`}
        tabIndex={0}
        onFocus={revealHeader}
        className="max-h-[max(16rem,calc(100dvh-17rem))] overflow-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
      >
        {children}
      </div>
    </div>
  );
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
  const scroller = useRef<HTMLDivElement>(null);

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

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortAsc(a => !a);
    else { setSortKey(key); setSortAsc(true); }
    setPage(1);
    // Start from the first row, but keep the sorted column in view.
    if (scroller.current) scroller.current.scrollTop = 0;
  }

  function changePage(next: number) {
    setPage(next);
    scroller.current?.scrollTo(0, 0);
  }

  const sortProps = (key: SortKey) => ({
    direction: sortKey === key ? (sortAsc ? 'ascending' as const : 'descending' as const) : undefined,
    onSort: () => toggleSort(key),
  });

  // Keep the selected score and its badge beside the name, even on a phone.
  const scores: { key: SortKey; label: string; cell: (e: Employee) => ReactNode }[] = [];
  if (period !== 'Year') {
    scores.push(
      {
        key: scoreKey(period),
        label: period,
        cell: e => fmt(periodScore(e, period)),
      },
      {
        key: 'periodGrade',
        label: `Grade ${period}`,
        cell: e => {
          const grade = periodGrade(e, period);
          return grade && <GradeBadge grade={grade} short />;
        },
      },
    );
  }
  scores.push(
    { key: 'year', label: String(year), cell: e => <strong style={{ color: gradeColor(e.grade) }}>{fmt(e.year)}</strong> },
    { key: 'grade', label: `Grade ${year}`, cell: e => <GradeBadge grade={e.grade} short /> },
  );
  if (period !== 'S1') scores.push({ key: 's1', label: 'S1', cell: e => fmt(e.s1) });
  if (period !== 'S2') scores.push({ key: 's2', label: 'S2', cell: e => fmt(e.s2) });

  // On narrow screens let Name fill the space left by whole columns.
  // A phone shows the selected pair; a tablet also shows the other scores.
  const scoreWidths = scores.map(col => col.key === 'grade' || col.key === 'periodGrade' ? 7.25 : 4.5);
  const detailWidths = [11.75, 11, 14.5, 7]; // Division, team, position and function in rem.
  const extraWidth = (columns: number[]) => `${columns.reduce((sum, width) => sum + width, 0)}rem`;

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
        <input
          aria-label="Search by name"
          className="col-span-2 border border-gray-200 rounded-lg px-3 py-2 text-sm sm:w-56 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
          placeholder="Search by name..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
        />
        <FilterSelect
          aria-label="Division"
          className="col-span-2 min-w-0 sm:flex-1 sm:min-w-[22.5rem] max-sm:[&_select]:text-xs"
          value={divFilter}
          onChange={e => { setDivFilter(e.target.value); setPage(1); }}
        >
          {divisions.map(d => <option key={d} value={d}>{d === 'All' ? 'All Divisions' : d}</option>)}
        </FilterSelect>
        <FilterSelect
          aria-label="Grade period"
          className="col-span-2 sm:w-56"
          value={period}
          onChange={e => changePeriod(e.target.value as Period)}
        >
          {periods.map(p => <option key={p} value={p}>Grade by {periodLabel(p, year)}</option>)}
        </FilterSelect>
        <FilterSelect
          aria-label="Grade"
          className="sm:w-36"
          value={gradeFilter}
          onChange={e => { setGradeFilter(e.target.value as Grade | 'All'); setPage(1); }}
        >
          {gradeOptions.map(g => <option key={g} value={g}>{g === 'All' ? 'All Grades' : g === 'Partial' ? 'Partial Data' : g}</option>)}
        </FilterSelect>
        <FilterSelect
          aria-label="Function"
          className="sm:w-36"
          value={functionFilter}
          onChange={e => { setFunctionFilter(e.target.value as (typeof FUNCTIONS)[number]); setPage(1); }}
        >
          {FUNCTIONS.map(f => <option key={f} value={f}>{f === 'All' ? 'All Functions' : f}</option>)}
        </FilterSelect>
        <span className="col-span-2 sm:ml-auto self-center text-sm text-gray-600 tabular-nums">
          {counter}
        </span>
      </div>

      {filtered.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 px-4 py-12 text-center text-sm text-gray-500">
          {emptyText}
        </div>
      )}

      {filtered.length > 0 && <>
      {/* Table */}
      {/* Page and sort stay out of the key: a new table would drop keyboard focus from the header just used. */}
      <ScrollTable
        key={JSON.stringify([year, period, search, divFilter, gradeFilter, functionFilter])}
        year={year}
        container={scroller}
      >
        <table
          className="w-full text-sm text-gray-700 tabular-nums table-fixed border-separate border-spacing-0 max-md:w-[calc(100%+var(--phone-extra))] md:max-xl:w-[calc(100%+var(--tablet-extra))]"
          style={{
            '--phone-extra': extraWidth([...scoreWidths.slice(2), ...detailWidths.map(() => 11.75)]),
            '--tablet-extra': extraWidth(period === 'Year' ? detailWidths.slice(1) : detailWidths),
          } as React.CSSProperties}
        >
          <colgroup>
            <col className="w-10" />
            <col />
            {scores.map((col, i) => <col key={col.key} style={{ width: `${scoreWidths[i]}rem` }} />)}
            {detailWidths.map((width, i) => (
              <col key={i} className="max-md:w-[11.75rem] md:max-xl:w-[var(--detail-width)] last:xl:w-28" style={{ '--detail-width': `${width}rem` } as React.CSSProperties} />
            ))}
          </colgroup>
          <thead className="sticky top-0 z-[2] bg-slate-50 shadow-[0_1px_0_#e2e8f0]">
            <tr className="bg-slate-50 text-xs text-gray-600 uppercase tracking-wide whitespace-nowrap">
              <th scope="col" className="sticky left-0 bg-slate-50 px-2 py-3 text-left">#</th>
              <SortHeader label="Name" {...sortProps('name')} className="sticky left-10 bg-slate-50 max-xl:border-r" />
              {scores.map(col => <SortHeader key={col.key} label={col.label} {...sortProps(col.key)} center />)}
              <SortHeader label="Division" {...sortProps('division')} />
              <SortHeader label="Team" {...sortProps('team')} />
              <th scope="col" className="px-2 py-3 text-left">Position</th>
              {/* On a wide screen this header sits in the card's rounded corner, so its focus ring follows it. */}
              <SortHeader label="Function" {...sortProps('function')} className="xl:[&>button]:rounded-tr-[11px]" />
            </tr>
          </thead>
          <tbody className="[&_td]:border-b [&_td]:border-gray-100 [&_td]:[overflow-wrap:anywhere]">
            {paginated.map((e, i) => (
              <tr key={e.id} className="bg-white hover:bg-gray-50 transition-colors">
                <td className="sticky left-0 bg-inherit px-2 py-3 text-gray-500">{(page - 1) * PAGE_SIZE + i + 1}</td>
                <td className="sticky left-10 bg-inherit px-2 py-3 font-medium text-gray-800 max-xl:border-r">{e.name}</td>
                {scores.map(col => (
                  <td key={col.key} className="px-2 py-3 text-center text-gray-600">{col.cell(e)}</td>
                ))}
                <td className="px-2 py-3 text-gray-500">{e.division}</td>
                <td className="px-2 py-3 text-gray-500">{e.team}</td>
                <td className="px-2 py-3 text-gray-500">{e.position || '—'}</td>
                <td className="px-2 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${e.isCore ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'}`}>
                    {e.isCore ? 'Core' : 'Support'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollTable>

      {/* Pagination */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>Page {page} of {totalPages}</span>
        <div className="flex gap-2">
          <button
            onClick={() => changePage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-gray-700 enabled:hover:bg-gray-50 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          >Prev</button>
          <button
            onClick={() => changePage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
            className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-gray-700 enabled:hover:bg-gray-50 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
          >Next</button>
        </div>
      </div>
      </>}
    </div>
  );
}
