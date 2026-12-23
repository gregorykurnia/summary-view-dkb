'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Icon, { type IconName } from '@/components/Icon';
import SummaryTab, { SummaryDetails } from '@/components/SummaryTab';
import DivisionTab from '@/components/DivisionTab';
import EmployeeTable from '@/components/EmployeeTable';
import GrowthSection from '@/components/GrowthSection';
import ScoreAnalysisTab from '@/components/ScoreAnalysisTab';
import PeriodTab from '@/components/PeriodTab';
import TalentMappingTab from '@/components/TalentMappingTab';
import YearSwitch from '@/components/YearSwitch';
import { fetchYear, YEARS, type Year, type YearResult } from '@/lib/years';

const TABS = ['Summary', 'Division Breakdown', 'Employee List', 'Score Analysis', 'Performance by Period', 'Talent Mapping'] as const;
type Tab = (typeof TABS)[number];

/** Each tab's icon, and the class its styles in app/styles hang on. */
const LOOK: Record<Tab, { icon: IconName; className: string }> = {
  Summary: { icon: 'summary', className: 't-summary' },
  'Division Breakdown': { icon: 'division', className: 't-division' },
  'Employee List': { icon: 'list', className: 't-employees' },
  'Score Analysis': { icon: 'scores', className: 't-scores' },
  'Performance by Period': { icon: 'calendar', className: 't-periods' },
  'Talent Mapping': { icon: 'talent', className: 't-talent' },
};

/** 2025's scores were recorded with everyone still in; 2026 gives people who resigned no year score. */
const LEAVERS_NOTE = 'Includes people who have since left.';
const NOTES_2025: Partial<Record<Tab, string>> = { Summary: LEAVERS_NOTE, 'Division Breakdown': LEAVERS_NOTE };

/** Scrolls the tab row, never the page, until the open tab is in sight. */
function showOpenTab(row: HTMLElement | null) {
  const tab = row?.querySelector<HTMLElement>('[aria-current]');
  if (!row || !tab) return;
  const r = row.getBoundingClientRect();
  const t = tab.getBoundingClientRect();
  if (t.left < r.left + 24 || t.right > r.right - 24) row.scrollLeft += t.left + t.width / 2 - (r.left + r.width / 2);
}

/** Says on which side the tab row has more, for the fade at its edge. */
function markMore(row: HTMLElement | null) {
  if (!row) return;
  const left = row.scrollLeft > 2;
  const right = row.scrollLeft + row.clientWidth < row.scrollWidth - 2;
  row.dataset.more = left && right ? 'both' : left ? 'left' : right ? 'right' : 'none';
}

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('Summary');
  /** The choice in the switch. It is kept while a tab without the switch is open. */
  const [chosenYear, setChosenYear] = useState<Year>(2026);
  const [results, setResults] = useState<Partial<Record<Year, YearResult>>>({});
  const requested = useRef(new Set<Year>());
  const nav = useRef<HTMLElement>(null);

  const hasSwitch = activeTab !== 'Talent Mapping';
  const year = hasSwitch ? chosenYear : 2026;
  const result = results[year] ?? { status: 'loading' };

  const load = useCallback((y: Year) => {
    if (requested.current.has(y)) return;
    requested.current.add(y);
    const set = (r: YearResult) => setResults(all => ({ ...all, [y]: r }));
    set({ status: 'loading' });
    fetchYear(y).then(
      employees => set({ status: 'ready', employees }),
      () => {
        requested.current.delete(y);
        set({ status: 'error' });
      },
    );
  }, []);

  // A year is fetched the first time it is shown; after a failure, only by Try again.
  // Score Analysis compares the two years, so it always needs both.
  useEffect(() => {
    if (!results[year]) load(year);
    if (activeTab === 'Score Analysis') YEARS.forEach(y => { if (!results[y]) load(y); });
  }, [activeTab, year, results, load]);

  useEffect(() => showOpenTab(nav.current), [activeTab]);
  useEffect(() => {
    const observer = new ResizeObserver(() => markMore(nav.current));
    observer.observe(nav.current!);
    return () => observer.disconnect();
  }, []);

  function openTab(tab: Tab) {
    setActiveTab(tab);
    window.scrollTo(0, 0);
  }

  const status = result.status === 'loading' ? (
    <div role="status" className="state">Loading {year} results…</div>
  ) : result.status === 'error' ? (
    <div role="alert" className="panel state">
      <p><b>The {year} results didn’t load</b>Check your connection, then try again.</p>
      <button type="button" onClick={() => load(year)}>Try again</button>
    </div>
  ) : null;
  const employees = result.status === 'ready' ? result.employees : undefined;

  return (
    <>
      {/* The name scrolls away, the tabs stay. */}
      <header className="masthead">
        <div className="wrap">
          <div className="brand">
            <div>
              <h1>DELAMIBRANDS</h1>
              <p>Performance Appraisal {year} · <span>Year End Recap</span></p>
            </div>
            <div className="logo">
              <Image src="/deus-logo.jpeg" alt="DEUS Human Capital and Business Solutions" width={52} height={52} />
            </div>
          </div>
          <nav
            ref={nav}
            onScroll={e => markMore(e.currentTarget)}
            // Tabbing past the tabs scrolls their row on narrow screens. On leaving it, bring the open tab back.
            onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) showOpenTab(e.currentTarget); }}
          >
            {TABS.map(tab => (
              <button key={tab} type="button" aria-current={activeTab === tab ? 'page' : undefined} onClick={() => openTab(tab)}>
                <Icon name={LOOK[tab].icon} />
                <span className="tab-name" data-name={tab}>{tab}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className={`wrap ${LOOK[activeTab].className}`}>
        {hasSwitch && (
          <div className="context">
            <YearSwitch year={chosenYear} onChange={setChosenYear} />
            {employees && year === 2025 && NOTES_2025[activeTab] && <p className="about-year">{NOTES_2025[activeTab]}</p>}
            {activeTab === 'Summary' && <SummaryDetails year={year} />}
          </div>
        )}
        {activeTab === 'Talent Mapping' && <TalentMappingTab />}
        {activeTab === 'Score Analysis' && (
          <div className="report">
            {/* Outside the chosen year's content, so changing or losing that year leaves the comparison alone. */}
            <GrowthSection from={results[2025]} to={results[2026]} onRetry={load} />
            {employees ? <ScoreAnalysisTab key={year} employees={employees} year={year} /> : status}
          </div>
        )}
        {/* Keep list controls mounted while another year's results load or retry. */}
        {activeTab === 'Employee List' && <>{status}<EmployeeTable employees={employees} year={year} /></>}
        {activeTab === 'Summary' && (employees ? <SummaryTab key={year} employees={employees} year={year} /> : status)}
        {activeTab === 'Division Breakdown' && (employees ? <DivisionTab key={year} employees={employees} year={year} /> : status)}
        {activeTab === 'Performance by Period' && (employees ? <PeriodTab key={year} employees={employees} year={year} /> : status)}
      </main>
    </>
  );
}
