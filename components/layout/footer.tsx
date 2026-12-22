/**
 * components/layout/footer.tsx
 *
 * Site footer (Server Component). Brand block, quick links and a disclaimer / bottom row.
 */
import Link from 'next/link';
import { Zap } from 'lucide-react';
import { V1_URL } from '@/lib/site-config';

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-nf-bg py-8 px-4 sm:px-6 text-xs text-slate-400">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-6 border-b border-slate-800/60">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-white shadow-md shadow-blue-600/30">
              <Zap className="h-3.5 w-3.5" />
            </div>
            <span className="text-sm font-bold text-white tracking-tight">
              CertQuiz<span className="text-blue-500">.ai</span>
            </span>
            <span className="text-[11px] text-slate-500 ml-2 border-l border-slate-800 pl-2 hidden sm:inline">
              Cloud & AI Exam Preparation
            </span>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs">
            <Link href="/" title="Browse all exams" className="hover:text-white transition-colors">
              Exams
            </Link>
            <Link href="/learn" title="Concept cheatsheets for every exam" className="hover:text-white transition-colors">
              Cheatsheets
            </Link>
            <Link href="/chat" className="text-sky-400 hover:text-sky-300 transition-colors font-medium">
              AI Tutor
            </Link>
            <Link href="/profile" title="Your skills, XP and badges" className="hover:text-white transition-colors">
              Skills Wall
            </Link>
            <Link href="/kt" title="Developer knowledge transfer and architecture notes" className="text-slate-400 hover:text-emerald-400 transition-colors">
              Dev KT
            </Link>
            {/* Link to the frozen v1 deployment — only shown when NEXT_PUBLIC_V1_URL is set */}
            {V1_URL && (
              <a href={V1_URL} className="text-slate-400 hover:text-amber-400 transition-colors">
                Classic UI (v1)
              </a>
            )}
          </div>
        </div>

        {/* Disclaimer / Bottom Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-4 text-[11px] text-slate-500">
          <span>© {new Date().getFullYear()} CertQuiz.ai • Free active recall practice exams.</span>
          <span>Not affiliated with Microsoft, Anthropic, Databricks, SAP, or Salesforce.</span>
        </div>

        <p className="mt-4 border-t border-slate-800/60 pt-4 text-center text-xs text-slate-500">
          Made with IBM Bob
        </p>
      </div>
    </footer>
  );
}
