'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import SummaryTab from '@/components/SummaryTab';
import DivisionTab from '@/components/DivisionTab';
import EmployeeTable from '@/components/EmployeeTable';
import ScoreAnalysisTab from '@/components/ScoreAnalysisTab';
import PeriodTab from '@/components/PeriodTab';
import type { Grade } from '@/lib/parseExcel';

interface Employee {
  username: string;
  name: string;
  division: string;
  department: string;
  position: string;
  reportTo: string;
  srStatus: string;
  lrStatus: string;
  finalScore: number | null;
  kpiScore: number | null;
  competencyScore: number | null;
  feedback: string | null;
  isCore: boolean;
  grade: Grade;
}

interface PeriodBucket {
  total: number;
  grades: Record<string, number>;
  pct: Record<string, number>;
}

interface PeriodData {
  core: { total: number; Q1: PeriodBucket; Q2: PeriodBucket };
  supporting: { total: number; S1: PeriodBucket };
}

const TABS = ['Summary', 'Division Breakdown', 'Employee List', 'Score Analysis', 'Performance by Period'] as const;

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('Summary');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [periodData, setPeriodData] = useState<PeriodData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/pa-data').then(r => r.json()),
      fetch('/api/pa-period-data').then(r => r.json()),
    ]).then(([emps, period]: [Employee[], PeriodData]) => {
      setEmployees(emps);
      setPeriodData(period);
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
                <span className="text-sm text-gray-400">Performance Appraisal S1 2026</span>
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
            </>
          )}
        </main>
      </div>
    </>
  );
}
