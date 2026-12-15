import { Suspense } from 'react';
import Directory from '@/components/Directory';
import { Status } from '@/components/Report';
import { Heading } from '@/components/Shared';

export const metadata = { title: 'Delamibrands · People · Semester 1, 2026' };

export default function People() {
  return (
    <Suspense fallback={<div className="wrap people-head"><Heading people /><Status /></div>}>
      <Directory />
    </Suspense>
  );
}
