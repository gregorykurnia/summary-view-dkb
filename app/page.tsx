'use client';

import { Status, useReport } from '@/components/Report';
import { Heading } from '@/components/Shared';
import Opening from '@/components/Opening';
import Divisions from '@/components/Divisions';
import Periods from '@/components/Periods';
import FollowUp from '@/components/FollowUp';

export default function Overview() {
  const { people } = useReport();
  return (
    <>
      <section className="opening" aria-labelledby="report">
        <Heading />
        {people.data ? <Opening people={people.data} /> : (
          <div className="wrap distribution-layout">
            <Status resource={people} />
            {!people.failed && <Status />}
          </div>
        )}
      </section>
      {people.data && <>
        <Divisions people={people.data} />
        <Periods />
        <FollowUp people={people.data} />
      </>}
    </>
  );
}
