'use client';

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
  'ab-900': { label: 'AB-900', color: 'purple', quizHref: '/ab-900-quiz' },
  'az-102': { label: 'AZ-102', color: 'teal', quizHref: '/az-102-quiz' },
  'az-204': { label: 'AZ-204', color: 'orange', quizHref: '/az-204-quiz' },
};

const CERT_BADGE: Record<string, string> = {
  blue:   'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
  purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300',
  teal:   'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300',
  orange: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300',
};

function certLabel(certId: string) {
  return CERT_LABELS[certId] ?? { label: certId.toUpperCase(), color: 'blue', quizHref: '/' };
}

function scoreColor(score: number) {
  if (score >= 80) return 'text-green-600 dark:text-green-400';
  if (score >= 70) return 'text-blue-600 dark:text-blue-400';
  if (score >= 50) return 'text-orange-500 dark:text-orange-400';
  return 'text-red-500 dark:text-red-400';
}

function scoreBg(score: number) {
  if (score >= 80) return 'bg-green-500';
  if (score >= 70) return 'bg-blue-500';
  if (score >= 50) return 'bg-orange-400';
  return 'bg-red-500';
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
        className="text-blue-500 dark:text-blue-400"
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
            className="fill-blue-500 dark:fill-blue-400"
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
    <div className="rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm overflow-hidden">
      {/* header */}
      <div className="flex items-center justify-between px-5 py-4 border-b dark:border-gray-700">
        <div className="flex items-center gap-3">
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${CERT_BADGE[info.color]}`}>
            {info.label}
          </span>
          <span className="text-sm text-gray-500 dark:text-gray-400">{results.length} attempt{results.length !== 1 ? 's' : ''}</span>
        </div>
        {trend !== null && (
          <span className={`text-xs font-semibold ${trend > 0 ? 'text-green-600 dark:text-green-400' : trend < 0 ? 'text-red-500 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'}`}>
            {trend > 0 ? `↑ +${trend}%` : trend < 0 ? `↓ ${trend}%` : '→ 0%'} vs prev
          </span>
        )}
      </div>

      {/* stats row */}
      <div className="grid grid-cols-3 divide-x dark:divide-gray-700 border-b dark:border-gray-700">
        {[
          { label: 'Best', value: `${best}%` },
          { label: 'Avg', value: `${avg}%` },
          { label: 'Latest', value: `${latest.score}%` },
        ].map(({ label, value }) => (
          <div key={label} className="py-4 text-center">
            <div className={`text-xl font-bold ${scoreColor(parseInt(value))}`}>{value}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{label}</div>
          </div>
        ))}
      </div>

      {/* sparkline */}
      {scores.length >= 2 && (
        <div className="px-5 py-3 border-b dark:border-gray-700 flex items-center justify-between gap-4">
          <span className="text-xs text-gray-500 dark:text-gray-400">Score trend</span>
          <Sparkline values={[...scores].reverse()} />
        </div>
      )}

      {/* topic breakdown */}
      <div className="px-5 py-4">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          Topic accuracy (latest attempt)
        </div>
        <div className="space-y-2">
          {Object.entries(topicMap).map(([topic, { correct, total }]) => {
            const pct = Math.round((correct / total) * 100);
            return (
              <div key={topic}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-gray-700 dark:text-gray-300 truncate max-w-[70%]">{topic}</span>
                  <span className={`font-semibold ${scoreColor(pct)}`}>{correct}/{total}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-gray-100 dark:bg-gray-700">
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
      <div className="px-5 pb-4 flex gap-2">
        <Link
          href={info.quizHref}
          className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 dark:bg-blue-700 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 dark:hover:bg-blue-600"
        >
          <Zap className="h-3.5 w-3.5" /> Retake
        </Link>
        <Link
          href={`/results/${latest.id}`}
          className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700"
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
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mx-auto" />
          <p className="text-gray-600 dark:text-gray-400">Loading dashboard…</p>
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-lg rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 p-12 text-center shadow-sm">
          <BarChart2 className="mx-auto mb-4 h-16 w-16 text-gray-300 dark:text-gray-600" />
          <h2 className="mb-2 text-xl font-semibold text-gray-900 dark:text-gray-100">No Results Yet</h2>
          <p className="mb-6 text-gray-600 dark:text-gray-400">
            Complete a practice quiz to see your performance dashboard.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-700"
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
    <div className="container mx-auto px-4 py-10">
      <div className="mx-auto max-w-5xl">

        {/* ── Page header ── */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Results Dashboard</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Your practice history across all certifications
            </p>
          </div>
          <button
            onClick={handleClear}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              confirmClear
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'border dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <Trash2 className="h-4 w-4" />
            {confirmClear ? 'Confirm clear all' : 'Clear history'}
          </button>
        </div>

        {/* ── Summary stat cards ── */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { icon: <Target className="h-5 w-5" />, label: 'Total Attempts', value: String(totalAttempts) },
            { icon: <Award className="h-5 w-5" />, label: 'Passed (≥70%)', value: String(passedCount) },
            { icon: <TrendingUp className="h-5 w-5" />, label: 'Avg Score', value: `${avgScore}%` },
            { icon: <BarChart2 className="h-5 w-5" />, label: 'Best Score', value: `${bestScore}%` },
            { icon: <Clock className="h-5 w-5" />, label: 'Total Time', value: formatTime(totalTime) },
          ].map(({ icon, label, value }) => (
            <div key={label} className="rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 p-5 shadow-sm">
              <div className="mb-2 flex items-center gap-2 text-gray-500 dark:text-gray-400">
                {icon}
                <span className="text-xs font-medium">{label}</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</div>
            </div>
          ))}
        </div>

        {/* pass rate bar */}
        <div className="mb-8 rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 p-5 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium text-gray-700 dark:text-gray-300">Pass rate</span>
            <span className="text-gray-500 dark:text-gray-400">{passedCount} / {totalAttempts} passed (≥70%)</span>
          </div>
          <div className="h-3 w-full rounded-full bg-gray-100 dark:bg-gray-700 overflow-hidden">
            <div
              className="h-full rounded-full bg-green-500 transition-all"
              style={{ width: `${Math.round((passedCount / totalAttempts) * 100)}%` }}
            />
          </div>
          <div className="mt-1.5 text-right text-xs text-gray-400 dark:text-gray-500">
            {Math.round((passedCount / totalAttempts) * 100)}%
          </div>
        </div>

        {/* ── Per-cert breakdown ── */}
        {Object.keys(byCert).length > 0 && (
          <div className="mb-10">
            <h2 className="mb-4 text-lg font-bold text-gray-900 dark:text-gray-100">By Certification</h2>
            <div className="grid gap-5 md:grid-cols-2">
              {Object.entries(byCert).map(([certId, certResults]) => (
                <CertCard key={certId} certId={certId} results={certResults} />
              ))}
            </div>
          </div>
        )}

        {/* ── Recent attempts table ── */}
        <div className="rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b dark:border-gray-700">
            <h2 className="font-bold text-gray-900 dark:text-gray-100">Recent Attempts</h2>
            <span className="text-xs text-gray-500 dark:text-gray-400">Showing last {recent.length}</span>
          </div>
          <div className="divide-y dark:divide-gray-700">
            {recent.map((result) => {
              const info = certLabel(result.certificationId);
              const passed = result.score >= 70;
              const date = new Date(result.completedAt);
              return (
                <Link
                  key={result.id}
                  href={`/results/${result.id}`}
                  className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  {/* score circle */}
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${scoreBg(result.score)}`}>
                    {result.score}%
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${CERT_BADGE[info.color]}`}>
                        {info.label}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        passed
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                          : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                      }`}>
                        {passed ? 'Passed' : 'Failed'}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400">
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

                  <ChevronRight className="h-4 w-4 shrink-0 text-gray-400 dark:text-gray-500" />
                </Link>
              );
            })}
          </div>
        </div>

        {/* action buttons */}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 dark:bg-blue-700 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-700 dark:hover:bg-blue-600"
          >
            <BookOpen className="h-4 w-4" /> Choose a Quiz
          </Link>
        </div>

      </div>
    </div>
  );
}

// Made with Bob
