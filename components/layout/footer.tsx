import Link from 'next/link';
import { Zap } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#060913] py-8 px-4 sm:px-6 text-xs text-slate-400">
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
            <Link href="/" className="hover:text-white transition-colors">
              Exams
            </Link>
            <Link href="/learn" className="hover:text-white transition-colors">
              Cheatsheets
            </Link>
            <Link href="/chat" className="text-sky-400 hover:text-sky-300 transition-colors font-medium">
              AI Tutor
            </Link>
            <Link href="/profile" className="hover:text-white transition-colors">
              Skills Wall
            </Link>
            <Link href="/kt" className="text-slate-400 hover:text-emerald-400 transition-colors">
              Dev KT
            </Link>
          </div>
        </div>

        {/* Disclaimer / Bottom Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-4 text-[11px] text-slate-500">
          <span>© {new Date().getFullYear()} CertQuiz.ai • Free active recall practice exams.</span>
          <span>Not affiliated with Microsoft, Anthropic, Databricks, SAP, or Salesforce.</span>
        </div>
      </div>
    </footer>
  );
}
