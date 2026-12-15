'use client';

/**
 * app/search/page.tsx
 *
 * Search page (/search?q=...). Page header and search input, suggested topics before searching,
 * a no-results state, and results grouped into Articles and Questions (expandable cards).
 * Wrapped in Suspense because it reads search params.
 */
import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Search, BookOpen, HelpCircle, ChevronDown, ChevronUp, ExternalLink, Lightbulb } from 'lucide-react';
import { search, mergeLearnResults, SUGGESTED_TOPICS, SearchResult, ArticleResult, QuestionResult } from '@/lib/search';
import type { MSLearnModule } from '@/lib/ms-learn-client';

// ─── Cert colour map ─────────────────────────────────────────────────────────
const CERT_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  'AZ-900': { bg: 'rgba(59,130,246,0.1)',   text: '#3b82f6', border: 'rgba(59,130,246,0.3)' },
  'AB-900': { bg: 'rgba(139,92,246,0.1)',  text: '#8b5cf6', border: 'rgba(139,92,246,0.3)' },
  'AZ-102': { bg: 'rgba(20,184,166,0.1)',  text: '#14b8a6', border: 'rgba(20,184,166,0.3)' },
  'AZ-204': { bg: 'rgba(249,115,22,0.1)',  text: '#f97316', border: 'rgba(249,115,22,0.3)' },
};

function getCertStyle(cert: string) {
  return CERT_COLORS[cert] ?? { bg: 'rgba(100,116,139,0.1)', text: '#64748b', border: 'rgba(100,116,139,0.3)' };
}

// ─── Article Card ─────────────────────────────────────────────────────────────
function ArticleCard({ result }: { result: ArticleResult }) {
  const [expanded, setExpanded] = useState(false);
  const cs = getCertStyle(result.cert);
  const isLiveModule = result.id.startsWith('ms-learn-');

  return (
    <div
      className="rounded-xl border p-5 transition-shadow hover:shadow-md"
      style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
    >
      {/* Header */}
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
            style={{ background: cs.bg }}
          >
            <BookOpen className="h-4 w-4" style={{ color: cs.text }} />
          </div>
          <div>
            <h3 className="font-semibold leading-snug" style={{ color: 'var(--foreground)' }}>
              {result.title}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2 py-0.5 text-xs font-semibold"
                style={{ background: cs.bg, color: cs.text, border: `1px solid ${cs.border}` }}
              >
                {result.cert}
              </span>
              {isLiveModule && (
                <span
                  className="rounded-full px-2 py-0.5 text-xs font-semibold"
                  style={{ background: 'rgba(34,197,94,0.1)', color: '#16a34a', border: '1px solid rgba(34,197,94,0.3)' }}
                >
                  MS Learn
                </span>
              )}
              <span className="text-xs" style={{ color: 'var(--muted)' }}>
                {result.topic}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Summary */}
      <p className="mb-3 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
        {result.summary}
      </p>

      {/* Expanded detail */}
      {expanded && (
        <div
          className="mb-3 rounded-lg border-l-2 py-2 pl-4 pr-3 text-sm leading-relaxed"
          style={{ borderColor: cs.text, background: cs.bg, color: 'var(--foreground)' }}
        >
          {result.detail}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-1.5 text-xs font-medium transition-colors hover:opacity-80"
          style={{ color: cs.text }}
        >
          {expanded ? (
            <><ChevronUp className="h-3.5 w-3.5" /> Less detail</>
          ) : (
            <><ChevronDown className="h-3.5 w-3.5" /> More detail</>
          )}
        </button>
        <a
          href={result.learnUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs font-medium transition-colors hover:opacity-80"
          style={{ color: cs.text }}
        >
          <ExternalLink className="h-3 w-3" /> MS Learn
        </a>
        <Link
          href={result.quizHref}
          className="ml-auto rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          style={{ background: cs.text }}
        >
          Practice Quiz →
        </Link>
      </div>
    </div>
  );
}

// ─── Question Card ────────────────────────────────────────────────────────────
function QuestionCard({ result }: { result: QuestionResult }) {
  const [revealed, setRevealed] = useState(false);
  const cs = getCertStyle(result.cert);
  const letters = ['A', 'B', 'C', 'D'];

  return (
    <div
      className="rounded-xl border p-5 transition-shadow hover:shadow-md"
      style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
    >
      {/* Header */}
      <div className="mb-3 flex items-start gap-3">
        <div
          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
          style={{ background: cs.bg }}
        >
          <HelpCircle className="h-4 w-4" style={{ color: cs.text }} />
        </div>
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-2 py-0.5 text-xs font-semibold"
              style={{ background: cs.bg, color: cs.text, border: `1px solid ${cs.border}` }}
            >
              {result.cert}
            </span>
            {result.source && (
              <span
                className="rounded-full px-2 py-0.5 text-xs font-semibold"
                style={
                  result.source === 'dump'
                    ? { background: 'rgba(245,158,11,0.1)', color: '#b45309', border: '1px solid rgba(245,158,11,0.3)' }
                    : { background: 'rgba(100,116,139,0.1)', color: '#64748b', border: '1px solid rgba(100,116,139,0.3)' }
                }
              >
                {result.source === 'dump' ? 'Exam Dump' : 'Curated'}
              </span>
            )}
            <span className="text-xs" style={{ color: 'var(--muted)' }}>{result.topic}</span>
          </div>
          <p className="font-semibold leading-snug" style={{ color: 'var(--foreground)' }}>
            {result.question}
          </p>
        </div>
      </div>

      {/* Options */}
      <div className="mb-3 space-y-1.5">
        {result.options.map((opt, i) => {
          const isCorrect = i === result.correctAnswer;
          const showCorrect = revealed && isCorrect;
          return (
            <div
              key={i}
              className="flex items-start gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors"
              style={
                showCorrect
                  ? { background: 'rgba(22,163,74,0.1)', border: '1px solid rgba(22,163,74,0.3)' }
                  : { background: 'var(--background)', border: '1px solid var(--border)' }
              }
            >
              <span
                className="shrink-0 rounded-full px-1.5 py-0.5 text-xs font-bold"
                style={
                  showCorrect
                    ? { background: '#16a34a', color: '#fff' }
                    : { background: 'var(--border)', color: 'var(--muted)' }
                }
              >
                {letters[i]}
              </span>
              <span style={{ color: showCorrect ? 'var(--foreground)' : 'var(--muted)' }}>
                {opt}
              </span>
            </div>
          );
        })}
      </div>

      {/* Explanation (revealed) */}
      {revealed && (
        <div
          className="mb-3 rounded-lg border-l-2 py-2 pl-4 pr-3 text-sm leading-relaxed"
          style={{ borderColor: '#16a34a', background: 'rgba(22,163,74,0.06)', color: 'var(--foreground)' }}
        >
          <strong style={{ color: '#16a34a' }}>Explanation: </strong>
          {result.explanation}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setRevealed((v) => !v)}
          className="flex items-center gap-1.5 text-xs font-medium transition-colors hover:opacity-80"
          style={{ color: cs.text }}
        >
          {revealed ? (
            <><ChevronUp className="h-3.5 w-3.5" /> Hide answer</>
          ) : (
            <><ChevronDown className="h-3.5 w-3.5" /> Reveal answer</>
          )}
        </button>
        <Link
          href={result.quizHref}
          className="ml-auto rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
          style={{ background: cs.text }}
        >
          Take Quiz →
        </Link>
      </div>
    </div>
  );
}

// ─── Inner page (uses useSearchParams — must be inside Suspense) ──────────────
function SearchPageInner() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') ?? '';

  const [query, setQuery] = useState(initialQ);
  const [results, setResults] = useState<SearchResult[]>(() =>
    initialQ.length >= 2 ? search(initialQ) : []
  );
  const [debouncedQuery, setDebouncedQuery] = useState(initialQ);
  const [msLearnModules, setMsLearnModules] = useState<MSLearnModule[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Fetch all MS Learn modules once on mount — merged into search results
  useEffect(() => {
    fetch('/api/ms-learn')
      .then((r) => (r.ok ? r.json() : []))
      .then((data: MSLearnModule[]) => setMsLearnModules(data))
      .catch(() => { /* silent — search works fine without live modules */ });
  }, []);

  // Auto-focus
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Debounce
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 220);
    return () => clearTimeout(t);
  }, [query]);

  // Run search when debounced query or module list changes
  useEffect(() => {
    if (debouncedQuery.trim().length < 2) { setResults([]); return; }
    const base = search(debouncedQuery);
    setResults(mergeLearnResults(base, msLearnModules, debouncedQuery));
  }, [debouncedQuery, msLearnModules]);

  const articles = results.filter((r): r is ArticleResult => r.kind === 'article');
  const questions = results.filter((r): r is QuestionResult => r.kind === 'question');
  const hasResults = results.length > 0;
  const hasQuery = query.trim().length >= 2;

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">

      {/* ── Page Header ── */}
      <div className="mb-10 text-center">
        <div
          className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl"
          style={{ background: 'rgba(59,130,246,0.12)' }}
        >
          <Search className="h-7 w-7" style={{ color: 'var(--accent)' }} />
        </div>
        <h1 className="mb-2 text-3xl font-black" style={{ color: 'var(--foreground)' }}>
          Search CertQuiz
        </h1>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          Search across AZ-900, AB-900, AZ-102 &amp; AZ-204 — concepts, terms, and practice questions.
        </p>
      </div>

      {/* ── Search Input ── */}
      <div className="relative mb-8">
        <Search
          className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 pointer-events-none"
          style={{ color: 'var(--muted)' }}
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. IaaS, Cosmos DB, Power Automate flows, RBAC…"
          className="w-full rounded-2xl border py-4 pl-12 pr-5 text-base outline-none transition-all"
          style={{
            borderColor: 'var(--border)',
            background: 'var(--surface)',
            color: 'var(--foreground)',
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--accent)'; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; }}
        />
      </div>

      {/* ── Suggested Topics (shown before search) ── */}
      {!hasQuery && (
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Lightbulb className="h-4 w-4" style={{ color: 'var(--muted)' }} />
            <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
              Suggested topics
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_TOPICS.map((topic) => (
              <button
                key={topic}
                onClick={() => setQuery(topic)}
                className="rounded-full border px-3 py-1.5 text-xs font-medium transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                style={{ borderColor: 'var(--border)', color: 'var(--muted)', background: 'var(--surface)' }}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── No Results ── */}
      {hasQuery && !hasResults && (
        <div className="py-12 text-center">
          <div className="mb-3 text-4xl">🔍</div>
          <p className="mb-1 font-semibold" style={{ color: 'var(--foreground)' }}>
            No results for "{query}"
          </p>
          <p className="mb-6 text-sm" style={{ color: 'var(--muted)' }}>
            Try a shorter search term or browse the topics below.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {SUGGESTED_TOPICS.slice(0, 8).map((topic) => (
              <button
                key={topic}
                onClick={() => setQuery(topic)}
                className="rounded-full border px-3 py-1.5 text-xs font-medium transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                style={{ borderColor: 'var(--border)', color: 'var(--muted)', background: 'var(--surface)' }}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Results ── */}
      {hasResults && (
        <div>
          {/* Result count */}
          <p className="mb-5 text-sm" style={{ color: 'var(--muted)' }}>
            <strong style={{ color: 'var(--foreground)' }}>{results.length}</strong> result{results.length !== 1 ? 's' : ''} for{' '}
            <strong style={{ color: 'var(--foreground)' }}>"{debouncedQuery}"</strong>
            {articles.length > 0 && questions.length > 0 && (
              <> — {articles.length} article{articles.length !== 1 ? 's' : ''}, {questions.length} question{questions.length !== 1 ? 's' : ''}</>
            )}
          </p>

          {/* Articles section */}
          {articles.length > 0 && (
            <section className="mb-8">
              <h2
                className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--muted)' }}
              >
                <BookOpen className="h-3.5 w-3.5" />
                Concepts &amp; Articles
              </h2>
              <div className="space-y-3">
                {articles.map((r) => (
                  <ArticleCard key={r.id} result={r} />
                ))}
              </div>
            </section>
          )}

          {/* Questions section */}
          {questions.length > 0 && (
            <section>
              <h2
                className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--muted)' }}
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Practice Questions
              </h2>
              <div className="space-y-3">
                {questions.map((r) => (
                  <QuestionCard key={r.id} result={r} />
                ))}
              </div>
            </section>
          )}

          {/* Bottom nav links */}
          <div
            className="mt-10 flex flex-wrap items-center justify-center gap-3 rounded-xl border p-4 text-sm"
            style={{ borderColor: 'var(--border)', background: 'var(--surface)', color: 'var(--muted)' }}
          >
            <span>Browse by cert:</span>
            {(['AZ-900', 'AB-900', 'AZ-102', 'AZ-204'] as const).map((cert) => {
              const cs = getCertStyle(cert);
              return (
                <button
                  key={cert}
                  onClick={() => setQuery(cert)}
                  className="rounded-full px-3 py-1 text-xs font-semibold transition-opacity hover:opacity-80"
                  style={{ background: cs.bg, color: cs.text, border: `1px solid ${cs.border}` }}
                >
                  {cert}
                </button>
              );
            })}
            <Link href="/learn" className="ml-2 text-xs font-medium hover:underline" style={{ color: 'var(--accent)' }}>
              Open Cheatsheets →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Default export wraps inner component with Suspense ──────────────────────
export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div
            className="h-10 w-10 animate-spin rounded-full border-4 border-t-transparent"
            style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }}
          />
        </div>
      }
    >
      <SearchPageInner />
    </Suspense>
  );
}

// Made with Bob
