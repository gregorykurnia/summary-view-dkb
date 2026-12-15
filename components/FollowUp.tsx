import Link from 'next/link';
import { headcount, score, selectPeople, type Person } from '@/lib/report';

function Group({ people, grade, title }: { people: Person[]; grade: string; title: string }) {
  const lowFirst = grade === 'D';
  const rows = selectPeople(people, { grade }, { key: 'final', direction: lowFirst ? 'asc' : 'desc' });
  return (
    <div className={lowFirst ? 'd' : 'a'}>
      <h3><b>{grade.replace(',', ' / ')}</b>{title}<span>{headcount(rows.length)}</span></h3>
      <ul>
        {rows.slice(0, 5).map(person => (
          <li key={person.username}><span>{person.name}</span><b>{score(person.finalScore)}</b></li>
        ))}
      </ul>
      {rows.length > 0 && <Link aria-label={'All ' + rows.length + ' · ' + title}
        href={'/people?grade=' + grade + (lowFirst ? '&dir=asc' : '')}>All {rows.length}</Link>}
    </div>
  );
}

export default function FollowUp({ people }: { people: Person[] }) {
  return (
    <section className="wrap follow" id="follow-up" aria-labelledby="follow-title">
      <header className="follow-head">
        <h2 id="follow-title">Follow-up</h2>
        <Link href="/people">People
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7">
            <path d="M1 10h17m-7-7 7 7-7 7" />
          </svg>
        </Link>
      </header>
      <p className="subline">Names and final scores</p>
      <div className="follow-groups">
        <Group people={people} grade={people.some(p => p.grade === 'S') ? 'S,A' : 'A'} title="High performers" />
        <Group people={people} grade="D" title="Needs attention" />
      </div>
    </section>
  );
}
