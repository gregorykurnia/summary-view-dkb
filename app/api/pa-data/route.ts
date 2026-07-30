import { NextResponse } from 'next/server';
import { parseEmployees, getGrade } from '@/lib/parseExcel';

export async function GET() {
  const employees = parseEmployees();
  const withGrades = employees.map(e => ({ ...e, grade: getGrade(e.finalScore, e.kpiScore, e.competencyScore) }));
  return NextResponse.json(withGrades);
}
