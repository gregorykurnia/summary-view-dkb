'use client';

import { useEffect, useMemo, useState } from 'react';
import { gradeClass } from './GradeBadge';
import Icon from './Icon';
import type { Grade } from '@/lib/grades';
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

/** The client's names for the four boxes, as in their talent mapping sheet. They borrow four grade colours. */
const BOXES: Record<Box, { skill: Level; will: Level; colour: Grade }> = {
  Guide: { skill: 'Low', will: 'High', colour: 'A' },
  Empower: { skill: 'High', will: 'High', colour: 'B' },
  Direct: { skill: 'Low', will: 'Low', colour: 'D' },
  Motivate: { skill: 'High', will: 'Low', colour: 'C' },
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
    <div>
      <p>{label}</p>
      <div role="group" aria-label={label} className="switch">
        {options.map(o => (
          <button key={o} type="button" aria-pressed={value === o} onClick={() => onChange(o)}>{o}</button>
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

  if (result === 'loading') return <div role="status" className="state">Loading talent mapping…</div>;
  if (result === 'error') {
    return (
      <div role="alert" className="panel state">
        <p><b>Talent Mapping didn’t load</b>Check your connection, then try again.</p>
        <button type="button" onClick={() => setResult('loading')}>Try again</button>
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
    <>
      <div className="context filters">
        <Segmented label="Semester" value={semester} options={['S1', 'S2'] as const} onChange={s => changeScope(s, fn)} />
        <Segmented label="Function" value={fn} options={['All', 'Core', 'Supporting'] as const} onChange={f => changeScope(semester, f)} />
        <label className="by-div">
          <span>Division</span>
          <span className="field">
            <select value={division} onChange={e => setDivision(e.target.value)}>
              <option value="All">All divisions</option>
              {divisions.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <Icon name="down" />
          </span>
        </label>
      </div>

      <div className="report">
        <section className="panel talent">
          <div className="title">
            <h2>Talent Mapping {semester} 2026</h2>
            <p className="mapped"><strong>{counts.mapped}</strong> mapped</p>
            <p className="subtitle">
              {counts.mapped > 0
                ? 'Skill and Will as rated by each employee’s manager. Choose a box to see who is in it.'
                : counts.notMapped > 0
                  ? `No Skill/Will ratings in ${semester}. Select “${counts.notMapped} not mapped” below to see the list.`
                  : 'No employees match these filters.'}
            </p>
          </div>

          <div className="matrix">
            <div className="vertical"><strong>Will ↑</strong><span>High</span><span>Low</span></div>
            {GRID.map(name => {
              const active = selected === name;
              return (
                <button key={name} type="button" aria-pressed={active} onClick={() => toggle(name)} className={`quadrant ${gradeClass(BOXES[name].colour)}`}>
                  <span className="action">{name} <Icon name={active ? 'check' : 'down'} /></span>
                  <span className="description">{BOXES[name].skill} Skill · {BOXES[name].will} Will</span>
                  <span className="share"><strong>{counts.boxes[name]}</strong> {pct(counts.boxes[name])}%</span>
                </button>
              );
            })}
            <span className="horizontal">Low</span>
            <span className="horizontal">High</span>
            <strong className="skill">Skill →</strong>
          </div>

          {counts.notMapped > 0 && (
            <button type="button" className="unmapped" aria-expanded={selected === 'Not mapped'} onClick={() => toggle('Not mapped')}>
              <span><strong>{counts.notMapped} not mapped</strong> · No Skill/Will rating in&nbsp;{semester}</span>
              <Icon name="down" />
            </button>
          )}
        </section>

        {/* People in the chosen box */}
        {selected && (
          <section className="panel people">
            <div className="people-title">
              <h2>{selected} <span>· {people.length} {people.length === 1 ? 'employee' : 'employees'} · {semester}</span></h2>
              <button type="button" onClick={() => setSelected(null)}>Close</button>
            </div>
            {people.length === 0 ? (
              <p className="state">Nobody in this box for the current filters.</p>
            ) : (
              // The roles keep it a table for screen readers where a phone lays the rows out as cards.
              <table role="table" aria-label={`${selected}, ${semester}`}>
                <thead role="rowgroup">
                  <tr role="row">
                    {['Name', 'Division', 'Team', 'Function'].map(h => <th key={h} scope="col" role="columnheader">{h}</th>)}
                  </tr>
                </thead>
                <tbody role="rowgroup">
                  {people.map(p => (
                    <tr key={p.nik} role="row">
                      <td role="cell" className="c-name">{p.name}</td>
                      <td role="cell" className="c-div">{p.division}</td>
                      <td role="cell" className="c-team">{p.team}</td>
                      <td role="cell" className="c-func"><span className={`func ${p.isCore ? 'core' : 'support'}`}>{p.isCore ? 'Core' : 'Supporting'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        )}
      </div>
    </>
  );
}
