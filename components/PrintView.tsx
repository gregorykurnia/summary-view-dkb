'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Cell, LabelList,
  PieChart, Pie, ResponsiveContainer,
} from 'recharts';
import GradeBadge, { gradeColor } from './GradeBadge';
import type { Grade } from '@/lib/parseExcel';

export interface Employee {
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

export interface PeriodBucket {
  total: number;
  grades: Record<string, number>;
  pct: Record<string, number>;
}

export interface PeriodData {
  core: { total: number; Q1: PeriodBucket; Q2: PeriodBucket };
  supporting: { total: number; S1: PeriodBucket };
}

const GRADES: Grade[] = ['D', 'C', 'B', 'A', 'S'];
const ALL_GRADES: Grade[] = ['S', 'A', 'B', 'C', 'D', 'Not Found'];
const GRADE_ORDER = ['D', 'C', 'B', 'A', 'S'] as const;
const GRADE_COLORS: Record<string, string> = {
  D: '#DC2626', C: '#D97706', B: '#2563EB', A: '#059669', S: '#7C3AED', 'Not Found': '#9CA3AF',
};

/* ── Shared primitives ─────────────────────────────────────────── */
const S: Record<string, React.CSSProperties> = {
  card: { background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: 16, marginBottom: 16 },
  h2: { fontSize: 14, fontWeight: 700, color: '#1e3a5f', marginBottom: 10, marginTop: 0 },
  sectionBreak: { height: 1, background: '#e5e7eb', margin: '24px 0' },
};

function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div style={{ marginBottom: 20, paddingBottom: 10, borderBottom: '2px solid #1D4ED8' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 2, textTransform: 'uppercase', letterSpacing: 1 }}>DELAMIBRANDS · PA S1 2026</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#111827' }}>{title}</div>
          {subtitle && <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>{subtitle}</div>}
        </div>
        <div style={{ fontSize: 10, color: '#9ca3af', textAlign: 'right' }}>
          {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}<br />
          Confidential
        </div>
      </div>
    </div>
  );
}

/* ── PAGE 1: Summary ──────────────────────────────────────────── */
function SummaryPage({ employees }: { employees: Employee[] }) {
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
      return { div: div.replace(' Division', ''), total: counts.total, dominant };
    });

  return (
    <div style={{ padding: '24px 28px', background: '#fff', minHeight: 1056 }}>
      <PageHeader title="Summary" subtitle={`${employees.length} employees · Semester 1, 2026`} />

      {/* Stat row */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        {[
          { label: 'Total Employees', value: employees.length },
          { label: 'Dominant Grade', value: dominantGrade, sub: `${gradeCounts[dominantGrade as Grade]} employees` },
          { label: 'Grade B & Above', value: `${gradeCounts.B + gradeCounts.A + gradeCounts.S}`, sub: `${Math.round(((gradeCounts.B + gradeCounts.A + gradeCounts.S) / employees.length) * 100)}%` },
          { label: 'Incomplete Data', value: notFound, sub: 'Not Found' },
        ].map(s => (
          <div key={s.label} style={{ flex: 1, background: '#F8FAFC', border: '1px solid #e5e7eb', borderRadius: 10, padding: '12px 14px', textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#111827' }}>{s.value}</div>
            <div style={{ fontSize: 10, color: '#6b7280', marginTop: 2 }}>{s.label}</div>
            {s.sub && <div style={{ fontSize: 10, color: '#9ca3af' }}>{s.sub}</div>}
          </div>
        ))}
      </div>

      {/* Grade legend */}
      <div style={{ ...S.card, padding: '10px 14px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 11 }}>
          {([['S', '≥5.0 Outstanding'], ['A', '4.0–4.99 Above Expectation'], ['B', '3.0–3.99 Meet Expectation'], ['C', '2.0–2.99 Below Expectation'], ['D', '1.0–1.99 Poor Performance']] as [Grade, string][]).map(([g, label]) => (
            <div key={g} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: gradeColor(g), display: 'inline-block', flexShrink: 0 }} />
              <strong style={{ color: gradeColor(g) }}>{g}</strong>
              <span style={{ color: '#6b7280' }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Grade distribution */}
      <div style={S.card}>
        <div style={S.h2}>Grade Distribution</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={gradeChartData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
            <XAxis dataKey="grade" axisLine={false} tickLine={false} tick={{ fontSize: 13, fontWeight: 700 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9CA3AF' }} />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {gradeChartData.map(e => <Cell key={e.grade} fill={gradeColor(e.grade as Grade)} />)}
              <LabelList dataKey="count" position="top" style={{ fontSize: 13, fontWeight: 700, fill: '#374151' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Headcount by division */}
      <div style={S.card}>
        <div style={S.h2}>Headcount by Division</div>
        <ResponsiveContainer width="100%" height={divisionData.length * 32 + 16}>
          <BarChart data={divisionData} layout="vertical" margin={{ top: 4, right: 48, left: 4, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F3F4F6" />
            <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9CA3AF' }} />
            <YAxis type="category" dataKey="div" width={140} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#374151' }} />
            <Bar dataKey="total" radius={[0, 6, 6, 0]}>
              {divisionData.map(e => <Cell key={e.div} fill={gradeColor(e.dominant as Grade)} />)}
              <LabelList dataKey="total" position="right" style={{ fontSize: 11, fontWeight: 700, fill: '#374151' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Highlight */}
      <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 10, padding: '12px 16px', fontSize: 12, color: '#1e3a5f', lineHeight: 1.65 }}>
        <strong style={{ color: '#1D4ED8' }}>Ringkasan S1 2026 — </strong>
        Total <strong>{employees.length} karyawan</strong> mengikuti PA S1 2026. Mayoritas di grade <strong>B (Meet Expectation)</strong> sebanyak <strong>{gradeCounts.B} orang</strong>. Grade A (Above Expectation): <strong>{gradeCounts.A} karyawan</strong>. Grade S (Outstanding): <strong>{gradeCounts.S} karyawan</strong>. Data tidak lengkap (Not Found): <strong>{notFound} karyawan</strong>.
      </div>
    </div>
  );
}

/* ── PAGE 2: Division Breakdown ───────────────────────────────── */
function DivisionPage({ employees }: { employees: Employee[] }) {
  const divisionMap: Record<string, Record<Grade, number>> = {};
  for (const e of employees) {
    if (!divisionMap[e.division]) divisionMap[e.division] = { S: 0, A: 0, B: 0, C: 0, D: 0, 'Not Found': 0 };
    divisionMap[e.division][e.grade]++;
  }
  const divisions = Object.entries(divisionMap).sort((a, b) =>
    Object.values(b[1]).reduce((s, v) => s + v, 0) - Object.values(a[1]).reduce((s, v) => s + v, 0)
  );

  return (
    <div style={{ padding: '24px 28px', background: '#fff' }}>
      <PageHeader title="Division Breakdown" subtitle={`${divisions.length} divisions`} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {divisions.map(([division, counts]) => {
          const total = Object.values(counts).reduce((s, v) => s + v, 0);
          const dominant = ALL_GRADES.find(g => counts[g] > 0) ?? 'Not Found';
          const passingRate = Math.round(((counts.B + counts.A + counts.S) / total) * 100);
          const pieData = ALL_GRADES.filter(g => counts[g] > 0).map(g => ({ name: g, value: counts[g] }));

          return (
            <div key={division} style={{ background: '#F8FAFC', border: '1px solid #e5e7eb', borderRadius: 10, padding: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#1f2937', lineHeight: 1.3 }}>{division}</div>
                  <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 2 }}>{total} employees</div>
                </div>
                <span style={{ background: gradeColor(dominant as Grade), color: '#fff', borderRadius: 6, padding: '2px 8px', fontSize: 11, fontWeight: 800 }}>{dominant}</span>
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <div style={{ width: 80, flexShrink: 0 }}>
                  <ResponsiveContainer width="100%" height={72}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={20} outerRadius={34} dataKey="value" paddingAngle={2}>
                        {pieData.map(entry => <Cell key={entry.name} fill={gradeColor(entry.name as Grade)} />)}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {ALL_GRADES.filter(g => counts[g] > 0).map(g => (
                    <div key={g} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#374151' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: gradeColor(g), display: 'inline-block' }} />
                        <span>Grade {g}</span>
                      </div>
                      <span style={{ fontWeight: 600 }}>{counts[g]} <span style={{ color: '#9ca3af' }}>({Math.round((counts[g] / total) * 100)}%)</span></span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid #e5e7eb' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#6b7280', marginBottom: 4 }}>
                  <span>Passing rate (B & above)</span>
                  <strong style={{ color: '#2563EB' }}>{passingRate}%</strong>
                </div>
                <div style={{ height: 5, background: '#e5e7eb', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${passingRate}%`, background: '#3B82F6', borderRadius: 4 }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── PAGE 3: Employee List ────────────────────────────────────── */
function EmployeeListPage({ employees }: { employees: Employee[] }) {
  const sorted = [...employees].sort((a, b) => (b.finalScore ?? -1) - (a.finalScore ?? -1));

  return (
    <div style={{ padding: '24px 28px', background: '#fff' }}>
      <PageHeader title="Employee List" subtitle={`All ${employees.length} employees · sorted by final score`} />
      <div style={{ border: '1px solid #e5e7eb', borderRadius: 10, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 9.5 }}>
          <thead>
            <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #e5e7eb' }}>
              {['#', 'Name', 'Division', 'Department', 'Position', 'Final', 'KPI', 'Comp.', 'Grade'].map((h, i) => (
                <th key={h} style={{ padding: '7px 8px', textAlign: i >= 5 && i <= 7 ? 'right' : 'left', color: '#6b7280', fontWeight: 700, fontSize: 8.5, textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((e, i) => (
              <tr key={e.username} style={{ borderBottom: '1px solid #f3f4f6', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                <td style={{ padding: '5px 8px', color: '#9ca3af', fontSize: 9 }}>{i + 1}</td>
                <td style={{ padding: '5px 8px', fontWeight: 600, color: '#1f2937', whiteSpace: 'nowrap' }}>{e.name}</td>
                <td style={{ padding: '5px 8px', color: '#6b7280', fontSize: 9, whiteSpace: 'nowrap' }}>{e.division.replace(' Division', '')}</td>
                <td style={{ padding: '5px 8px', color: '#6b7280', fontSize: 9, maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.department}</td>
                <td style={{ padding: '5px 8px', color: '#6b7280', fontSize: 9, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.position}</td>
                <td style={{ padding: '5px 8px', textAlign: 'right', fontWeight: 700, color: gradeColor(e.grade) }}>{e.finalScore !== null ? e.finalScore.toFixed(2) : '—'}</td>
                <td style={{ padding: '5px 8px', textAlign: 'right', color: '#6b7280' }}>{e.kpiScore !== null ? e.kpiScore.toFixed(2) : '—'}</td>
                <td style={{ padding: '5px 8px', textAlign: 'right', color: '#6b7280' }}>{e.competencyScore !== null ? e.competencyScore.toFixed(2) : '—'}</td>
                <td style={{ padding: '5px 8px' }}>
                  <span style={{ background: gradeColor(e.grade), color: '#fff', borderRadius: 5, padding: '1px 6px', fontWeight: 800, fontSize: 8.5 }}>{e.grade}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── PAGE 4: Score Analysis ───────────────────────────────────── */
function ScorePage({ employees }: { employees: Employee[] }) {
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

  const RankTable = ({ title, list, reversed }: { title: string; list: typeof top10; reversed?: boolean }) => (
    <div style={{ flex: 1, border: '1px solid #e5e7eb', borderRadius: 10, overflow: 'hidden' }}>
      <div style={{ background: '#F8FAFC', padding: '8px 12px', fontSize: 12, fontWeight: 700, color: '#1e3a5f', borderBottom: '1px solid #e5e7eb' }}>{title}</div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 10 }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
            {['#', 'Name', 'Division', 'Score', 'Grade'].map((h, i) => (
              <th key={h} style={{ padding: '6px 10px', textAlign: i === 3 ? 'right' : 'left', color: '#9ca3af', fontWeight: 600, fontSize: 8.5, textTransform: 'uppercase' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.map((e, i) => (
            <tr key={e.name} style={{ borderBottom: '1px solid #f9fafb' }}>
              <td style={{ padding: '5px 10px', color: '#9ca3af', fontWeight: 600 }}>{reversed ? list.length - i : i + 1}</td>
              <td style={{ padding: '5px 10px', fontWeight: 600, color: '#1f2937' }}>{e.name}</td>
              <td style={{ padding: '5px 10px', color: '#6b7280', fontSize: 9 }}>{e.division.replace(' Division', '')}</td>
              <td style={{ padding: '5px 10px', textAlign: 'right', fontWeight: 800, color: gradeColor(e.grade) }}>{e.finalScore.toFixed(2)}</td>
              <td style={{ padding: '5px 10px' }}>
                <span style={{ background: gradeColor(e.grade), color: '#fff', borderRadius: 4, padding: '1px 6px', fontWeight: 800, fontSize: 8.5 }}>{e.grade}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div style={{ padding: '24px 28px', background: '#fff' }}>
      <PageHeader title="Score Analysis" />

      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        {[{ label: 'Average Score', value: mean.toFixed(2) }, { label: 'Median Score', value: median.toFixed(2) }, { label: 'Std Deviation', value: stdDev.toFixed(2) }].map(s => (
          <div key={s.label} style={{ flex: 1, background: '#F8FAFC', border: '1px solid #e5e7eb', borderRadius: 10, padding: '12px 14px', textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#111827' }}>{s.value}</div>
            <div style={{ fontSize: 10, color: '#6b7280', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={S.card}>
        <div style={S.h2}>Average Score by Division</div>
        <ResponsiveContainer width="100%" height={divAvgData.length * 34 + 16}>
          <BarChart data={divAvgData} layout="vertical" margin={{ top: 4, right: 56, left: 4, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F3F4F6" />
            <XAxis type="number" domain={[0, 5]} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9CA3AF' }} />
            <YAxis type="category" dataKey="div" width={140} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#374151' }} />
            <Bar dataKey="avg" radius={[0, 6, 6, 0]}>
              {divAvgData.map(e => (
                <Cell key={e.div} fill={e.avg >= 5 ? '#8B5CF6' : e.avg >= 4 ? '#22C55E' : e.avg >= 3 ? '#3B82F6' : e.avg >= 2 ? '#F59E0B' : '#EF4444'} />
              ))}
              <LabelList dataKey="avg" position="right" formatter={(v: unknown) => typeof v === 'number' ? v.toFixed(2) : String(v)} style={{ fontSize: 10, fontWeight: 700, fill: '#374151' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: 'flex', gap: 14 }}>
        <RankTable title="Top 10 Performers" list={top10} />
        <RankTable title="Needs Attention — Bottom 10" list={bottom10} reversed />
      </div>
    </div>
  );
}

/* ── PAGE 5: Performance by Period ───────────────────────────── */
function PeriodPage({ data }: { data: PeriodData }) {
  function PeriodChart({ label, total, grades, pct }: { label: string; total: number; grades: Record<string, number>; pct: Record<string, number> }) {
    const chartData = GRADE_ORDER.map(g => ({ grade: g, pct: pct[g] ?? 0, count: grades[g] ?? 0 }));
    const yMax = Math.ceil((Math.max(...chartData.map(d => d.pct)) + 5) / 10) * 10;
    const bOrAbove = (grades['B'] ?? 0) + (grades['A'] ?? 0) + (grades['S'] ?? 0);
    const bPct = total > 0 ? Math.round((bOrAbove / total) * 1000) / 10 : 0;

    return (
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <span style={{ fontSize: 11, color: '#6b7280' }}>n = {total}</span>
          <span style={{ background: '#1D4ED8', color: '#fff', borderRadius: 12, padding: '2px 10px', fontSize: 11, fontWeight: 700 }}>{label}</span>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} margin={{ top: 20, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
            <XAxis dataKey="grade" tick={{ fontSize: 12, fontWeight: 700 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, yMax]} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
            <Bar dataKey="pct" radius={[4, 4, 0, 0]}>
              {chartData.map(entry => <Cell key={entry.grade} fill={GRADE_COLORS[entry.grade]} />)}
              <LabelList dataKey="pct" position="top" formatter={(v: unknown) => (typeof v === 'number' && v > 0) ? `${v}%` : ''} style={{ fontSize: 10, fontWeight: 700, fill: '#374151' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div style={{ marginTop: 6, fontSize: 11, color: '#374151', textAlign: 'center' }}>
          <strong>{bOrAbove}</strong> of {total} (<strong style={{ color: '#1D4ED8' }}>{bPct}%</strong>) at B or above
        </div>
      </div>
    );
  }

  const q1Pct = (() => { const b = data.core.Q1; const n = (b.grades['B'] ?? 0) + (b.grades['A'] ?? 0) + (b.grades['S'] ?? 0); return b.total > 0 ? Math.round((n / b.total) * 1000) / 10 : 0; })();
  const q2Pct = (() => { const b = data.core.Q2; const n = (b.grades['B'] ?? 0) + (b.grades['A'] ?? 0) + (b.grades['S'] ?? 0); return b.total > 0 ? Math.round((n / b.total) * 1000) / 10 : 0; })();
  const s1Pct = (() => { const b = data.supporting.S1; const n = (b.grades['B'] ?? 0) + (b.grades['A'] ?? 0) + (b.grades['S'] ?? 0); return b.total > 0 ? Math.round((n / b.total) * 1000) / 10 : 0; })();

  return (
    <div style={{ padding: '24px 28px', background: '#fff' }}>
      <PageHeader title="Performance by Period" />

      <div style={{ ...S.card, marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <div style={S.h2}>Core Function</div>
          <span style={{ background: '#DBEAFE', color: '#1D4ED8', borderRadius: 12, padding: '2px 10px', fontSize: 10, fontWeight: 700 }}>Core · {data.core.total} karyawan</span>
        </div>
        <div style={{ display: 'flex', gap: 20 }}>
          <PeriodChart label="Q1" total={data.core.Q1.total} grades={data.core.Q1.grades} pct={data.core.Q1.pct} />
          <div style={{ width: 1, background: '#e5e7eb', flexShrink: 0 }} />
          <PeriodChart label="Q2" total={data.core.Q2.total} grades={data.core.Q2.grades} pct={data.core.Q2.pct} />
        </div>
      </div>

      <div style={{ ...S.card, marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <div style={S.h2}>Supporting Function</div>
          <span style={{ background: '#E0F2FE', color: '#0369A1', borderRadius: 12, padding: '2px 10px', fontSize: 10, fontWeight: 700 }}>Supporting · {data.supporting.total} karyawan</span>
        </div>
        <div style={{ maxWidth: 340, margin: '0 auto' }}>
          <PeriodChart label="S1" total={data.supporting.S1.total} grades={data.supporting.S1.grades} pct={data.supporting.S1.pct} />
        </div>
      </div>

      <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 10, padding: '14px 16px' }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#1D4ED8', marginBottom: 8 }}>Period Insight</div>
        <div style={{ fontSize: 11, color: '#1e40af', lineHeight: 1.75 }}>
          <div>· Core Q1: <strong>{q1Pct}%</strong> at B or above &nbsp;→&nbsp; Core Q2: <strong>{q2Pct}%</strong> at B or above {q2Pct < q1Pct ? '(decline)' : '(improvement)'}</div>
          <div>· Supporting S1: <strong>{s1Pct}%</strong> at B or above</div>
          {s1Pct > q2Pct && <div style={{ marginTop: 4, fontWeight: 700 }}>Supporting outperforms Core in S1 overall passing rate.</div>}
        </div>
      </div>
    </div>
  );
}

/* ── Root PrintView ───────────────────────────────────────────── */
export default function PrintView({ employees, periodData }: { employees: Employee[]; periodData: PeriodData | null }) {
  return (
    <div
      id="print-view"
      style={{
        fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
        background: '#fff',
        width: 794,
        color: '#1f2937',
      }}
    >
      <SummaryPage employees={employees} />
      <div style={{ height: 2, background: '#e5e7eb' }} />
      <DivisionPage employees={employees} />
      <div style={{ height: 2, background: '#e5e7eb' }} />
      <EmployeeListPage employees={employees} />
      <div style={{ height: 2, background: '#e5e7eb' }} />
      <ScorePage employees={employees} />
      {periodData && (
        <>
          <div style={{ height: 2, background: '#e5e7eb' }} />
          <PeriodPage data={periodData} />
        </>
      )}
    </div>
  );
}
