import { NextResponse } from 'next/server';
import { loadEmployees } from '@/lib/pa2026';

export async function GET() {
  return NextResponse.json(loadEmployees());
}
