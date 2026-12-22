import { NextResponse } from 'next/server';
import { loadEmployees } from '@/lib/pa2026';
import { periodCounts } from '@/lib/totals';

export async function GET() {
  return NextResponse.json(periodCounts(loadEmployees()));
}
