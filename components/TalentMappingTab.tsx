'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Level, Semester, TalentRow } from '@/lib/talent2026';
import { requestTalent, type TalentResult } from '@/lib/talent-request';

type Box = 'Empower' | 'Guide' | 'Motivate' | 'Direct';
type Selection = Box | 'Not mapped' | null;
type FunctionFilter = 'All' | 'Core' | 'Supporting';

function inScope(row: TalentRow, semester: Semester, fn: FunctionFilter) {
  return row.semester === semester && (fn === 'All' || row.isCore === (fn === 'Core'));
}

// Keep one spelling across semesters so a case-only difference doesn't reset the filter.
function normalizeDivisions(rows: TalentRow[]) {
  const labels = new Map<string, string>();
  return rows.map(row => {
    const label = row.division?.trim() ?? '';
    const key = label.toLowerCase();
    const division = labels.get(key) ?? label;
    labels.set(key, division);
    return division === row.division ? row : { ...row, division };
  });
}

/** The client's names for the four boxes, as in their talent mapping sheet. */
const BOXES: Record<Box, { skill: Level; will: Level; tint: string; ring: string; text: string; dot: string }> = {
  Guide: { skill: 'Low', will: 'High', tint: 'bg-emerald-50', ring: 'ring-emerald-500', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  Empower: { skill: 'High', will: 'High', tint: 'bg-sky-50', ring: 'ring-sky-500', text: 'text-sky-700', dot: 'bg-sky-500' },
  Direct: { skill: 'Low', will: 'Low', tint: 'bg-rose-50', ring: 'ring-rose-500', text: 'text-rose-700', dot: 'bg-rose-500' },
  Motivate: { skill: 'High', will: 'Low', tint: 'bg-amber-50', ring: 'ring-amber-500', text: 'text-amber-700', dot: 'bg-amber-500' },
};
/** Grid order: Will goes up, Skill goes right. */
const GRID: Box[] = ['Guide', 'Empower', 'Direct', 'Motivate'];

function boxOf(r: TalentRow): Box | null {
  if (!r.skill || !r.will) return null;
  if (r.will === 'High') return r.skill === 'High' ? 'Empower' : 'Guide';
  return r.skill === 'High' ? 'Motivate' : 'Direct';
}

function Segmented<T extends string>({ value, options, onChange, label }: {
  value: T; options: readonly T[]; onChange: (v: T) => void; label: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-gray-500">{label}</span>
      <div role="group" aria-label={label} className="inline-flex rounded-lg bg-gray-100 p-0.5">
        {options.map(o => (
          <button
            key={o}
            type="button"
            aria-pressed={value === o}
            onClick={() => onChange(o)}
            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
              value === o ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function TalentMappingTab() {
  const [result, setResult] = useState<TalentResult>('loading');

  useEffect(() => {
    if (result === 'loading') return requestTalent(setResult);
  }, [result]);

  if (result === 'loading') {
    return <div role="status" className="flex min-h-64 items-center justify-center text-sm text-gray-500">Loading talent mapping…</div>;
  }
  if (result === 'error') {
    return (
      <div role="alert" className="flex flex-col items-center gap-4 rounded-xl border border-gray-100 bg-white px-4 py-8 text-center shadow-sm sm:py-10">
        <div>
          <p className="text-base font-semibold text-gray-900">Talent Mapping didn’t load</p>
          <p className="mt-1 text-sm text-gray-600">Check your connection, then try again.</p>
        </div>
        <button
          type="button"
          onClick={() => setResult('loading')}
          className="min-h-11 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          Try again
        </button>
      </div>
    );
  }
  return <TalentMapping rows={normalizeDivisions(result)} />;
}

function TalentMapping({ rows }: { rows: TalentRow[] }) {
  const [semester, setSemester] = useState<Semester>('S2');
  const [fn, setFn] = useState<FunctionFilter>('All');
  const [division, setDivision] = useState('All');
  const [selected, setSelected] = useState<Selection>(null);

  const scoped = useMemo(
    () => rows.filter(r => inScope(r, semester, fn)),
    [rows, semester, fn],
  );

  const divisions = useMemo(
    () => Array.from(new Set(scoped.map(r => r.division).filter(Boolean))).sort(),
    [scoped],
  );

  function changeScope(nextSemester: Semester, nextFn: FunctionFilter) {
    setSemester(nextSemester);
    setFn(nextFn);
    if (division !== 'All' && !rows.some(r => r.division === division && inScope(r, nextSemester, nextFn))) {
      setDivision('All');
    }
  }

  const filtered = useMemo(
    () => division === 'All' ? scoped : scoped.filter(r => r.division === division),
    [scoped, division],
  );

  const counts = useMemo(() => {
    const c: Record<Box, number> = { Empower: 0, Guide: 0, Motivate: 0, Direct: 0 };
    let notMapped = 0;
    for (const r of filtered) {
      const b = boxOf(r);
      if (b) c[b]++;
      else notMapped++;
    }
    return { boxes: c, notMapped, mapped: filtered.length - notMapped };
  }, [filtered]);

  const people = useMemo(() => {
    if (!selected) return [];
    return filtered
      .filter(r => (selected === 'Not mapped' ? boxOf(r) === null : boxOf(r) === selected))
      .sort((a, b) => a.division.localeCompare(b.division) || a.name.localeCompare(b.name));
  }, [filtered, selected]);

  const pct = (n: number) => (counts.mapped ? Math.round((n / counts.mapped) * 100) : 0);
  const toggle = (s: Selection) => setSelected(cur => (cur === s ? null : s));

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-wrap items-start gap-3 sm:gap-4">
        <Segmented label="Semester" value={semester} options={['S1', 'S2'] as const} onChange={s => changeScope(s, fn)} />
        <Segmented label="Function" value={fn} options={['All', 'Core', 'Supporting'] as const} onChange={f => changeScope(semester, f)} />
        <label className="flex flex-col gap-1 min-w-[min(100%,22rem)] flex-1 lg:flex-none">
          <span className="text-xs font-medium text-gray-500">Division</span>
          <select
            value={division}
            onChange={e => setDivision(e.target.value)}
            className="min-h-9 rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs leading-5 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:text-sm lg:px-3"
          >
            <option value="All">All divisions</option>
            {divisions.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
      </div>

      {/* Grid */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3 sm:mb-5">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Talent Mapping {semester} 2026</h2>
            <p className="text-xs text-gray-500">
              {counts.mapped > 0
                ? 'Skill and Will as rated by each employee’s manager. Choose a box to see who is in it.'
                : counts.notMapped > 0
                  ? `No Skill/Will ratings in ${semester}. Select “${counts.notMapped} not mapped” below to see the list.`
                  : 'No employees match these filters.'}
            </p>
          </div>
          <p className="text-sm text-gray-500">
            <span className="font-semibold text-gray-900">{counts.mapped}</span> mapped
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
        <p className="text-xs font-medium text-gray-500 mb-2">Will ↑</p>
        <div className="flex gap-2 sm:gap-3">
          {/* Will axis */}
          <div className="flex flex-col items-center w-4 shrink-0">
            {['High', 'Low'].map(l => (
              <div key={l} className="flex-1 flex items-center justify-center">
                <span className="text-[11px] text-gray-600 [writing-mode:vertical-rl] rotate-180">{l}</span>
              </div>
            ))}
            <span className="h-10" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {GRID.map(name => {
                const b = BOXES[name];
                const active = selected === name;
                return (
                  <button
                    key={name}
                    onClick={() => toggle(name)}
                    aria-pressed={active}
                    className={`${b.tint} text-left rounded-xl p-3 sm:p-5 min-h-28 sm:min-h-[168px] flex flex-col justify-between transition-shadow hover:shadow-md ${
                      active ? `ring-2 ${b.ring}` : 'ring-1 ring-black/5'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${b.dot}`} />
                        <span className={`text-sm sm:text-base font-semibold ${b.text}`}>{name}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] sm:text-xs text-gray-500">{b.skill} Skill · {b.will} Will</p>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl sm:text-4xl font-bold text-gray-900 tabular-nums">{counts.boxes[name]}</span>
                      <span className="text-sm text-gray-500 tabular-nums">{pct(counts.boxes[name])}%</span>
                    </div>
                  </button>
                );
              })}
            </div>
            {/* Skill axis */}
            <div className="grid grid-cols-2 mt-2 text-[11px] text-gray-600 text-center">
              <span>Low</span>
              <span>High</span>
            </div>
            <p className="text-center text-xs font-medium text-gray-500 mt-1">Skill →</p>
          </div>
        </div>
        </div>

        {counts.notMapped > 0 && (
          <button
            onClick={() => toggle('Not mapped')}
            aria-pressed={selected === 'Not mapped'}
            className={`mt-3 sm:mt-5 flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-3 text-left text-sm text-blue-700 transition-colors hover:bg-blue-100 sm:px-4 ${
              selected === 'Not mapped' ? 'border-blue-500 bg-blue-100' : 'border-blue-200 bg-blue-50'
            }`}
          >
            <span>
              <span className="font-semibold">{counts.notMapped} not mapped</span>
              <span className="text-gray-600"> · No Skill/Will rating in {semester}</span>
            </span>
            <svg aria-hidden="true" viewBox="0 0 20 20" className={`h-5 w-5 shrink-0 ${selected === 'Not mapped' ? 'rotate-180' : ''}`}>
              <path d="m5 8 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </section>

      {/* People in the chosen box */}
      {selected && (
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-gray-900">
              {selected} <span className="font-normal text-gray-400">· {people.length} {people.length === 1 ? 'employee' : 'employees'} · {semester}</span>
            </h3>
            <button onClick={() => setSelected(null)} className="text-xs text-gray-500 hover:text-gray-800">Close</button>
          </div>
          {people.length === 0 ? (
            <p className="px-6 py-8 text-sm text-gray-400 text-center">Nobody in this box for the current filters.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500">
                  <tr>
                    <th className="text-left font-medium px-4 sm:px-6 py-2">Name</th>
                    <th className="text-left font-medium px-4 py-2">Division</th>
                    <th className="text-left font-medium px-4 py-2 hidden sm:table-cell">Team</th>
                    <th className="text-left font-medium px-4 py-2 hidden sm:table-cell">Function</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {people.map(p => (
                    <tr key={p.nik} className="hover:bg-gray-50">
                      <td className="px-4 sm:px-6 py-2.5 text-gray-900">{p.name}</td>
                      <td className="px-4 py-2.5 text-gray-600">{p.division}</td>
                      <td className="px-4 py-2.5 text-gray-600 hidden sm:table-cell">{p.team}</td>
                      <td className="px-4 py-2.5 text-gray-600 hidden sm:table-cell">{p.isCore ? 'Core' : 'Supporting'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
