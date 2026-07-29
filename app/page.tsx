'use client';

import { useEffect, useState } from 'react';
import SummaryTab from '@/components/SummaryTab';
import DivisionTab from '@/components/DivisionTab';
import EmployeeTable from '@/components/EmployeeTable';
import ScoreAnalysisTab from '@/components/ScoreAnalysisTab';
import PeriodTab from '@/components/PeriodTab';
import PrintView from '@/components/PrintView';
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
  const [exporting, setExporting] = useState(false);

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

  async function handleExportPDF() {
    if (exporting) return;
    setExporting(true);
    try {
      const { exportPDF } = await import('@/lib/exportPDF');
      await exportPDF('print-view', 'Performance Appraisal S1 2026 - Delamibrands.pdf');
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      {/* Off-screen print view — rendered in DOM so Recharts can measure dimensions */}
      {!loading && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            top: 0,
            left: '-9999px',
            width: 794,
            overflow: 'hidden',
            pointerEvents: 'none',
            zIndex: -1,
          }}
        >
          <PrintView employees={employees} periodData={periodData} />
        </div>
      )}

      {/* Dashboard */}
      <div className="min-h-screen bg-[#F8FAFC]">
        {/* Header */}
        <header className="bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4">
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-3">
                <span className="text-xl font-bold text-gray-900 tracking-tight">DELAMIBRANDS</span>
                <span className="text-sm text-gray-400">Performance Appraisal S1 2026</span>
              </div>
              {!loading && (
                <button
                  onClick={handleExportPDF}
                  disabled={exporting}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                >
                  {exporting ? (
                    <>
                      <svg className="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                      </svg>
                      Generating PDF…
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17v3a2 2 0 002 2h14a2 2 0 002-2v-3" />
                      </svg>
                      Export PDF
                    </>
                  )}
                </button>
              )}
            </div>
            {/* Tabs */}
            <nav className="flex gap-0 mt-3 -mb-4">
              {TABS.map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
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
