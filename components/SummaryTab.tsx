'use client';

import Bold from './Bold';
import { GradePlot } from './GradeBars';
import GradeBadge, { GRADE_GUIDE, GradeKeys, gradeClass, gradeName } from './GradeBadge';
import Icon from './Icon';
import Ranking from './Ranking';
import { formatScore, largestGrades, type ScoredGrade } from '@/lib/grades';
import { gradeSpreadText, semesterChange } from '@/lib/ringkasan';
import { countTicks } from '@/lib/scale';
import { s2CompanyKpiPending } from '@/lib/company-kpi';
import type { Employee } from '@/lib/pa2026';
import type { Year } from '@/lib/years';

function bOrAbovePct(list: (ScoredGrade | null)[]) {
  const graded = list.filter((g): g is ScoredGrade => g !== null);
  const n = graded.filter(g => g === 'B' || g === 'A' || g === 'S').length;
  return { n, total: graded.length, pct: graded.length ? Math.round((n / graded.length) * 1000) / 10 : 0 };
}

/** Beside the year switch: what period this is and which review it comes from. */
export function SummaryDetails({ year }: { year: Year }) {
  return (
    <div className="details">
      <dl>
        <dt><Icon name="calendar" /><span>Period</span></dt>
        <dd><strong>{year}</strong> <span>Full year</span></dd>
      </dl>
      <dl>
        <dt><Icon name="done" /><span>Review Status</span></dt>
        <dd><strong>Year End</strong> <span>Performance Appraisal {year}</span></dd>
      </dl>
    </div>
  );
}

export default function SummaryTab({ employees, year }: { employees: Employee[]; year: Year }) {
  // The 2025 file doesn't say who was active or had resigned that year, so 2025 shows neither count.
  const is2025 = year === 2025;
  const gradeCounts: Record<ScoredGrade, number> = { S: 0, A: 0, B: 0, C: 0, D: 0 };
  let partial = 0;
  let resigned = 0;
  for (const e of employees) {
    if (e.grade === 'Partial') partial++;
    else if (e.grade === 'Resigned') resigned++;
    else gradeCounts[e.grade]++;
  }
  const graded = employees.length - partial - resigned;
  const active = employees.filter(e => e.active).length;
  const mostGrades = largestGrades(gradeCounts);

  const divisionCounts: Record<string, number> = {};
  for (const e of employees) divisionCounts[e.division] = (divisionCounts[e.division] ?? 0) + 1;
  const divisions = Object.entries(divisionCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([div, total]) => ({ name: div.replace(' Division', ''), value: total, label: String(total) }));
  const largestDivision = divisions[0];

  const withYear = employees.filter(e => e.year !== null);
  const avgScore = withYear.length ? withYear.reduce((s, e) => s + (e.year as number), 0) / withYear.length : 0;

  const s1 = bOrAbovePct(employees.map(e => e.s1Grade));
  const s2 = bOrAbovePct(employees.map(e => e.s2Grade));

  return (
    <div className="report">
      <section className="panel results">
        <dl className="metrics">
          <div className="metric">
            <dt><Icon name="people" />Total Karyawan</dt>
            <dd>
              <b>{employees.length}</b>
              {is2025
                ? <small><strong>{partial}</strong> tanpa skor akhir tahun</small>
                : <small><strong>{active}</strong> aktif · <strong>{resigned}</strong> resign</small>}
            </dd>
          </div>
          <div className="metric">
            <dt><Icon name="award" />Most common grade</dt>
            <dd>
              <div className="results-grades">
                {mostGrades.length ? mostGrades.map(g => (
                  <div key={g} className={`result ${gradeClass(g)}`}>
                    <b>{g}</b> <span>· {gradeName(g)}</span>
                  </div>
                )) : <b>—</b>}
              </div>
              <small><strong>{gradeCounts[mostGrades[0]] ?? 0}</strong> employees{mostGrades.length > 1 ? ' each' : ''}</small>
            </dd>
          </div>
        </dl>
        <figure className="distribution">
          <figcaption>
            <h2>Grade Distribution {year}</h2>
            <p>{is2025 ? 'Full-year score, as recorded' : 'Full-year score: the average of the semesters a person was scored in'}</p>
          </figcaption>
          <div className="axis y" aria-hidden="true">Count</div>
          <GradePlot values={gradeCounts} ticks={countTicks(Math.max(...Object.values(gradeCounts)), true)} />
          <div className="legend">
            <span className="axis" aria-hidden="true">Grade</span>
            <div className="key">
              {[...GRADE_GUIDE].reverse().map(({ grade, name, range }) => (
                <div key={grade} className="key-item">
                  <GradeBadge grade={grade} /> <span className="label">{name}</span> <span className="bounds">{range}</span>
                </div>
              ))}
            </div>
          </div>
          <GradeKeys className="mobile-key" />
          <p className="foot">
            Partial Data: <strong>{partial}</strong>{is2025 ? ' (no year score)' : <> · Resigned: <strong>{resigned}</strong></>}
          </p>
        </figure>
      </section>

      <article className="panel reading" lang="id">
        <h2><Icon name="document" />Ringkasan Performance Appraisal {year}</h2>
        <p>
          <span className="lead">
            Sepanjang {year} tercatat <strong>{employees.length} karyawan</strong> dalam Performance Appraisal, dan <strong>{graded} karyawan</strong> memiliki skor akhir tahun ({is2025 ? 'sesuai yang tercatat' : 'rata-rata semester yang dinilai'}).
          </span>{' '}
          <Bold text={gradeSpreadText(gradeCounts)} />{' '}
          <span className="mean">
            Skor akhir tahun rata-rata tercatat sebesar <strong>{formatScore(avgScore)}</strong>, dan <strong>{largestDivision?.name}</strong> merupakan divisi dengan jumlah karyawan terbanyak ({largestDivision?.value} orang).
          </span>
        </p>
        <p>
          Proporsi karyawan dengan grade B atau lebih tinggi <Bold text={semesterChange(s1.pct, s2.pct,
            `**${s1.pct}% di S1** (${s1.n} dari ${s1.total} orang)`, `**${s2.pct}% di S2** (${s2.n} dari ${s2.total} orang)`)} />.
        </p>
        {is2025 ? (
          <p>
            <strong>{partial} karyawan</strong> tidak memiliki skor akhir tahun. Hasil 2025 juga mencakup karyawan yang kini sudah tidak bekerja di perusahaan.
          </p>
        ) : (
          <p>
            Sebanyak <strong>{resigned} karyawan</strong> telah mengundurkan diri dan tidak memiliki grade akhir tahun. Nilai S1 yang tersedia tetap dihitung dalam perbandingan semester. Sebanyak <strong>{partial} karyawan</strong> lainnya belum memiliki skor akhir tahun.
          </p>
        )}
        {!is2025 && s2CompanyKpiPending && (
          <aside className="note">
            <div>
              <Icon name="info" />
              <p>
                <strong>Catatan:</strong> KPI perusahaan (Sales & CM Selling) untuk Supporting Function pada S2 masih dihitung sebagai 0 karena nilainya belum tersedia. Angka final tersedia 18 Januari, dan skor S2 serta skor akhir tahun Supporting Function akan diperbarui setelahnya.
              </p>
            </div>
          </aside>
        )}
      </article>

      <figure className="panel headcount">
        <figcaption><h2>Headcount by Division{is2025 && ' 2025'}</h2></figcaption>
        <Ranking rows={divisions} ticks={countTicks(largestDivision?.value ?? 0)} />
      </figure>
    </div>
  );
}
