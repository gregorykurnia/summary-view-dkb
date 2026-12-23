import type { SVGProps } from 'react';

/** Line icons on a 24 px grid. Size and colour come from the CSS around them. */
const PATHS = {
  summary: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  division: <path d="M3 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M15 9h4a2 2 0 0 1 2 2v10M2 21h20M7 7h.5M10.5 7H11m-4 4h.5m3 0h.5M8 21v-5h2v5" />,
  list: <><rect x="2" y="4" width="20" height="16" rx="3" /><circle cx="8.5" cy="10" r="2.1" /><path d="M5.5 16c.7-3 5.3-3 6 0M15 10h4m-4 4h3" /></>,
  scores: <path d="M4 20v-6m7 6V9m7 11v-8M3 9l7-6 5 3 6-4" />,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7.5 3v4m9-4v4M3 10h18m-13.5 4h1m3.5 0h4.5m-9 3.5h5" /></>,
  talent: <><circle cx="12" cy="5" r="3" /><path d="M3 20v-2a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2zm11 0v-2a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2zM12 8v4M6.5 16v-4h11v4" /></>,
  check: <path d="m5 12 4.5 4.5L19 6.5" />,
  down: <path d="m6 9 6 6 6-6" />,
  done: <path d="M21 11v1a9 9 0 1 1-6-8.5M9 10.5l3.4 3.4L21 5" />,
  people: <><circle cx="9.5" cy="7.5" r="3.8" /><path d="M2.5 20v-1.5c0-3.1 3-5 7-5s7 1.9 7 5V20M16 4a3.6 3.6 0 0 1 .4 6.8m2 3.2c2.1.8 3.1 2.3 3.1 4.5V20" /></>,
  award: <><circle cx="12" cy="9" r="6.5" /><path d="M8 14.3 6.8 22l5.2-3 5.2 3-1.2-7.7" /><path strokeWidth="1.6" d="m9.5 9 1.8 1.8 3.2-3.6" /></>,
  document: <><path d="M13.5 2.5H6.8a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h10.4a2 2 0 0 0 2-2v-11z" /><path d="M13.5 2.5v6h5.7M8.5 12.5h7m-7 4H14" /></>,
  info: <><circle cx="12" cy="12" r="9.2" /><path d="M12 11.5V16m0-8.5v.2" strokeWidth="2.2" /></>,
  bulb: <path d="M9 17c-.1-2.8-4-3.8-4-8a7 7 0 0 1 14 0c0 4.2-3.9 5.2-4 8zM9.7 20h4.6M11 22h2M12 17v-6m-2-2 2 2 2-2" />,
  search: <><circle cx="10.7" cy="10.7" r="6.9" /><path d="m16 16 4.8 4.8" /></>,
};

export type IconName = keyof typeof PATHS;

export default function Icon({ name, ...props }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" {...props}>{PATHS[name]}</svg>;
}
