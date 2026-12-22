/** Grades and the score-to-grade rule, safe to use in browser code (no file reads). */
export type Grade = 'S' | 'A' | 'B' | 'C' | 'D' | 'Partial' | 'Resigned';
export type ScoredGrade = 'S' | 'A' | 'B' | 'C' | 'D';

export function scoreGrade(score: number): ScoredGrade {
  if (score >= 5) return 'S';
  if (score >= 4) return 'A';
  if (score >= 3) return 'B';
  if (score >= 2) return 'C';
  return 'D';
}

/**
 * A score with two decimals that never contradicts its grade: 2.9974 is a C, so it reads 2.99, not 3.00.
 * Rounding can only cross a grade line upwards, and then it lands on the line itself.
 */
export function formatScore(score: number): string {
  const rounded = score.toFixed(2);
  const crossed = scoreGrade(Number(rounded)) !== scoreGrade(score);
  return crossed ? (Number(rounded) - 0.01).toFixed(2) : rounded;
}

/** Highest first, the order grades are listed in a sentence. */
export const SCORED_GRADES: ScoredGrade[] = ['S', 'A', 'B', 'C', 'D'];

/** The grade most people have; more than one on a tie, none when nobody is scored. */
export function largestGrades(counts: Record<ScoredGrade, number>): ScoredGrade[] {
  const max = Math.max(...SCORED_GRADES.map(g => counts[g]));
  return max > 0 ? SCORED_GRADES.filter(g => counts[g] === max) : [];
}
