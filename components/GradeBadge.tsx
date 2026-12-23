import type { Grade, ScoredGrade } from '@/lib/grades';

/** Sets a grade's colours (--tone, --wash, --cap, --fill) for everything inside. Partial and Resigned stay grey. */
export const gradeClass = (grade: Grade) => (grade.length === 1 ? `grade-${grade.toLowerCase()}` : 'grade-none');

/** Highest first: the name and the score range of each grade. */
export const GRADE_GUIDE: { grade: ScoredGrade; name: string; range: string }[] = [
  { grade: 'S', name: 'Outstanding', range: '(5)' },
  { grade: 'A', name: 'Above Expectation', range: '(4 to below 5)' },
  { grade: 'B', name: 'Meet Expectation', range: '(3 to below 4)' },
  { grade: 'C', name: 'Need Improvement', range: '(2 to below 3)' },
  { grade: 'D', name: 'Under Performance', range: '(below 2)' },
];

export const gradeName = (grade: ScoredGrade) => GRADE_GUIDE.find(g => g.grade === grade)!.name;

/** The grade letter on its colour. */
export default function GradeBadge({ grade }: { grade: Grade }) {
  return <span className={`grade ${gradeClass(grade)}`}>{grade}</span>;
}

/** What each letter means. */
export function GradeKeys({ className = 'keys' }: { className?: string }) {
  return (
    <div className={className}>
      {GRADE_GUIDE.map(({ grade, name, range }) => (
        <div key={grade}>
          <GradeBadge grade={grade} /> <span className="label">{name}</span> <span className="bounds">{range}</span>
        </div>
      ))}
    </div>
  );
}
