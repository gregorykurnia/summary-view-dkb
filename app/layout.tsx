import type { Metadata } from 'next';
import { Figtree } from 'next/font/google';
import './globals.css';
import './styles/base.css';
import './styles/summary.css';
import './styles/division.css';
import './styles/employees.css';
import './styles/scores.css';
import './styles/periods.css';
import './styles/talent.css';

const figtree = Figtree({ subsets: ['latin'], variable: '--font' });

export const metadata: Metadata = {
  title: 'Performance Appraisal — Delamibrands',
  description: 'Internal HR dashboard for the Delamibrands performance appraisal',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={figtree.variable}>
      <body>{children}</body>
    </html>
  );
}
