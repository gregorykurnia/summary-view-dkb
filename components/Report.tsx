'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Person, Periods } from '@/lib/report';

function useData<T>(url: string) {
  const [data, setData] = useState<T>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Could not load');
        return response.json();
      })
      .then(setData)
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [url, attempt]);

  function retry() {
    setFailed(false);
    setAttempt(n => n + 1);
  }
  return { data, failed, retry };
}

type Data<T> = ReturnType<typeof useData<T>>;
const ReportContext = createContext<{ people: Data<Person[]>; periods: Data<Periods> } | null>(null);
export const useReport = () => useContext(ReportContext)!;

export function Status({ resource }: { resource?: Data<unknown> }) {
  return resource?.failed ? (
    <div className="status" role="alert">
      Could not load results. <button onClick={resource.retry}>Try again</button>
    </div>
  ) : (
    <div className="placeholder" role="status"><span className="sr">Loading results…</span></div>
  );
}

const sections = ['divisions', 'periods', 'follow-up'];
const links = [
  ['/', 'Overview'], ['/people', 'People'], ['/#divisions', 'Divisions'],
  ['/#periods', 'Periods'], ['/#follow-up', 'Follow-up'],
];

function Masthead({ ready }: { ready: boolean }) {
  const path = usePathname();
  const [active, setActive] = useState('/');

  useEffect(() => {
    if (path !== '/' || !ready) return;
    const targets = sections.map(id => document.getElementById(id)!);
    function update() {
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const anchor = targets.find(el => '#' + el.id === location.hash);
      const current = targets.filter(el => el.getBoundingClientRect().top <= 100).pop();
      if (atEnd && anchor && anchor.getBoundingClientRect().top >= 54) {
        setActive('/' + location.hash);
      } else {
        setActive(atEnd ? '/#follow-up' : current ? '/#' + current.id : '/');
      }
    }
    function jump() {
      targets.find(el => '#' + el.id === location.hash)?.scrollIntoView();
      update();
    }
    jump();
    window.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    window.addEventListener('hashchange', jump);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('hashchange', jump);
    };
  }, [path, ready]);

  return (
    <header className="mast">
      <div className="wrap mast-inner">
        <span className="client">Delamibrands</span>
        <nav aria-label="Appraisal report">
          {links.map(([href, label]) => {
            const current = (path === '/people' ? path : active) === href;
            const aria = current ? (href.includes('#') ? 'location' : 'page') : undefined;
            return path === '/' && href.startsWith('/#')
              ? <a key={href} href={href} aria-current={aria}>{label}</a>
              : <Link key={href} href={href} aria-current={aria}>{label}</Link>;
          })}
        </nav>
        <span className="credit">Prepared by <b>DEUS</b></span>
      </div>
    </header>
  );
}

export default function Report({ children }: { children: React.ReactNode }) {
  const people = useData<Person[]>('/api/pa-data');
  const periods = useData<Periods>('/api/pa-period-data');
  return (
    <ReportContext.Provider value={{ people, periods }}>
      <Masthead ready={!!people.data} />
      <main>{children}</main>
    </ReportContext.Provider>
  );
}
