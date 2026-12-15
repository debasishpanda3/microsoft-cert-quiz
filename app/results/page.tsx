'use client';

/**
 * app/results/page.tsx
 *
 * Results dashboard (/results). Page header, summary stat cards, pass-rate bar,
 * per-certification breakdown cards (stats, sparkline, topic breakdown) and recent attempts list.
 */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Clock, Award, Calendar, TrendingUp, BarChart2,
  BookOpen, Target, Zap, ChevronRight, Trash2, AlertCircle,
} from 'lucide-react';
import { QuizResult } from '@/types';
import { getQuizResults, clearQuizResults } from '@/lib/storage';
import { formatTime } from '@/lib/utils';

// ─── helpers ─────────────────────────────────────────────────────────────────

const CERT_LABELS: Record<string, { label: string; color: string; quizHref: string }> = {
  'az-900': { label: 'AZ-900', color: 'blue', quizHref: '/quiz' },
  'ab-900': { label: 'AB-900', color: 'purple', quizHref: '/exam/ab-900' },
  'az-102': { label: 'AZ-102', color: 'teal', quizHref: '/exam/az-102' },
  'az-204': { label: 'AZ-204', color: 'orange', quizHref: '/exam/az-204' },
};

function certLabel(certId: string) {
  return CERT_LABELS[certId] ?? { label: certId.toUpperCase(), color: 'blue', quizHref: '/' };
}

function scoreColor(score: number) {
  if (score >= 80) return 'text-emerald-400';
  if (score >= 70) return 'text-sky-400';
  if (score >= 50) return 'text-amber-400';
  return 'text-brand-hover';
}

function scoreBg(score: number) {
  if (score >= 80) return 'bg-emerald-500';
  if (score >= 70) return 'bg-sky-500';
  if (score >= 50) return 'bg-amber-500';
  return 'bg-brand';
}

// tiny inline SVG sparkline (no dep)
function Sparkline({ values, width = 120, height = 36 }: { values: number[]; width?: number; height?: number }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 4) - 2;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline
        points={pts.join(' ')}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        className="text-brand"
      />
      {values.map((v, i) => {
        const x = (i / (values.length - 1)) * width;
        const y = height - ((v - min) / range) * (height - 4) - 2;
        return (
          <circle
            key={i}
            cx={x.toFixed(1)}
            cy={y.toFixed(1)}
            r="3"
            className="fill-brand"
          />
        );
      })}
    </svg>
  );
}

// ─── per-cert stat card ───────────────────────────────────────────────────────

function CertCard({ certId, results }: { certId: string; results: QuizResult[] }) {
  const info = certLabel(certId);
  const scores = results.map((r) => r.score);
  const best = Math.max(...scores);
  const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  const latest = results[0];
  const trend = scores.length >= 2 ? scores[0] - scores[1] : null;

  // topic breakdown from latest result
  const topicMap: Record<string, { correct: number; total: number }> = {};
  latest.answers.forEach((a) => {
    const t = (a as any).topic ?? 'General';
    if (!topicMap[t]) topicMap[t] = { correct: 0, total: 0 };
    topicMap[t].total++;
    if (a.isCorrect) topicMap[t].correct++;
  });

  return (
    <div className="nf-card overflow-hidden rounded-md bg-nf-surface ring-1 ring-white/10">
      {/* header */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="rounded-sm bg-brand px-2.5 py-1 text-xs font-black tracking-wider text-white">
            {info.label}
          </span>
          <span className="text-sm text-slate-400">{results.length} attempt{results.length !== 1 ? 's' : ''}</span>
        </div>
        {trend !== null && (
          <span className={`text-xs font-bold ${trend > 0 ? 'text-emerald-400' : trend < 0 ? 'text-brand-hover' : 'text-slate-400'}`}>
            {trend > 0 ? `↑ +${trend}%` : trend < 0 ? `↓ ${trend}%` : '→ 0%'} vs prev
          </span>
        )}
      </div>

      {/* stats row */}
      <div className="grid grid-cols-3 divide-x divide-white/10 border-b border-white/10">
        {[
          { label: 'Best', value: `${best}%` },
          { label: 'Avg', value: `${avg}%` },
          { label: 'Latest', value: `${latest.score}%` },
        ].map(({ label, value }) => (
          <div key={label} className="py-4 text-center">
            <div className={`text-xl font-black ${scoreColor(parseInt(value))}`}>{value}</div>
            <div className="text-xs text-slate-400">{label}</div>
          </div>
        ))}
      </div>

      {/* sparkline */}
      {scores.length >= 2 && (
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3">
          <span className="text-xs text-slate-400">Score trend</span>
          <Sparkline values={[...scores].reverse()} />
        </div>
      )}

      {/* topic breakdown */}
      <div className="px-5 py-4">
        <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
          Topic accuracy (latest attempt)
        </div>
        <div className="space-y-2">
          {Object.entries(topicMap).map(([topic, { correct, total }]) => {
            const pct = Math.round((correct / total) * 100);
            return (
              <div key={topic}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="max-w-[70%] truncate text-slate-300">{topic}</span>
                  <span className={`font-bold ${scoreColor(pct)}`}>{correct}/{total}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all ${scoreBg(pct)}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* footer */}
      <div className="flex gap-2 px-5 pb-4">
        <Link
          href={info.quizHref}
          className="inline-flex flex-1 items-center justify-center gap-1 rounded bg-white px-3 py-2 text-sm font-bold text-black transition hover:bg-white/75"
        >
          <Zap className="h-3.5 w-3.5" /> Retake
        </Link>
        <Link
          href={`/results/${latest.id}`}
          className="inline-flex flex-1 items-center justify-center gap-1 rounded bg-slate-500/40 px-3 py-2 text-sm font-bold text-white transition hover:bg-slate-500/25"
        >
          View Details <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

// ─── page ─────────────────────────────────────────────────────────────────────

export default function ResultsPage() {
  const [results, setResults] = useState<QuizResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    const data = getQuizResults();
    data.sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
    setResults(data);
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-nf-bg">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-brand border-t-transparent" />
          <p className="text-slate-400">Loading dashboard…</p>
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="min-h-[70vh] bg-nf-bg px-[4%] py-12">
        <div className="animate-fade-up mx-auto max-w-lg rounded-md bg-nf-surface p-12 text-center ring-1 ring-white/10">
          <BarChart2 className="mx-auto mb-4 h-16 w-16 text-slate-600" />
          <h2 className="mb-2 text-2xl font-black text-white">No Results Yet</h2>
          <p className="mb-6 text-slate-400">
            Complete a practice quiz to see your performance dashboard.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded bg-brand px-6 py-3 font-bold text-white transition hover:bg-brand-hover"
          >
            <BookOpen className="h-4 w-4" /> Choose a Quiz
          </Link>
        </div>
      </div>
    );
  }

  // ── aggregate stats ──
  const totalAttempts = results.length;
  const passedCount = results.filter((r) => r.score >= 70).length;
  const avgScore = Math.round(results.reduce((s, r) => s + r.score, 0) / totalAttempts);
  const bestScore = Math.max(...results.map((r) => r.score));
  const totalTime = results.reduce((s, r) => s + r.timeTaken, 0);

  // group by cert
  const byCert: Record<string, QuizResult[]> = {};
  results.forEach((r) => {
    if (!byCert[r.certificationId]) byCert[r.certificationId] = [];
    byCert[r.certificationId].push(r);
  });

  // recent 10
  const recent = results.slice(0, 10);

  const handleClear = () => {
    if (confirmClear) {
      clearQuizResults();
      setResults([]);
      setConfirmClear(false);
    } else {
      setConfirmClear(true);
    }
  };

  return (
    <div className="min-h-screen bg-nf-bg px-[4%] py-10">
      <div className="mx-auto max-w-5xl">

        {/* ── Page header ── */}
        <div className="animate-fade-up mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="display-heading text-3xl font-black text-white sm:text-4xl">Results Dashboard</h1>
            <p className="mt-1 text-sm text-slate-400">
              Your practice history across all certifications
            </p>
          </div>
          <button
            onClick={handleClear}
            className={`inline-flex items-center gap-2 rounded px-4 py-2 text-sm font-bold transition ${
              confirmClear
                ? 'bg-brand text-white hover:bg-brand-hover'
                : 'bg-slate-500/40 text-white hover:bg-slate-500/25'
            }`}
          >
            <Trash2 className="h-4 w-4" />
            {confirmClear ? 'Confirm clear all' : 'Clear history'}
          </button>
        </div>

        {/* ── Summary stat cards ── */}
        <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { icon: <Target className="h-5 w-5" />, label: 'Total Attempts', value: String(totalAttempts) },
            { icon: <Award className="h-5 w-5" />, label: 'Passed (≥70%)', value: String(passedCount) },
            { icon: <TrendingUp className="h-5 w-5" />, label: 'Avg Score', value: `${avgScore}%` },
            { icon: <BarChart2 className="h-5 w-5" />, label: 'Best Score', value: `${bestScore}%` },
            { icon: <Clock className="h-5 w-5" />, label: 'Total Time', value: formatTime(totalTime) },
          ].map(({ icon, label, value }, i) => (
            <div
              key={label}
              style={{ animationDelay: `${0.05 + i * 0.06}s` }}
              className="animate-fade-up rounded-md bg-nf-surface p-5 ring-1 ring-white/10"
            >
              <div className="mb-2 flex items-center gap-2 text-slate-400">
                <span className="text-brand">{icon}</span>
                <span className="text-xs font-medium">{label}</span>
              </div>
              <div className="text-2xl font-black text-white">{value}</div>
            </div>
          ))}
        </div>

        {/* pass rate bar */}
        <div className="mb-8 rounded-md bg-nf-surface p-5 ring-1 ring-white/10">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-bold text-white">Pass rate</span>
            <span className="text-slate-400">{passedCount} / {totalAttempts} passed (≥70%)</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-brand transition-all duration-700"
              style={{ width: `${Math.round((passedCount / totalAttempts) * 100)}%` }}
            />
          </div>
          <div className="mt-1.5 text-right text-xs text-slate-500">
            {Math.round((passedCount / totalAttempts) * 100)}%
          </div>
        </div>

        {/* ── Per-cert breakdown ── */}
        {Object.keys(byCert).length > 0 && (
          <div className="mb-10">
            <h2 className="mb-4 text-xl font-bold text-white">By Certification</h2>
            <div className="grid gap-5 md:grid-cols-2">
              {Object.entries(byCert).map(([certId, certResults]) => (
                <CertCard key={certId} certId={certId} results={certResults} />
              ))}
            </div>
          </div>
        )}

        {/* ── Recent attempts ── */}
        <div className="overflow-hidden rounded-md bg-nf-surface ring-1 ring-white/10">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <h2 className="font-bold text-white">Recent Attempts</h2>
            <span className="text-xs text-slate-400">Showing last {recent.length}</span>
          </div>
          <div className="divide-y divide-white/10">
            {recent.map((result) => {
              const info = certLabel(result.certificationId);
              const passed = result.score >= 70;
              const date = new Date(result.completedAt);
              return (
                <Link
                  key={result.id}
                  href={`/results/${result.id}`}
                  className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-white/5"
                >
                  {/* score circle */}
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-black text-white ${scoreBg(result.score)}`}>
                    {result.score}%
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-sm bg-white/10 px-2 py-0.5 text-xs font-bold text-white">
                        {info.label}
                      </span>
                      <span className={`rounded-sm px-2 py-0.5 text-xs font-bold ${
                        passed
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-brand/25 text-brand-hover'
                      }`}>
                        {passed ? 'Passed' : 'Failed'}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatTime(result.timeTaken)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Award className="h-3 w-3" />
                        {result.correctCount}/{result.totalQuestions} correct
                      </span>
                    </div>
                  </div>

                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                </Link>
              );
            })}
          </div>
        </div>

        {/* action buttons */}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded bg-white px-6 py-3 font-bold text-black transition hover:bg-white/75"
          >
            <BookOpen className="h-4 w-4" /> Choose a Quiz
          </Link>
        </div>

      </div>
    </div>
  );
}

// Made with Bob
