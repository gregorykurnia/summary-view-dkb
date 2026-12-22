'use client';

import { useState, useMemo } from 'react';
import GradeBadge, { gradeColor } from './GradeBadge';
import { formatScore, scoreGrade, type Grade } from '@/lib/grades';
import type { Employee } from '@/lib/pa2026';

type SortKey = 'name' | 'division' | 'team' | 'function' | 's1' | 's2' | 'year' | 'grade' | 'period' | 'periodGrade';

const PAGE_SIZE = 20;
const GRADES: (Grade | 'All')[] = ['All', 'S', 'A', 'B', 'C', 'D', 'Partial', 'Resigned'];
const GRADE_RANK: Record<Grade, number> = { S: 5, A: 4, B: 3, C: 2, D: 1, Partial: 0, Resigned: -1 };
const fmt = (n: number | null) => (n !== null ? formatScore(n) : '—');
const FUNCTIONS = ['All', 'Core', 'Support'] as const;

/** Which score the Grade filter and Grade column use. Q1–Q3 are Core quarter KPI scores. */
const PERIODS = ['Year', 'S1', 'S2', 'Q1', 'Q2', 'Q3'] as const;
type Period = (typeof PERIODS)[number];
const PERIOD_LABEL: Record<Period, string> = {
  Year: 'Year 2026', S1: 'S1', S2: 'S2', Q1: 'Q1 (Core)', Q2: 'Q2 (Core)', Q3: 'Q3 (Core)',
};
const QUARTER_KEY = { Q1: 'q1', Q2: 'q2', Q3: 'q3' } as const;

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

export default function EmployeeTable({ employees }: { employees: Employee[] }) {
  const [search, setSearch] = useState('');
  const [divFilter, setDivFilter] = useState('All');
  const [gradeFilter, setGradeFilter] = useState<Grade | 'All'>('All');
  const [functionFilter, setFunctionFilter] = useState<(typeof FUNCTIONS)[number]>('All');
  const [period, setPeriod] = useState<Period>('Year');
  const [sortKey, setSortKey] = useState<SortKey>('year');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);

  const divisions = useMemo(() => ['All', ...Array.from(new Set(employees.map(e => e.division))).sort()], [employees]);

  /** Everyone the search, division and function filters leave, before the period and grade are looked at. */
  const people = useMemo(() => {
    let list = employees;
    if (search) list = list.filter(e => e.name.toLowerCase().includes(search.toLowerCase()));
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
      else if (sortKey === 'function') { av = a.isCore ? 1 : 0; bv = b.isCore ? 1 : 0; }
      else { av = a.year ?? -99; bv = b.year ?? -99; }
      if (av < bv) return sortAsc ? -1 : 1;
      if (av > bv) return sortAsc ? 1 : -1;
      return 0;
    });
  }, [scored, gradeFilter, period, sortKey, sortAsc]);

  const isQuarter = period === 'Q1' || period === 'Q2' || period === 'Q3';
  const gradeOptions = period === 'Year' ? GRADES : GRADES.filter(g => g !== 'Partial' && g !== 'Resigned');

  function changePeriod(p: Period) {
    setPeriod(p);
    if (p !== 'Year' && (gradeFilter === 'Partial' || gradeFilter === 'Resigned')) setGradeFilter('All');
    if (sortKey === 'period' && !(p === 'Q1' || p === 'Q2' || p === 'Q3')) setSortKey('year');
    if (sortKey === 'periodGrade' && p === 'Year') setSortKey('grade');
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
  }

  function SortIcon({ k }: { k: SortKey }) {
    if (sortKey !== k) return <span className="ml-1 text-gray-300">↕</span>;
    return <span className="ml-1 text-blue-500">{sortAsc ? '↑' : '↓'}</span>;
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-wrap gap-3">
        <input
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-56 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
          placeholder="Search by name..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
        />
        <select
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm max-w-full text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
          value={divFilter}
          onChange={e => { setDivFilter(e.target.value); setPage(1); }}
        >
          {divisions.map(d => <option key={d} value={d}>{d === 'All' ? 'All Divisions' : d}</option>)}
        </select>
        <select
          aria-label="Grade period"
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-48 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
          value={period}
          onChange={e => changePeriod(e.target.value as Period)}
        >
          {PERIODS.map(p => <option key={p} value={p}>Grade by {PERIOD_LABEL[p]}</option>)}
        </select>
        <select
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-36 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
          value={gradeFilter}
          onChange={e => { setGradeFilter(e.target.value as Grade | 'All'); setPage(1); }}
        >
          {gradeOptions.map(g => <option key={g} value={g}>{g === 'All' ? 'All Grades' : g === 'Partial' ? 'Partial Data' : g}</option>)}
        </select>
        <select
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-36 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
          value={functionFilter}
          onChange={e => { setFunctionFilter(e.target.value as (typeof FUNCTIONS)[number]); setPage(1); }}
        >
          {FUNCTIONS.map(f => <option key={f} value={f}>{f === 'All' ? 'All Functions' : f}</option>)}
        </select>
        <span className="ml-auto self-center text-sm text-gray-400">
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
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm text-gray-700">
          <thead>
            <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wide whitespace-nowrap">
              <th className="px-4 py-3 text-left w-8">#</th>
              <th className="px-4 py-3 text-left cursor-pointer hover:text-gray-600" onClick={() => toggleSort('name')}>
                Name <SortIcon k="name" />
              </th>
              <th className="px-4 py-3 text-left cursor-pointer hover:text-gray-600" onClick={() => toggleSort('division')}>
                Division <SortIcon k="division" />
              </th>
              <th className="px-4 py-3 text-left cursor-pointer hover:text-gray-600" onClick={() => toggleSort('team')}>
                Team <SortIcon k="team" />
              </th>
              <th className="px-4 py-3 text-left">Position</th>
              <th className="px-4 py-3 text-left cursor-pointer hover:text-gray-600" onClick={() => toggleSort('function')}>
                Function <SortIcon k="function" />
              </th>
              <th className="px-4 py-3 text-right cursor-pointer hover:text-gray-600" onClick={() => toggleSort('s1')}>
                S1 <SortIcon k="s1" />
              </th>
              <th className="px-4 py-3 text-right cursor-pointer hover:text-gray-600" onClick={() => toggleSort('s2')}>
                S2 <SortIcon k="s2" />
              </th>
              <th className="px-4 py-3 text-right cursor-pointer hover:text-gray-600" onClick={() => toggleSort('year')}>
                2026 <SortIcon k="year" />
              </th>
              {isQuarter && (
                <th className="px-4 py-3 text-right cursor-pointer hover:text-gray-600" onClick={() => toggleSort('period')}>
                  {period} <SortIcon k="period" />
                </th>
              )}
              {period !== 'Year' && (
                <th className="px-4 py-3 text-left cursor-pointer hover:text-gray-600" onClick={() => toggleSort('periodGrade')}>
                  Grade {period} <SortIcon k="periodGrade" />
                </th>
              )}
              <th className="px-4 py-3 text-left cursor-pointer hover:text-gray-600" onClick={() => toggleSort('grade')}>
                Grade 2026 <SortIcon k="grade" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {paginated.map((e, i) => (
              <tr key={e.nik} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 text-gray-400">{(page - 1) * PAGE_SIZE + i + 1}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{e.name}</td>
                <td className="px-4 py-3 text-gray-500">{e.division}</td>
                <td className="px-4 py-3 text-gray-500 max-w-[180px]">{e.team}</td>
                <td className="px-4 py-3 text-gray-500 max-w-[200px]">{e.position}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${e.isCore ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'}`}>
                    {e.isCore ? 'Core' : 'Support'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right text-gray-500">{fmt(e.s1)}</td>
                <td className="px-4 py-3 text-right text-gray-500">{fmt(e.s2)}</td>
                <td className="px-4 py-3 text-right font-bold" style={{ color: gradeColor(e.grade) }}>{fmt(e.year)}</td>
                {isQuarter && <td className="px-4 py-3 text-right text-gray-500">{fmt(periodScore(e, period))}</td>}
                {period !== 'Year' && (
                  <td className="px-4 py-3">
                    {(() => {
                      const g = periodGrade(e, period);
                      return g ? <GradeBadge grade={g} short /> : <span className="text-gray-300">—</span>;
                    })()}
                  </td>
                )}
                <td className="px-4 py-3"><GradeBadge grade={e.grade} short /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>Page {page} of {totalPages}</span>
        <div className="flex gap-2">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
          >Prev</button>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-3 py-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
          >Next</button>
        </div>
      </div>
      </>}
    </div>
  );
}
