import { largestGrades, SCORED_GRADES, type ScoredGrade } from './grades.ts';
import { bOrAbove, type PeriodData } from './totals.ts';

export function semesterChange(from: number, to: number, first: string, second: string): string {
  if (from === to) return `tetap sebesar ${first} dan ${second}`;
  return `${to > from ? 'naik' : 'turun'} dari ${first} menjadi ${second}`;
}

const GRADE_NAME: Record<ScoredGrade, string> = {
  S: 'S (Outstanding)',
  A: 'A (Above Expectation)',
  B: 'B (Meet Expectation)',
  C: 'C (Need Improvement)',
  D: 'D (Under Performance)',
};

/** "a", "a dan b", "a, b, dan c" */
function joinId(parts: string[], word = 'dan'): string {
  if (parts.length < 3) return parts.join(` ${word} `);
  return `${parts.slice(0, -1).join(', ')}, ${word} ${parts[parts.length - 1]}`;
}

/**
 * The Ringkasan's sentences on how the grades are spread, naming each grade once. Text between ** is bold.
 * "Mayoritas" only when more than half of the scored people share the grade.
 */
export function gradeSpreadText(counts: Record<ScoredGrade, number>): string {
  const total = SCORED_GRADES.reduce((sum, g) => sum + counts[g], 0);
  const largest = largestGrades(counts);
  if (largest.length === 0) return 'Belum ada karyawan yang memiliki grade.';

  const pct = (g: ScoredGrade) => `${Math.round((counts[g] / total) * 100)}%`;
  const names = joinId(largest.map(g => `**${GRADE_NAME[g]}**`));
  const top = largest[0];
  const size = `**${counts[top]} orang (${pct(top)})**`;

  const sentences: string[] = [];
  if (largest.length > 1) sentences.push(`Grade terbanyak adalah ${names}, masing-masing ${size}.`);
  else if (counts[top] * 2 > total) sentences.push(`Mayoritas berada di grade ${names}, sebanyak ${size}.`);
  else sentences.push(`Grade terbanyak adalah ${names}, sebanyak ${size}.`);

  const rest = SCORED_GRADES.filter(g => counts[g] > 0 && !largest.includes(g)).sort((a, b) => counts[b] - counts[a]);
  if (rest.length) {
    const parts = rest.map(g => `**${counts[g]} karyawan (${pct(g)})** di grade ${GRADE_NAME[g]}`);
    sentences.push(`Selain itu, ada ${joinId(parts)}.`);
  }
  const none = SCORED_GRADES.filter(g => counts[g] === 0);
  if (none.length) sentences.push(`Tidak ada karyawan di grade ${joinId(none.map(g => GRADE_NAME[g]), 'atau')}.`);
  return sentences.join(' ');
}

const ALL_OF: Record<number, string> = { 2: 'kedua ', 3: 'ketiga ', 4: 'keempat ' };

/** The Insight's sentences on Core's quarters, for as many quarters as have scores. Text between ** is bold. */
export function quarterText(core: PeriodData['core']): string {
  const quarters = Object.entries(core).filter(([, q]) => q.total > 0);
  if (quarters.length === 0) return 'Karyawan Core: belum ada KPI kuartal yang dinilai.';

  // "a, b dan c", without the comma before "dan" that the Ringkasan uses.
  const list = (parts: string[]) => [parts.slice(0, -1).join(', '), parts[parts.length - 1]].filter(Boolean).join(' dan ');
  const shares = quarters.map(([name, q]) => `**${bOrAbove(q).pct}% di ${name}** (${bOrAbove(q).count} dari ${q.total})`);
  const lowest = quarters.map(([, q]) => `${q.pct.D}%`);
  return (
    `Karyawan Core: proporsi grade B atau lebih tinggi pada KPI kuartal tercatat ${list(shares)}. ` +
    `Grade D tercatat ${list(lowest)} pada ${ALL_OF[quarters.length] ?? ''}kuartal tersebut.`
  );
}
