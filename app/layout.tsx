import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Performance Appraisal — Delamibrands',
  description: 'Internal HR dashboard for the Delamibrands performance appraisal',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-[#F8FAFC] min-h-screen`}>{children}</body>
    </html>
  );
}
