'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList,
} from 'recharts';
import Bold from './Bold';
import StatCard from './StatCard';
import GradeBadge, { gradeColor, GradeGuide } from './GradeBadge';
import { formatScore, largestGrades } from '@/lib/grades';
import { gradeSpreadText } from '@/lib/ringkasan';
import { s2CompanyKpiPending } from '@/lib/company-kpi';
import type { Employee, ScoredGrade } from '@/lib/pa2026';
import type { Year } from '@/lib/years';

const GRADES: ScoredGrade[] = ['D', 'C', 'B', 'A', 'S'];

function bOrAbovePct(list: (ScoredGrade | null)[]) {
  const graded = list.filter((g): g is ScoredGrade => g !== null);
  const n = graded.filter(g => g === 'B' || g === 'A' || g === 'S').length;
  return { n, total: graded.length, pct: graded.length ? Math.round((n / graded.length) * 1000) / 10 : 0 };
}

export default function SummaryTab({ employees, year }: { employees: Employee[]; year: Year }) {
  // The 2025 file doesn't say who was active or had resigned that year, so 2025 shows neither count.
  const is2025 = year === 2025;
  const gradeCounts = GRADES.reduce((acc, g) => ({ ...acc, [g]: 0 }), {} as Record<ScoredGrade, number>);
  let partial = 0;
  let resigned = 0;
  for (const e of employees) {
    if (e.grade === 'Partial') partial++;
    else if (e.grade === 'Resigned') resigned++;
    else gradeCounts[e.grade]++;
  }
  const graded = employees.length - partial - resigned;
  const active = employees.filter(e => e.active).length;

  const gradeChartData = GRADES.map(g => ({ grade: g, count: gradeCounts[g] }));
  const mostGrades = largestGrades(gradeCounts);

  const divisionCounts: Record<string, number> = {};
  for (const e of employees) divisionCounts[e.division] = (divisionCounts[e.division] ?? 0) + 1;
  const divisionData = Object.entries(divisionCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([div, total]) => ({ div: div.replace(' Division', ''), total }));
  const largestDivision = divisionData[0];

  const withYear = employees.filter(e => e.year !== null);
  const avgScore = withYear.length ? withYear.reduce((s, e) => s + (e.year as number), 0) / withYear.length : 0;

  const s1 = bOrAbovePct(employees.map(e => e.s1Grade));
  const s2 = bOrAbovePct(employees.map(e => e.s2Grade));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Karyawan" value={employees.length} sub={is2025 ? `${partial} tanpa skor akhir tahun` : `${active} aktif · ${resigned} resign`} />
        <StatCard
          title="Most Grades"
          value={mostGrades.length ? (
            <>
              {/* The full label is wider than the card on a phone. */}
              <div className="flex flex-wrap gap-1 sm:hidden">{mostGrades.map(g => <GradeBadge key={g} grade={g} short />)}</div>
              <div className="hidden sm:flex flex-wrap gap-1">{mostGrades.map(g => <GradeBadge key={g} grade={g} />)}</div>
            </>
          ) : '—'}
          sub={`${gradeCounts[mostGrades[0]] ?? 0} employees${mostGrades.length > 1 ? ' each' : ''}`}
        />
        <StatCard title="Period" value={year} sub="Full year: S1 + S2" />
        <StatCard title="Review Status" value={<span className="text-2xl">Year End</span>} sub={`Performance Appraisal ${year}`} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-gray-700 mb-1">Grade Distribution {year}</h2>
          <p className="text-xs text-gray-500 mb-4">{is2025 ? 'Full-year score, as recorded' : 'Full-year score: the average of the semesters a person was scored in'}</p>
          <GradeGuide className="mb-4" />
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={gradeChartData} margin={{ top: 20, right: 16, left: 8, bottom: 12 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
              <XAxis
                dataKey="grade"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 13, fontWeight: 600 }}
                label={{ value: 'Grade', position: 'insideBottom', offset: -8, style: { fontSize: 12, fill: '#6B7280' } }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#6B7280' }}
                label={{ value: 'Count', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#6B7280', textAnchor: 'middle' } }}
              />
              <Tooltip cursor={{ fill: '#F9FAFB' }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {gradeChartData.map(entry => (
                  <Cell key={entry.grade} fill={gradeColor(entry.grade)} />
                ))}
                <LabelList dataKey="count" position="top" style={{ fontSize: 12, fontWeight: 600, fill: '#374151' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-2 text-right text-xs text-gray-500">Partial Data: {partial}{is2025 ? ' (no year score)' : ` · Resigned: ${resigned}`}</div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-gray-700 mb-4">Headcount by Division{is2025 && ' 2025'}</h2>
          <ResponsiveContainer width="100%" height={Math.max(260, divisionData.length * 44 + 16)}>
            <BarChart data={divisionData} layout="vertical" barCategoryGap={12} margin={{ top: 4, right: 48, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F3F4F6" />
              <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#6B7280' }} />
              <YAxis type="category" dataKey="div" width={160} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#374151' }} interval={0} />
              <Tooltip cursor={{ fill: '#F9FAFB' }} />
              <Bar dataKey="total" radius={[0, 6, 6, 0]} fill="#0D9488">
                <LabelList dataKey="total" position="right" style={{ fontSize: 12, fontWeight: 600, fill: '#374151' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 text-sm text-blue-900 leading-relaxed space-y-3">
        <span className="font-semibold block text-blue-700">Ringkasan Performance Appraisal {year}</span>
        <p>
          Sepanjang {year} tercatat <strong>{employees.length} karyawan</strong> dalam Performance Appraisal, dan <strong>{graded} karyawan</strong> memiliki skor akhir tahun ({is2025 ? 'sesuai yang tercatat' : 'rata-rata semester yang dinilai'}). <Bold text={gradeSpreadText(gradeCounts)} /> Skor akhir tahun rata-rata tercatat sebesar <strong>{formatScore(avgScore)}</strong>, dan <strong>{largestDivision?.div}</strong> merupakan divisi dengan jumlah karyawan terbanyak ({largestDivision?.total} orang).
        </p>
        <p>
          Dibandingkan per semester, proporsi grade B atau lebih tinggi {s2.pct > s1.pct ? 'naik' : s2.pct < s1.pct ? 'turun' : 'tetap'} dari <strong>{s1.pct}% di S1</strong> ({s1.n} dari {s1.total} orang) menjadi <strong>{s2.pct}% di S2</strong> ({s2.n} dari {s2.total} orang).
        </p>
        {is2025 ? (
          <p>
            <strong>{partial} karyawan</strong> tidak memiliki skor akhir tahun. Hasil 2025 juga mencakup karyawan yang kini sudah tidak bekerja di perusahaan.
          </p>
        ) : (
          <p>
            Sebanyak <strong>{resigned} karyawan</strong> telah resign: nilai S1 mereka tetap dihitung dalam perbandingan semester, tetapi mereka tidak memiliki grade akhir tahun. <strong>{partial} karyawan</strong> lainnya belum memiliki skor akhir tahun lengkap (umumnya karyawan Core yang baru bergabung di S2 dan baru memiliki nilai Competency tanpa KPI Q3).
          </p>
        )}
        {!is2025 && s2CompanyKpiPending && (
          <p className="text-xs text-blue-700">
            Catatan: KPI company (Sales & CM Selling) untuk Supporting Function di S2 masih dikosongkan (dihitung 0) karena nilainya belum tersedia. Angka final tersedia 18 Januari, dan skor S2 serta skor akhir tahun Supporting Function akan diperbarui setelahnya.
          </p>
        )}
      </div>
    </div>
  );
}
