'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import SummaryTab from '@/components/SummaryTab';
import DivisionTab from '@/components/DivisionTab';
import EmployeeTable from '@/components/EmployeeTable';
import ScoreAnalysisTab from '@/components/ScoreAnalysisTab';
import PeriodTab from '@/components/PeriodTab';
import TalentMappingTab from '@/components/TalentMappingTab';
import type { Employee } from '@/lib/pa2026';

const TABS = ['Summary', 'Division Breakdown', 'Employee List', 'Score Analysis', 'Performance by Period', 'Talent Mapping'] as const;

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('Summary');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/pa-data')
      .then(r => r.json())
      .then((emps: Employee[]) => {
        setEmployees(emps);
        setLoading(false);
      });
  }, []);

  return (
    <>
      {/* Dashboard */}
      <div className="min-h-screen bg-[#F8FAFC]">
        {/* Header */}
        <header className="bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-xl font-bold text-gray-900 tracking-tight">DELAMIBRANDS</span>
                <span className="text-xs text-gray-500 sm:text-sm">
                  Performance Appraisal 2026 · <span className="whitespace-nowrap">Year End Recap</span>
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
            <div className="mt-3 -mb-4 -mx-4 sm:-mx-6 overflow-x-auto no-scrollbar">
              <nav className="flex gap-0 px-4 sm:px-6 w-max sm:w-auto">
                {TABS.map(tab => (
                  <button
                    key={tab}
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
          {loading ? (
            <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
              Loading performance data…
            </div>
          ) : (
            <>
              {activeTab === 'Summary' && <SummaryTab employees={employees} />}
              {activeTab === 'Division Breakdown' && <DivisionTab employees={employees} />}
              {activeTab === 'Employee List' && <EmployeeTable employees={employees} />}
              {activeTab === 'Score Analysis' && <ScoreAnalysisTab employees={employees} />}
              {activeTab === 'Performance by Period' && <PeriodTab />}
              {activeTab === 'Talent Mapping' && <TalentMappingTab />}
            </>
          )}
        </main>
      </div>
    </>
  );
}
