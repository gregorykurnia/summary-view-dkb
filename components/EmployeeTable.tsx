'use client';

import { useState, useMemo } from 'react';
import GradeBadge, { gradeColor } from './GradeBadge';
import type { Grade } from '@/lib/parseExcel';

interface EmployeeRow {
  username: string;
  name: string;
  division: string;
  department: string;
  position: string;
  finalScore: number | null;
  kpiScore: number | null;
  competencyScore: number | null;
  grade: Grade;
  isCore: boolean;
}

type SortKey = 'name' | 'finalScore' | 'division' | 'department' | 'kpiScore' | 'competencyScore' | 'grade' | 'function';

const PAGE_SIZE = 20;
const GRADES: (Grade | 'All')[] = ['All', 'S', 'A', 'B', 'C', 'D', 'Not Eligible', '-'];
const GRADE_RANK: Record<Grade, number> = { S: 5, A: 4, B: 3, C: 2, D: 1, 'Not Eligible': 0, '-': -1 };
const FUNCTIONS = ['All', 'Core', 'Support'] as const;

export default function EmployeeTable({ employees }: { employees: EmployeeRow[] }) {
  const [search, setSearch] = useState('');
  const [divFilter, setDivFilter] = useState('All');
  const [gradeFilter, setGradeFilter] = useState<Grade | 'All'>('All');
  const [functionFilter, setFunctionFilter] = useState<(typeof FUNCTIONS)[number]>('All');
  const [sortKey, setSortKey] = useState<SortKey>('finalScore');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);

  const divisions = useMemo(() => ['All', ...Array.from(new Set(employees.map(e => e.division))).sort()], [employees]);

  const filtered = useMemo(() => {
    let list = employees;
    if (search) list = list.filter(e => e.name.toLowerCase().includes(search.toLowerCase()));
    if (divFilter !== 'All') list = list.filter(e => e.division === divFilter);
    if (gradeFilter !== 'All') list = list.filter(e => e.grade === gradeFilter);
    if (functionFilter !== 'All') list = list.filter(e => (e.isCore ? 'Core' : 'Support') === functionFilter);

    list = [...list].sort((a, b) => {
      let av: string | number, bv: string | number;
      if (sortKey === 'name') { av = a.name; bv = b.name; }
      else if (sortKey === 'division') { av = a.division; bv = b.division; }
      else if (sortKey === 'department') { av = a.department; bv = b.department; }
      else if (sortKey === 'kpiScore') { av = a.kpiScore ?? -1; bv = b.kpiScore ?? -1; }
      else if (sortKey === 'competencyScore') { av = a.competencyScore ?? -1; bv = b.competencyScore ?? -1; }
      else if (sortKey === 'grade') { av = GRADE_RANK[a.grade]; bv = GRADE_RANK[b.grade]; }
      else if (sortKey === 'function') { av = a.isCore ? 1 : 0; bv = b.isCore ? 1 : 0; }
      else { av = a.finalScore ?? -1; bv = b.finalScore ?? -1; }
      if (av < bv) return sortAsc ? -1 : 1;
      if (av > bv) return sortAsc ? 1 : -1;
      return 0;
    });
    return list;
  }, [employees, search, divFilter, gradeFilter, functionFilter, sortKey, sortAsc]);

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
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
          value={divFilter}
          onChange={e => { setDivFilter(e.target.value); setPage(1); }}
        >
          {divisions.map(d => <option key={d} value={d}>{d === 'All' ? 'All Divisions' : d}</option>)}
        </select>
        <select
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-32 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
          value={gradeFilter}
          onChange={e => { setGradeFilter(e.target.value as Grade | 'All'); setPage(1); }}
        >
          {GRADES.map(g => <option key={g} value={g}>{g === 'All' ? 'All Grades' : g}</option>)}
        </select>
        <select
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-36 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
          value={functionFilter}
          onChange={e => { setFunctionFilter(e.target.value as (typeof FUNCTIONS)[number]); setPage(1); }}
        >
          {FUNCTIONS.map(f => <option key={f} value={f}>{f === 'All' ? 'All Functions' : f}</option>)}
        </select>
        <span className="ml-auto self-center text-sm text-gray-400">
          {filtered.length} of {employees.length} employees
        </span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm text-gray-700">
          <thead>
            <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wide">
              <th className="px-4 py-3 text-left w-8">#</th>
              <th className="px-4 py-3 text-left cursor-pointer hover:text-gray-600" onClick={() => toggleSort('name')}>
                Name <SortIcon k="name" />
              </th>
              <th className="px-4 py-3 text-left cursor-pointer hover:text-gray-600" onClick={() => toggleSort('division')}>
                Division <SortIcon k="division" />
              </th>
              <th className="px-4 py-3 text-left cursor-pointer hover:text-gray-600" onClick={() => toggleSort('department')}>
                Department <SortIcon k="department" />
              </th>
              <th className="px-4 py-3 text-left">Position</th>
              <th className="px-4 py-3 text-left cursor-pointer hover:text-gray-600" onClick={() => toggleSort('function')}>
                Function <SortIcon k="function" />
              </th>
              <th className="px-4 py-3 text-right cursor-pointer hover:text-gray-600" onClick={() => toggleSort('finalScore')}>
                Final Score <SortIcon k="finalScore" />
              </th>
              <th className="px-4 py-3 text-right cursor-pointer hover:text-gray-600" onClick={() => toggleSort('kpiScore')}>
                KPI <SortIcon k="kpiScore" />
              </th>
              <th className="px-4 py-3 text-right cursor-pointer hover:text-gray-600" onClick={() => toggleSort('competencyScore')}>
                Competency <SortIcon k="competencyScore" />
              </th>
              <th className="px-4 py-3 text-left cursor-pointer hover:text-gray-600" onClick={() => toggleSort('grade')}>
                Grade <SortIcon k="grade" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {paginated.map((e, i) => (
              <tr key={e.username} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 text-gray-400">{(page - 1) * PAGE_SIZE + i + 1}</td>
                <td className="px-4 py-3 font-medium text-gray-800">{e.name}</td>
                <td className="px-4 py-3 text-gray-500">{e.division}</td>
                <td className="px-4 py-3 text-gray-500 max-w-[180px] truncate">{e.department}</td>
                <td className="px-4 py-3 text-gray-500 max-w-[200px] truncate">{e.position}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${e.isCore ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'}`}>
                    {e.isCore ? 'Core' : 'Support'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-bold" style={{ color: gradeColor(e.grade) }}>
                  {e.finalScore !== null ? e.finalScore.toFixed(2) : '—'}
                </td>
                <td className="px-4 py-3 text-right text-gray-500">
                  {e.kpiScore !== null ? e.kpiScore.toFixed(2) : '—'}
                </td>
                <td className="px-4 py-3 text-right text-gray-500">
                  {e.competencyScore !== null ? e.competencyScore.toFixed(2) : '—'}
                </td>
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
    </div>
  );
}
