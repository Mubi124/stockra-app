import type { Metadata } from 'next';
import { Outfit, Syne } from 'next/font/google';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
});

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-syne',
});

export const metadata: Metadata = {
  title: 'Stockra — Warehouse Dashboard (Dark Glassmorphic Bento)',
  description: 'Production-ready full-stack warehouse dashboard built with Next.js, Tailwind CSS, and Bento Grid glassmorphism.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${outfit.variable} ${syne.variable}`}>
      <body className="font-sans bg-slate-950 text-slate-100 antialiased min-h-screen selection:bg-indigo-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
