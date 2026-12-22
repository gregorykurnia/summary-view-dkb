import { NextResponse } from 'next/server';
import { loadEmployees2025 } from '@/lib/pa2025';

export async function GET() {
  return NextResponse.json(loadEmployees2025());
}
