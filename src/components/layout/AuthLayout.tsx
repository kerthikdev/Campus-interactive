import React from 'react';
import { Command, BookOpen, Terminal, ArrowUpRight } from 'lucide-react';
import { OrivianLogo } from '../ui/OrivianLogo';
import { Link } from 'react-router-dom';
export function AuthLayout({children}: {children: React.ReactNode}) {
  return <main className="min-h-screen bg-gray-50 dark:bg-gray-950 grid lg:grid-cols-2">
    <section className="hidden lg:flex flex-col justify-between p-12 xl:p-20 bg-primary-100/50 dark:bg-primary-950 border-r border-gray-200 dark:border-gray-800">
      <Link to="/login" className="inline-flex items-center gap-3 w-fit font-semibold text-2xl tracking-tight"><OrivianLogo size="lg" /></Link>
      <div className="py-12 max-w-lg"><p className="workspace-eyebrow mb-5">Your engineering journey</p><h1 className="text-3xl xl:text-4xl font-semibold leading-tight tracking-tight">Space to learn.<br />Confidence to build.</h1><p className="text-gray-600 dark:text-gray-300 mt-6 leading-relaxed max-w-md">Build practical DevOps skills with clear learning paths and a lab you can make your own.</p><div className="mt-10 space-y-5 text-sm text-gray-700 dark:text-gray-300"><p className="flex items-center gap-3"><BookOpen size={18} />20 tracks, from Linux to SRE</p><p className="flex items-center gap-3"><Terminal size={18} />Hands-on practice on your own server</p><p className="flex items-center gap-3"><ArrowUpRight size={18} />Personal progress, at your pace</p></div></div>
      <p className="text-xs text-gray-600 dark:text-gray-400">A quieter workspace for focused learning.</p>
    </section>
    <section className="flex items-center justify-center px-5 py-12 sm:px-10"><div className="w-full max-w-md"><Link to="/login" className="lg:hidden inline-flex mb-8 rounded-lg"><OrivianLogo size="md" /></Link>{children}</div></section>
  </main>;
}
