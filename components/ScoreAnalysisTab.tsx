'use client';

import { useEffect, useRef, useState } from 'react';
import GradeBadge, { GRADE_GUIDE, gradeClass } from './GradeBadge';
import Icon from './Icon';
import Ranking from './Ranking';
import { formatScore, scoreGrade } from '@/lib/grades';
import type { Employee } from '@/lib/pa2026';
import type { Year } from '@/lib/years';

export default function ScoreAnalysisTab({ employees, year }: { employees: Employee[]; year: Year }) {
  const withScore = employees
    .filter(e => e.year !== null)
    .map(e => ({ ...e, finalScore: e.year as number }));

  if (!withScore.length) {
    return <p className="panel state">No full-year scores for {year}.</p>;
  }

  const sorted = [...withScore].sort((a, b) => b.finalScore - a.finalScore);
  const topPerformers = sorted.filter(e => e.grade === 'A');
  const needsAttention = sorted.filter(e => e.grade === 'D').sort((a, b) => a.finalScore - b.finalScore);

  // Average score by division
  const divMap: Record<string, number[]> = {};
  for (const e of withScore) {
    if (!divMap[e.division]) divMap[e.division] = [];
    divMap[e.division].push(e.finalScore);
  }
  const divAvgData = Object.entries(divMap)
    .map(([div, scores]) => ({
      name: div.replace(' Division', ''),
      avg: scores.reduce((a, b) => a + b, 0) / scores.length,
    }))
    .sort((a, b) => b.avg - a.avg);
  const avgGrades = new Set(divAvgData.map(d => scoreGrade(d.avg)));

  // Score stats
  const scores = withScore.map(e => e.finalScore).sort((a, b) => a - b);
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  const median = scores.length % 2 === 0
    ? (scores[scores.length / 2 - 1] + scores[scores.length / 2]) / 2
    : scores[Math.floor(scores.length / 2)];
  const stdDev = Math.sqrt(scores.reduce((sum, s) => sum + (s - mean) ** 2, 0) / scores.length);

  return (
    <>
      {/* Growth by Grade above can show another period or function, so say what these cover. */}
      <section className="panel annual">
        <div className="recap">
          <div>
            <h2>Full-year {year} results</h2>
            <p className="subtitle">Everyone with a full-year score, Core and Support together.</p>
          </div>
          <Stats mean={mean} median={median} stdDev={stdDev} year={year} />
        </div>
        <figure className="headcount">
          <figcaption>
            <div>
              <h2>Average Score by Division</h2>
              <p className="subtitle">
                {year === 2025 ? 'Full-year 2025 scores, as recorded' : 'Full-year 2026 score (average of the semesters a person was scored in)'}
              </p>
            </div>
            <div className="ranges">
              {GRADE_GUIDE.filter(g => avgGrades.has(g.grade)).map(({ grade, range }) => (
                <span key={grade}><i className={gradeClass(grade)} />Grade {grade} {range}</span>
              ))}
            </div>
          </figcaption>
          <Ranking
            rows={divAvgData.map(d => ({ name: d.name, value: d.avg, label: formatScore(d.avg), className: gradeClass(scoreGrade(d.avg)) }))}
            ticks={[0, 1, 2, 3, 4, 5]}
          />
        </figure>
      </section>

      <div className={topPerformers.length && needsAttention.length ? 'standings' : 'report'}>
        <ScoreTable title="Top Performers (Grade A)" list={topPerformers} empty={`No one earned a full-year A in ${year}.`} />
        <ScoreTable title="Needs Attention (Grade D)" list={needsAttention} empty={`No one earned a full-year D in ${year}.`} />
      </div>
    </>
  );
}

function ScoreTable({ title, list, empty }: { title: string; list: (Employee & { finalScore: number })[]; empty: string }) {
  return (
    <section className="panel people">
      <div className="people-title">
        <h2>{title}</h2>
        {list.length > 10 && <span>{list.length} total</span>}
      </div>
      {list.length === 0 ? <p className="nobody">{empty}</p> : (
        <table>
          <thead>
            <tr>
              <th scope="col" className="c-rank">#</th>
              <th scope="col">Name<span className="small-div"> / Division</span></th>
              <th scope="col" className="c-div">Division</th>
              <th scope="col" className="c-year">Score</th>
              <th scope="col" className="c-grade">Grade</th>
            </tr>
          </thead>
          <tbody>
            {list.map((e, i) => (
              <tr key={e.id} className={gradeClass(e.grade)}>
                <td className="c-rank">{i + 1}</td>
                <td className="c-name">{e.name}<span className="small-div">{e.division}</span></td>
                <td className="c-div">{e.division}</td>
                <td className="c-year"><b>{formatScore(e.finalScore)}</b></td>
                <td className="c-grade"><GradeBadge grade={e.grade} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

function Stats({ mean, median, stdDev, year }: { mean: number; median: number; stdDev: number; year: Year }) {
  const [open, setOpen] = useState(false);
  const help = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (open) help.current?.scrollIntoView({ block: 'nearest' });
  }, [open]);

  return (
    <>
      <dl className="metrics">
        <div className="metric"><dt>Average <span>Score {year}</span></dt><dd>{formatScore(mean)}</dd></div>
        <div className="metric"><dt>Median <span>Score {year}</span></dt><dd>{formatScore(median)}</dd></div>
        <div className="metric">
          <dt>
            <button type="button" aria-expanded={open} aria-controls="std-deviation-help" onClick={() => setOpen(!open)}>
              Standard <span>Deviation<Icon name="down" /></span>
            </button>
          </dt>
          <dd>{stdDev.toFixed(2)}</dd>
        </div>
      </dl>
      <p ref={help} id="std-deviation-help" hidden={!open} lang="id" className="help">
        Simpangan baku mengukur sebaran skor akhir tahun. Makin kecil nilainya, makin dekat skor karyawan dengan rata-rata.
      </p>
    </>
  );
}
