import { NextResponse } from 'next/server';
import { loadTalent } from '@/lib/talent2026';

export async function GET() {
  return NextResponse.json(loadTalent());
}
