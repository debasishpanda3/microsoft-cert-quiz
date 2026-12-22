'use client';

/**
 * components/vendors/VendorCatalog.tsx
 *
 * Filterable vendor list. Vendors with quizzes here link to their exams; the rest get a
 * "Request" button that saves the vendor via lib/exam-requests.
 */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Search, Send, X } from 'lucide-react';
import { saveExamRequest } from '@/lib/exam-requests';

export interface VendorCatalogEntry {
  name: string;
  examCount?: number;
  exams: { id: string; code: string; title: string; quizHref: string }[];
}

export function VendorCatalog({ vendors }: { vendors: VendorCatalogEntry[] }) {
  const [query, setQuery] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [requested, setRequested] = useState<Set<string>>(new Set());
  const [error, setError] = useState('');

  const q = query.trim().toLowerCase();
  const shown = useMemo(
    () =>
      vendors.filter(
        (v) => (!q || v.name.toLowerCase().includes(q)) && (!availableOnly || v.exams.length > 0),
      ),
    [vendors, q, availableOnly],
  );

  function request(name: string) {
    const result = saveExamRequest(`${name} exams`, 'Requested from the vendor catalog');
    // A duplicate means it was already requested, which is the state we want to show.
    if (!result.ok && !result.error.includes('already')) {
      setError(result.error);
      return;
    }
    setError('');
    setRequested((prev) => new Set(prev).add(name));
  }

  return (
    <div>
      <div className="mx-auto flex max-w-xl flex-col gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Filter vendors"
            placeholder={`Filter ${vendors.length} vendors (e.g. cisco, comptia)`}
            className="w-full rounded-lg border border-slate-700 bg-nf-surface py-2.5 pl-10 pr-10 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-blue-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear filter"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
            className="h-4 w-4 accent-blue-500"
          />
          Only vendors with quizzes here
        </label>
      </div>

      <p role="status" aria-live="polite" className="mt-3 text-center text-sm text-red-400">
        {error}
      </p>

      {shown.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-400">No vendors match &ldquo;{query.trim()}&rdquo;.</p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((v) => {
            const has = v.exams.length > 0;
            return (
              <li
                key={v.name}
                className={`rounded-lg border p-4 ${has ? 'border-blue-500/40 bg-blue-600/5' : 'border-slate-800 bg-nf-surface'}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-sm font-bold text-white">{v.name}</h2>
                  {v.examCount !== undefined && (
                    <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                      {v.examCount} {v.examCount === 1 ? 'exam' : 'exams'}
                    </span>
                  )}
                </div>

                {has ? (
                  <ul className="mt-2 space-y-1">
                    {v.exams.map((e) => (
                      <li key={e.id}>
                        <Link
                          href={e.quizHref}
                          title={e.title}
                          className="text-xs text-sky-400 hover:text-sky-300"
                        >
                          {e.code}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : requested.has(v.name) ? (
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Requested
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => request(v.name)}
                    title={`Request ${v.name} exams`}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-300 transition hover:border-blue-500 hover:text-white"
                  >
                    <Send className="h-3.5 w-3.5" /> Request this exam
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
