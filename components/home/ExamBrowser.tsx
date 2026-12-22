'use client';

/**
 * components/home/ExamBrowser.tsx
 *
 * Exam search bar plus the exam card grids. With no query it shows one section per category;
 * with 2+ characters it shows a single ranked list of matches (lib/exam-search.ts).
 */
import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { searchExams } from '@/lib/exam-search';
import { ContentRow } from './ContentRow';
import type { ExamCardData } from './home-data';

export interface ExamSection {
  title: string;
  exams: ExamCardData[];
}

export function ExamBrowser({ sections }: { sections: ExamSection[] }) {
  const [query, setQuery] = useState('');

  const byId = useMemo(() => {
    const map = new Map<string, ExamCardData>();
    for (const s of sections) for (const e of s.exams) map.set(e.id, e);
    return map;
  }, [sections]);

  const trimmed = query.trim();
  const searching = trimmed.length >= 2;

  const results = useMemo(() => {
    if (!searching) return [];
    return searchExams(trimmed, byId.size)
      .map((r) => byId.get(r.exam.id))
      .filter((e): e is ExamCardData => Boolean(e));
  }, [searching, trimmed, byId]);

  return (
    <div>
      <div className="px-[4%] pb-2">
        <div className="relative mx-auto max-w-xl">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search exams"
            title="Search by exam code, name or topic"
            placeholder={`Search ${byId.size} exams by code, name or topic (e.g. az104, aws, security)`}
            className="w-full rounded-lg border border-slate-700 bg-nf-surface py-2.5 pl-10 pr-10 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-blue-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              title="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div role="status" aria-live="polite">
        {searching && results.length === 0 && (
          <p className="px-[4%] py-10 text-center text-sm text-slate-400">
            No exams match &ldquo;{trimmed}&rdquo;. Try a shorter term, or request it below.
          </p>
        )}
      </div>

      {searching ? (
        <ContentRow title={`Results for “${trimmed}”`} exams={results} />
      ) : (
        sections.map((s) => <ContentRow key={s.title} title={s.title} exams={s.exams} />)
      )}
    </div>
  );
}
