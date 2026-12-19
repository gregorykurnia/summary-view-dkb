import { NextResponse } from 'next/server';
import { loadEmployees, bucket } from '@/lib/pa2026';

export async function GET() {
  const all = loadEmployees();
  const core = all.filter(e => e.isCore);
  const support = all.filter(e => !e.isCore);
  return NextResponse.json({
    all: { S1: bucket(all.map(e => e.s1)), S2: bucket(all.map(e => e.s2)) },
    core: { Q1: bucket(core.map(e => e.q1)), Q2: bucket(core.map(e => e.q2)), Q3: bucket(core.map(e => e.q3)) },
    supporting: { S1: bucket(support.map(e => e.s1)), S2: bucket(support.map(e => e.s2)) },
  });
}
