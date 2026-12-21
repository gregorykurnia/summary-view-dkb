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
