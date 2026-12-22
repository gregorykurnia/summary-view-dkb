'use client';

import { Fragment, useCallback, useEffect, useRef, useState, type FocusEvent } from 'react';
import Image from 'next/image';
import SummaryTab from '@/components/SummaryTab';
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

/** 2025's scores were recorded with everyone still in; 2026 gives people who resigned no year score. */
const LEAVERS_NOTE = 'Includes people who have since left.';
const NOTES_2025: Partial<Record<Tab, string>> = { Summary: LEAVERS_NOTE, 'Division Breakdown': LEAVERS_NOTE };

/** Tabbing past the tabs scrolls their row on narrow screens. On leaving it, bring the open tab back into view. */
function showActiveTab(e: FocusEvent<HTMLElement>) {
  if (e.currentTarget.contains(e.relatedTarget)) return;
  const row = e.currentTarget.parentElement;
  const tab = e.currentTarget.querySelector('[aria-current]');
  if (!row || !tab) return;
  const r = row.getBoundingClientRect();
  const t = tab.getBoundingClientRect();
  if (t.left < r.left) row.scrollLeft += t.left - r.left - 16;
  else if (t.right > r.right) row.scrollLeft += t.right - r.right + 16;
}

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('Summary');
  /** The choice in the switch. It is kept while a tab without the switch is open. */
  const [chosenYear, setChosenYear] = useState<Year>(2026);
  const [results, setResults] = useState<Partial<Record<Year, YearResult>>>({});
  const requested = useRef(new Set<Year>());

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

  return (
    <>
      {/* Dashboard */}
      <div className="min-h-screen bg-[#F8FAFC]">
        {/* Header */}
        {/* Cover the hairline above a sticky header at fractional scroll positions. */}
        <header className="bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm before:absolute before:inset-x-0 before:-top-px before:h-px before:bg-white">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-xl font-bold text-gray-900 tracking-tight">DELAMIBRANDS</span>
                <span className="text-xs text-gray-500 sm:text-sm">
                  Performance Appraisal {year} · <span className="whitespace-nowrap">Year End Recap</span>
                </span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-px h-10 bg-gray-200" />
                <Image
                  src="/deus-logo.jpeg"
                  alt="DEUS Human Capital and Business Solutions"
                  width={52}
                  height={52}
                  className="rounded-lg"
                />
              </div>
            </div>
            {/* Tabs */}
            <div className="mt-3 -mb-4 -mx-4 sm:-mx-6 overflow-x-auto scroll-px-4 sm:scroll-px-6 no-scrollbar">
              <nav className="flex gap-0 px-4 sm:px-6 w-max min-w-full" onBlur={showActiveTab}>
                {TABS.map(tab => (
                  <button
                    key={tab}
                    aria-current={activeTab === tab ? 'page' : undefined}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                      activeTab === tab
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-200'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6">
          {hasSwitch && (
            <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
              <YearSwitch year={chosenYear} onChange={setChosenYear} />
              {year === 2025 && result.status === 'ready' && NOTES_2025[activeTab] && (
                <p className="text-sm text-gray-600">{NOTES_2025[activeTab]}</p>
              )}
            </div>
          )}
          {/* Outside the chosen year's content, so changing or losing that year leaves the comparison alone. */}
          {activeTab === 'Score Analysis' && (
            <div className="mb-6">
              <GrowthSection from={results[2025]} to={results[2026]} onRetry={load} />
            </div>
          )}
          {activeTab === 'Talent Mapping' ? (
            <TalentMappingTab />
          ) : result.status === 'loading' ? (
            <div role="status" className="flex h-64 items-center justify-center text-sm text-gray-500">
              Loading {year} results…
            </div>
          ) : result.status === 'error' ? (
            <div role="alert" className="flex h-64 flex-col items-center justify-center gap-4 rounded-xl border border-gray-100 bg-white p-6 text-center shadow-sm">
              <div>
                <p className="text-base font-semibold text-gray-900">The {year} results didn’t load</p>
                <p className="mt-1 text-sm text-gray-600">Check your connection, then try again.</p>
              </div>
              <button
                type="button"
                onClick={() => load(year)}
                className="h-10 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                Try again
              </button>
            </div>
          ) : (
            <Fragment key={year}>
              {activeTab === 'Summary' && <SummaryTab employees={result.employees} year={year} />}
              {activeTab === 'Division Breakdown' && <DivisionTab employees={result.employees} year={year} />}
              {activeTab === 'Score Analysis' && <ScoreAnalysisTab employees={result.employees} year={year} />}
              {activeTab === 'Performance by Period' && <PeriodTab employees={result.employees} year={year} />}
            </Fragment>
          )}
          {/* Keep list controls mounted while another year's results load or retry. */}
          {activeTab === 'Employee List' && (
            <EmployeeTable employees={result.status === 'ready' ? result.employees : undefined} year={year} />
          )}
        </main>
      </div>
    </>
  );
}
