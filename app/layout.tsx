import type { Metadata } from 'next';
import { Manrope } from 'next/font/google';
import Report from '@/components/Report';
import './globals.css';
import './overview.css';
import './people.css';

const manrope = Manrope({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Delamibrands · Performance appraisal · Semester 1, 2026',
  description: 'Internal HR dashboard for Delamibrands S1 2026 appraisal cycle',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={manrope.className}><Report>{children}</Report></body>
    </html>
  );
}
