'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, LabelList,
  PieChart, Pie, ResponsiveContainer,
} from 'recharts';
import GradeBadge, { gradeColor } from './GradeBadge';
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

const GRADES: Grade[] = ['D', 'C', 'B', 'A', 'S'];
const ALL_GRADES: Grade[] = ['S', 'A', 'B', 'C', 'D', 'Not Found'];
const GRADE_ORDER = ['D', 'C', 'B', 'A', 'S', 'Not Found'] as const;
const GRADE_COLORS: Record<string, string> = {
  D: '#DC2626', C: '#D97706', B: '#2563EB', A: '#059669', S: '#7C3AED', 'Not Found': '#9CA3AF',
};

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 12, borderBottom: '2px solid #1D4ED8', paddingBottom: 6 }}>
      <span style={{ fontSize: 18, fontWeight: 700, color: '#1e3a5f' }}>{children}</span>
    </div>
  );
}

function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: 16, ...style }}>
      {children}
    </div>
  );
}

/* ─── SECTION 1: SUMMARY ─── */
function SummarySection({ employees }: { employees: Employee[] }) {
  const gradeCounts = GRADES.reduce((acc, g) => ({ ...acc, [g]: 0 }), {} as Record<Grade, number>);
  let notFound = 0;
  for (const e of employees) {
    if (e.grade === 'Not Found') notFound++;
    else gradeCounts[e.grade as Grade]++;
  }
  const gradeChartData = GRADES.map(g => ({ grade: g, count: gradeCounts[g] }));
  const dominantGrade = GRADES.reduce((best, g) => gradeCounts[g] > gradeCounts[best] ? g : best, GRADES[0]);

  const divisionMap: Record<string, Record<Grade, number> & { total: number }> = {};
  for (const e of employees) {
    if (!divisionMap[e.division]) divisionMap[e.division] = { S: 0, A: 0, B: 0, C: 0, D: 0, 'Not Found': 0, total: 0 };
    divisionMap[e.division][e.grade]++;
    divisionMap[e.division].total++;
  }
  const divisionData = Object.entries(divisionMap)
    .sort((a, b) => b[1].total - a[1].total)
    .map(([div, counts]) => {
      const dominant = (['S', 'A', 'B', 'C', 'D'] as Grade[]).find(g => counts[g] > 0) || 'Not Found';
      return { div: div.replace(' Division', '').replace(' & ', ' & '), total: counts.total, dominant };
    });

  return (
    <div>
      <SectionTitle>Summary — Performance Appraisal S1 2026</SectionTitle>

      {/* Stat cards */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        {[
          { title: 'Total Karyawan', value: employees.length, sub: 'S1 2026' },
          { title: 'Most Grades', value: dominantGrade, sub: `${gradeCounts[dominantGrade as Grade]} employees` },
          { title: 'Period', value: 'S1 2026', sub: 'Semester 1, 2026' },
          { title: 'Review Status', value: 'Active', sub: 'Performance Appraisal S1 2026' },
        ].map(s => (
          <Card key={s.title} style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#1f2937' }}>{s.value}</div>
            <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>{s.title}</div>
            <div style={{ fontSize: 10, color: '#9ca3af' }}>{s.sub}</div>
          </Card>
        ))}
      </div>

      {/* Grade legend */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: 12 }}>
          {([['S', 'Outstanding (≥5.0)'], ['A', 'Above Expectation (4.0–4.99)'], ['B', 'Meet Expectation (3.0–3.99)'], ['C', 'Below Expectation (2.0–2.99)'], ['D', 'Poor Performance (1.0–1.99)']] as [Grade, string][]).map(([g, label]) => (
            <div key={g} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: gradeColor(g), display: 'inline-block' }} />
              <strong>{g}</strong> <span style={{ color: '#6b7280' }}>{label}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Charts row */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
        <Card style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 8 }}>Grade Distribution</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={gradeChartData} margin={{ top: 20, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
              <XAxis dataKey="grade" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9CA3AF' }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {gradeChartData.map(entry => <Cell key={entry.grade} fill={gradeColor(entry.grade as Grade)} />)}
                <LabelList dataKey="count" position="top" style={{ fontSize: 11, fontWeight: 600, fill: '#374151' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ textAlign: 'center', fontSize: 11, color: '#9ca3af', marginTop: 4 }}>Not Found: {notFound} employees</div>
        </Card>

        <Card style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 8 }}>Headcount by Division</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={divisionData} layout="vertical" margin={{ top: 4, right: 48, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F3F4F6" />
              <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9CA3AF' }} />
              <YAxis type="category" dataKey="div" width={130} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#374151' }} />
              <Bar dataKey="total" radius={[0, 6, 6, 0]}>
                {divisionData.map(entry => <Cell key={entry.div} fill={gradeColor(entry.dominant as Grade)} />)}
                <LabelList dataKey="total" position="right" style={{ fontSize: 11, fontWeight: 600, fill: '#374151' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Highlight */}
      <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 10, padding: 16, fontSize: 13, color: '#1e3a5f', lineHeight: 1.6 }}>
        <strong style={{ display: 'block', marginBottom: 4, color: '#1D4ED8' }}>Ringkasan S1 2026</strong>
        Total <strong>{employees.length} karyawan</strong> mengikuti PA S1 2026. Mayoritas karyawan berada di grade B (Meet Expectation) sebanyak <strong>{gradeCounts.B} orang</strong>. Sebanyak <strong>{gradeCounts.A} karyawan</strong> mencapai grade A (Above Expectation). Terdapat <strong>{notFound} karyawan</strong> dengan data tidak lengkap (Not Found).
      </div>
    </div>
  );
}

/* ─── SECTION 2: DIVISION BREAKDOWN ─── */
function DivisionSection({ employees }: { employees: Employee[] }) {
  const divisionMap: Record<string, Record<Grade, number>> = {};
  for (const e of employees) {
    if (!divisionMap[e.division]) divisionMap[e.division] = { S: 0, A: 0, B: 0, C: 0, D: 0, 'Not Found': 0 };
    divisionMap[e.division][e.grade]++;
  }
  const divisions = Object.entries(divisionMap).sort((a, b) => {
    return Object.values(b[1]).reduce((s, v) => s + v, 0) - Object.values(a[1]).reduce((s, v) => s + v, 0);
  });

  return (
    <div>
      <SectionTitle>Division Breakdown</SectionTitle>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {divisions.map(([division, counts]) => {
          const total = Object.values(counts).reduce((s, v) => s + v, 0);
          const dominant = ALL_GRADES.find(g => counts[g] > 0) ?? 'Not Found';
          const passingRate = Math.round(((counts.B + counts.A + counts.S) / total) * 100);
          const pieData = ALL_GRADES.filter(g => counts[g] > 0).map(g => ({ name: g, value: counts[g] }));

          return (
            <Card key={division} style={{ padding: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#1f2937' }}>{division}</div>
                  <div style={{ fontSize: 10, color: '#9ca3af' }}>{total} employees</div>
                </div>
                <span style={{ background: gradeColor(dominant as Grade), color: '#fff', borderRadius: 6, padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>{dominant}</span>
              </div>

              <ResponsiveContainer width="100%" height={90}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={22} outerRadius={40} dataKey="value" paddingAngle={2}>
                    {pieData.map(entry => <Cell key={entry.name} fill={gradeColor(entry.name as Grade)} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>

              <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 3 }}>
                {ALL_GRADES.filter(g => counts[g] > 0).map(g => (
                  <div key={g} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#374151' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: gradeColor(g), display: 'inline-block' }} />
                      Grade {g}
                    </div>
                    <span style={{ fontWeight: 600 }}>{counts[g]} ({Math.round((counts[g] / total) * 100)}%)</span>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #f3f4f6' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#6b7280' }}>
                  <span>Passing rate (B & above)</span>
                  <strong style={{ color: '#2563EB' }}>{passingRate}%</strong>
                </div>
                <div style={{ marginTop: 4, height: 6, background: '#f3f4f6', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${passingRate}%`, background: '#3B82F6', borderRadius: 4 }} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* ─── SECTION 3: EMPLOYEE LIST ─── */
function EmployeeSection({ employees }: { employees: Employee[] }) {
  const sorted = [...employees].sort((a, b) => (b.finalScore ?? -1) - (a.finalScore ?? -1));

  return (
    <div>
      <SectionTitle>Employee List — All {employees.length} Employees</SectionTitle>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #e5e7eb', background: '#f9fafb' }}>
              {['#', 'Name', 'Division', 'Department', 'Position', 'Final Score', 'KPI', 'Competency', 'Grade'].map(h => (
                <th key={h} style={{ padding: '8px 8px', textAlign: h === 'Final Score' || h === 'KPI' || h === 'Competency' ? 'right' : 'left', color: '#6b7280', fontWeight: 600, fontSize: 9, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((e, i) => (
              <tr key={e.username} style={{ borderBottom: '1px solid #f3f4f6', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                <td style={{ padding: '5px 8px', color: '#9ca3af' }}>{i + 1}</td>
                <td style={{ padding: '5px 8px', fontWeight: 600, color: '#1f2937' }}>{e.name}</td>
                <td style={{ padding: '5px 8px', color: '#6b7280' }}>{e.division}</td>
                <td style={{ padding: '5px 8px', color: '#6b7280', maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.department}</td>
                <td style={{ padding: '5px 8px', color: '#6b7280', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.position}</td>
                <td style={{ padding: '5px 8px', textAlign: 'right', fontWeight: 700, color: gradeColor(e.grade) }}>{e.finalScore !== null ? e.finalScore.toFixed(2) : '—'}</td>
                <td style={{ padding: '5px 8px', textAlign: 'right', color: '#6b7280' }}>{e.kpiScore !== null ? e.kpiScore.toFixed(2) : '—'}</td>
                <td style={{ padding: '5px 8px', textAlign: 'right', color: '#6b7280' }}>{e.competencyScore !== null ? e.competencyScore.toFixed(2) : '—'}</td>
                <td style={{ padding: '5px 8px' }}>
                  <span style={{ background: gradeColor(e.grade), color: '#fff', borderRadius: 5, padding: '1px 6px', fontWeight: 700, fontSize: 9 }}>{e.grade}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

/* ─── SECTION 4: SCORE ANALYSIS ─── */
function ScoreSection({ employees }: { employees: Employee[] }) {
  const withScore = employees.filter(e => e.finalScore !== null) as (Employee & { finalScore: number })[];
  const sorted = [...withScore].sort((a, b) => b.finalScore - a.finalScore);
  const top10 = sorted.slice(0, 10);
  const bottom10 = sorted.slice(-10).reverse();

  const divMap: Record<string, number[]> = {};
  for (const e of withScore) {
    if (!divMap[e.division]) divMap[e.division] = [];
    divMap[e.division].push(e.finalScore);
  }
  const divAvgData = Object.entries(divMap).map(([div, scores]) => ({
    div: div.replace(' Division', ''),
    avg: scores.reduce((a, b) => a + b, 0) / scores.length,
  })).sort((a, b) => b.avg - a.avg);

  const scores = withScore.map(e => e.finalScore).sort((a, b) => a - b);
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  const median = scores.length % 2 === 0
    ? (scores[scores.length / 2 - 1] + scores[scores.length / 2]) / 2
    : scores[Math.floor(scores.length / 2)];
  const stdDev = Math.sqrt(scores.reduce((sum, s) => sum + (s - mean) ** 2, 0) / scores.length);

  const MiniTable = ({ title, list, reversed }: { title: string; list: typeof top10; reversed?: boolean }) => (
    <Card style={{ flex: 1, padding: 12 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 8 }}>{title}</div>
      <table style={{ width: '100%', fontSize: 10, borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
            {['Rank', 'Name', 'Division', 'Score', 'Grade'].map(h => (
              <th key={h} style={{ padding: '4px 6px', textAlign: h === 'Score' ? 'right' : 'left', color: '#9ca3af', fontSize: 9, textTransform: 'uppercase', fontWeight: 600 }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.map((e, i) => (
            <tr key={e.name} style={{ borderBottom: '1px solid #f9fafb' }}>
              <td style={{ padding: '4px 6px', color: '#9ca3af' }}>{reversed ? list.length - i : i + 1}</td>
              <td style={{ padding: '4px 6px', fontWeight: 600, color: '#1f2937' }}>{e.name}</td>
              <td style={{ padding: '4px 6px', color: '#6b7280', fontSize: 9 }}>{e.division.replace(' Division', '')}</td>
              <td style={{ padding: '4px 6px', textAlign: 'right', fontWeight: 700, color: gradeColor(e.grade) }}>{e.finalScore.toFixed(2)}</td>
              <td style={{ padding: '4px 6px' }}>
                <span style={{ background: gradeColor(e.grade), color: '#fff', borderRadius: 4, padding: '1px 5px', fontWeight: 700, fontSize: 9 }}>{e.grade}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );

  return (
    <div>
      <SectionTitle>Score Analysis</SectionTitle>

      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        {[{ label: 'Average Score', value: mean.toFixed(2) }, { label: 'Median Score', value: median.toFixed(2) }, { label: 'Std Deviation', value: stdDev.toFixed(2) }].map(s => (
          <Card key={s.label} style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#1f2937' }}>{s.value}</div>
            <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 2 }}>{s.label}</div>
          </Card>
        ))}
      </div>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 8 }}>Average Score by Division</div>
        <ResponsiveContainer width="100%" height={divAvgData.length * 36 + 20}>
          <BarChart data={divAvgData} layout="vertical" margin={{ top: 4, right: 64, left: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F3F4F6" />
            <XAxis type="number" domain={[0, 5]} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9CA3AF' }} />
            <YAxis type="category" dataKey="div" width={130} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#374151' }} />
            <Bar dataKey="avg" radius={[0, 6, 6, 0]}>
              {divAvgData.map(entry => (
                <Cell key={entry.div} fill={entry.avg >= 5 ? '#8B5CF6' : entry.avg >= 4 ? '#22C55E' : entry.avg >= 3 ? '#3B82F6' : entry.avg >= 2 ? '#F59E0B' : '#EF4444'} />
              ))}
              <LabelList dataKey="avg" position="right" formatter={(v: unknown) => typeof v === 'number' ? v.toFixed(2) : String(v)} style={{ fontSize: 10, fontWeight: 600, fill: '#374151' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div style={{ display: 'flex', gap: 16 }}>
        <MiniTable title="Top 10 Performers" list={top10} />
        <MiniTable title="Needs Attention (Bottom 10)" list={bottom10} reversed />
      </div>
    </div>
  );
}

/* ─── SECTION 5: PERFORMANCE BY PERIOD ─── */
function PeriodSection({ data }: { data: PeriodData }) {
  function PeriodChart({ periodLabel, total, grades, pct }: { periodLabel: string; total: number; grades: Record<string, number>; pct: Record<string, number> }) {
    const chartData = GRADE_ORDER
      .filter(g => g !== 'Not Found' || (pct[g] ?? 0) > 0)
      .map(g => ({ grade: g === 'Not Found' ? 'N/A' : g, key: g, pct: pct[g] ?? 0, count: grades[g] ?? 0 }));
    const yMax = Math.ceil((Math.max(...chartData.map(d => d.pct)) + 5) / 10) * 10;
    const bOrAbove = (grades['B'] ?? 0) + (grades['A'] ?? 0) + (grades['S'] ?? 0);
    const bOrAbovePct = total > 0 ? Math.round((bOrAbove / total) * 1000) / 10 : 0;

    return (
      <Card style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <div style={{ fontSize: 10, color: '#9ca3af' }}>n = {total}</div>
          <span style={{ background: '#1D4ED8', color: '#fff', borderRadius: 12, padding: '2px 8px', fontSize: 10, fontWeight: 700 }}>{periodLabel}</span>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={chartData} margin={{ top: 18, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
            <XAxis dataKey="grade" tick={{ fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, yMax]} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
            <Bar dataKey="pct" radius={[4, 4, 0, 0]}>
              {chartData.map(entry => <Cell key={entry.key} fill={GRADE_COLORS[entry.key]} />)}
              <LabelList dataKey="pct" position="top" formatter={(v: unknown) => (typeof v === 'number' && v > 0) ? `${v}%` : ''} style={{ fontSize: 10, fontWeight: 600, fill: '#374151' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div style={{ fontSize: 11, color: '#374151', marginTop: 4 }}>
          <strong>{periodLabel}:</strong> {bOrAbove} of {total} ({bOrAbovePct}%) at B or above
        </div>
      </Card>
    );
  }

  const q1BorAbove = (data.core.Q1.grades['B'] ?? 0) + (data.core.Q1.grades['A'] ?? 0) + (data.core.Q1.grades['S'] ?? 0);
  const q1Pct = data.core.Q1.total > 0 ? Math.round((q1BorAbove / data.core.Q1.total) * 1000) / 10 : 0;
  const q2BorAbove = (data.core.Q2.grades['B'] ?? 0) + (data.core.Q2.grades['A'] ?? 0) + (data.core.Q2.grades['S'] ?? 0);
  const q2Pct = data.core.Q2.total > 0 ? Math.round((q2BorAbove / data.core.Q2.total) * 1000) / 10 : 0;
  const s1BorAbove = (data.supporting.S1.grades['B'] ?? 0) + (data.supporting.S1.grades['A'] ?? 0) + (data.supporting.S1.grades['S'] ?? 0);
  const s1Pct = data.supporting.S1.total > 0 ? Math.round((s1BorAbove / data.supporting.S1.total) * 1000) / 10 : 0;

  return (
    <div>
      <SectionTitle>Performance by Period</SectionTitle>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#1f2937' }}>Core Function</div>
          <span style={{ background: '#DBEAFE', color: '#1D4ED8', borderRadius: 12, padding: '2px 8px', fontSize: 10, fontWeight: 700 }}>Core</span>
        </div>
        <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 12 }}>Total {data.core.total} karyawan · Quarterly KPI-based review</div>
        <div style={{ display: 'flex', gap: 16 }}>
          <PeriodChart periodLabel="Q1" total={data.core.Q1.total} grades={data.core.Q1.grades} pct={data.core.Q1.pct} />
          <PeriodChart periodLabel="Q2" total={data.core.Q2.total} grades={data.core.Q2.grades} pct={data.core.Q2.pct} />
        </div>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#1f2937' }}>Supporting Function</div>
          <span style={{ background: '#E0F2FE', color: '#0369A1', borderRadius: 12, padding: '2px 8px', fontSize: 10, fontWeight: 700 }}>Supporting</span>
        </div>
        <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 12 }}>Total {data.supporting.total} karyawan · Semester review</div>
        <div style={{ maxWidth: 360 }}>
          <PeriodChart periodLabel="S1" total={data.supporting.S1.total} grades={data.supporting.S1.grades} pct={data.supporting.S1.pct} />
        </div>
      </Card>

      <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 10, padding: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: '#1e3a5f', marginBottom: 8 }}>Period Insight</div>
        <div style={{ fontSize: 11, color: '#1e40af', lineHeight: 1.7 }}>
          <p>Core employees Q1 → Q2: {q1Pct}% → {q2Pct}% at B or above (B+A+S)</p>
          <p>Supporting employees S1: {s1Pct}% at B or above</p>
          {s1Pct > q2Pct && <p style={{ fontWeight: 600 }}>Supporting outperforms Core in S1 overall score.</p>}
        </div>
      </div>
    </div>
  );
}

/* ─── MAIN PRINT VIEW ─── */
export default function PrintView({ employees, periodData }: { employees: Employee[]; periodData: PeriodData | null }) {
  return (
    <div
      id="print-view"
      style={{
        fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
        color: '#1f2937',
        background: '#fff',
        padding: '24px 32px',
        maxWidth: 1050,
        margin: '0 auto',
      }}
    >
      {/* Document header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 24, paddingBottom: 12, borderBottom: '3px solid #1D4ED8' }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#111827', letterSpacing: '-0.5px' }}>DELAMIBRANDS</div>
          <div style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>Performance Appraisal Report — S1 2026</div>
        </div>
        <div style={{ fontSize: 11, color: '#9ca3af', textAlign: 'right' }}>
          <div>Generated: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}</div>
          <div>Confidential — Internal Use Only</div>
        </div>
      </div>

      {/* Section 1 */}
      <div className="print-section">
        <SummarySection employees={employees} />
      </div>

      {/* Page break */}
      <div style={{ pageBreakBefore: 'always', paddingTop: 24 }} />

      {/* Section 2 */}
      <div className="print-section">
        <DivisionSection employees={employees} />
      </div>

      {/* Page break */}
      <div style={{ pageBreakBefore: 'always', paddingTop: 24 }} />

      {/* Section 3 */}
      <div className="print-section">
        <EmployeeSection employees={employees} />
      </div>

      {/* Page break */}
      <div style={{ pageBreakBefore: 'always', paddingTop: 24 }} />

      {/* Section 4 */}
      <div className="print-section">
        <ScoreSection employees={employees} />
      </div>

      {periodData && (
        <>
          <div style={{ pageBreakBefore: 'always', paddingTop: 24 }} />
          <div className="print-section">
            <PeriodSection data={periodData} />
          </div>
        </>
      )}

      {/* Footer */}
      <div style={{ marginTop: 32, paddingTop: 12, borderTop: '1px solid #e5e7eb', fontSize: 10, color: '#9ca3af', display: 'flex', justifyContent: 'space-between' }}>
        <span>DELAMIBRANDS — PA S1 2026</span>
        <span>Confidential — Internal Use Only</span>
      </div>
    </div>
  );
}
