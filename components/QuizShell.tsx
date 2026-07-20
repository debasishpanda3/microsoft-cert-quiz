'use client';

/**
 * components/QuizShell.tsx
 *
 * Shared Pearson VUE–style quiz shell used by all four cert quiz pages.
 * Handles: countdown timer, single-choice, multiple-choice, scenario panels,
 * question navigator sidebar, explanation reveal, and submit flow.
 *
 * Performance: OptionList, ExplanationPanel, and SidebarNavigator are wrapped
 * in React.memo so they only re-render when their own props change.
 */

import { useState, useEffect, useCallback, useRef, memo } from 'react';
import { useRouter } from 'next/navigation';
import {
  ExternalLink, Flag, ChevronLeft, ChevronRight,
  Clock, AlertTriangle, CheckSquare,
} from 'lucide-react';
import { Question } from '@/types';
import { calculateQuizResult, areAllQuestionsAnswered, getAnsweredCount } from '@/lib/quiz-logic';
import { saveQuizResult } from '@/lib/storage';
import { findBestModule } from '@/lib/search';
import { useLearnModules } from '@/lib/hooks/use-learn-modules';
import type { MSLearnModule } from '@/lib/ms-learn-client';

// ─── Duration per cert (minutes) ─────────────────────────────────────────────

export const EXAM_DURATIONS: Record<string, number> = {
  'az-900': 45,
  'ab-900': 60,
  'az-102': 80,
  'az-204': 100,
};

// ─── Accent colours per cert ──────────────────────────────────────────────────

interface CertTheme {
  accentHex: string;
  timerWarn: string;
}

const THEMES: Record<string, CertTheme> = {
  'az-900': { accentHex: '#0078d4', timerWarn: '#d83b01' },
  'ab-900': { accentHex: '#742774', timerWarn: '#d83b01' },
  'az-102': { accentHex: '#107c10', timerWarn: '#d83b01' },
  'az-204': { accentHex: '#ca5010', timerWarn: '#d83b01' },
};

// ─── Timer hook ───────────────────────────────────────────────────────────────

function useCountdown(totalSeconds: number, onExpire: () => void) {
  const [remaining, setRemaining] = useState(totalSeconds);
  const expiredRef = useRef(false);

  useEffect(() => {
    if (totalSeconds <= 0) return;
    const id = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          if (!expiredRef.current) { expiredRef.current = true; onExpire(); }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalSeconds]);

  const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');
  return { remaining, display: `${mm}:${ss}` };
}

// ─── Sub-components (memo-wrapped) ───────────────────────────────────────────

interface OptionListProps {
  question: Question;
  selectedSingle: number | undefined;
  selectedMulti: number[];
  accentHex: string;
  onSingleSelect: (i: number) => void;
  onMultiToggle: (i: number) => void;
}

const OptionList = memo(function OptionList({
  question, selectedSingle, selectedMulti, accentHex, onSingleSelect, onMultiToggle,
}: OptionListProps) {
  const isMulti = question.type === 'multiple-choice';
  return (
    <div className="space-y-2.5">
      {question.options.map((option, idx) => {
        const letter = ['A', 'B', 'C', 'D', 'E', 'F'][idx];
        const isSelected = isMulti ? selectedMulti.includes(idx) : selectedSingle === idx;
        return (
          <button
            key={idx}
            onClick={() => isMulti ? onMultiToggle(idx) : onSingleSelect(idx)}
            className="group flex w-full items-start gap-3 rounded-lg border-2 bg-white dark:bg-gray-800 p-3.5 text-left transition-all hover:shadow-sm"
            style={{
              borderColor: isSelected ? accentHex : '#d2d0ce',
              background: isSelected ? `${accentHex}12` : undefined,
            }}
          >
            {/* Circle for single-choice, square for multi */}
            <div
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded text-xs font-bold transition-all"
              style={
                isSelected
                  ? { background: accentHex, color: '#fff', borderRadius: isMulti ? '4px' : '50%' }
                  : { background: '#f3f2f1', color: '#605e5c', borderRadius: isMulti ? '4px' : '50%', border: '2px solid #d2d0ce' }
              }
            >
              {isSelected && isMulti ? '✓' : letter}
            </div>
            <span className="text-sm leading-snug" style={{ color: isSelected ? '#201f1e' : '#323130' }}>
              {option}
            </span>
          </button>
        );
      })}
    </div>
  );
});

// ─────────────────────────────────────────────────────────────────────────────

interface ExplanationPanelProps {
  question: Question;
  bestModule: MSLearnModule | null;
  accentHex: string;
}

const ExplanationPanel = memo(function ExplanationPanel({
  question, bestModule, accentHex,
}: ExplanationPanelProps) {
  return (
    <div
      className="mt-6 rounded-lg border bg-white dark:bg-gray-800 overflow-hidden shadow-sm"
      style={{ borderColor: '#d2d0ce' }}
    >
      <div
        className="flex items-center gap-2 border-b px-4 py-2.5"
        style={{ borderColor: '#d2d0ce', background: '#f8f8f8' }}
      >
        <div className="h-2 w-2 rounded-full" style={{ background: accentHex }} />
        <span className="text-xs font-bold uppercase tracking-widest text-gray-500">Explanation</span>
        <span className={`ml-auto inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
          (question.source ?? 'static') === 'dump'
            ? 'bg-amber-100 text-amber-700'
            : 'bg-gray-100 text-gray-500'
        }`}>
          {(question.source ?? 'static') === 'dump' ? 'Exam Dump' : 'Curated'}
        </span>
      </div>
      <div className="px-4 py-3">
        <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
          {question.explanation}
        </p>
        {bestModule && (
          <a
            href={bestModule.learnUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
            style={{ color: accentHex }}
          >
            <ExternalLink className="h-3 w-3" />
            Learn more on MS Learn
          </a>
        )}
      </div>
    </div>
  );
});

// ─────────────────────────────────────────────────────────────────────────────

interface SidebarNavigatorProps {
  questions: Question[];
  currentIndex: number;
  flagged: Set<string>;
  isAnswered: (q: Question) => boolean;
  answeredCount: number;
  allAnswered: boolean;
  accentHex: string;
  onNavigate: (i: number) => void;
  onSubmit: () => void;
}

const SidebarNavigator = memo(function SidebarNavigator({
  questions, currentIndex, flagged, isAnswered,
  answeredCount, allAnswered, accentHex, onNavigate, onSubmit,
}: SidebarNavigatorProps) {
  return (
    <aside className="hidden lg:flex w-56 shrink-0 flex-col border-l border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          Question Review
        </div>
        <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          {answeredCount} / {questions.length} answered
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${(answeredCount / questions.length) * 100}%`, background: accentHex }}
          />
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-3 gap-y-1 px-4 py-2.5 text-[10px] text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
        <span className="flex items-center gap-1">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: accentHex }} /> Current
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#107c10]" /> Answered
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-amber-400" /> Flagged
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2.5 w-2.5 rounded-sm border border-gray-400" /> Not answered
        </span>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-5 gap-1.5">
          {questions.map((q, i) => {
            const ans = isAnswered(q);
            const cur = i === currentIndex;
            const fl = flagged.has(q.id);
            return (
              <button
                key={q.id}
                onClick={() => onNavigate(i)}
                title={`Q${i + 1}${fl ? ' (flagged)' : ''}${ans ? ' (answered)' : ''}`}
                className="aspect-square rounded text-[11px] font-bold transition-all hover:scale-105"
                style={
                  cur
                    ? { background: accentHex, color: '#fff' }
                    : fl
                    ? { background: '#ffc83d', color: '#201f1e' }
                    : ans
                    ? { background: '#107c10', color: '#fff' }
                    : { background: '#f3f2f1', color: '#605e5c', border: '1px solid #d2d0ce' }
                }
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-3">
        <button
          onClick={onSubmit}
          disabled={!allAnswered}
          className="w-full rounded py-2 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          style={{ background: allAnswered ? '#107c10' : '#a19f9d' }}
        >
          {allAnswered ? 'Submit Exam' : `${questions.length - answeredCount} remaining`}
        </button>
      </div>
    </aside>
  );
});

// ─── Props ────────────────────────────────────────────────────────────────────

export interface QuizShellProps {
  certId: string;
  certLabel: string;
  certSubtitle: string;
  questions: Question[];
  startTime: number;
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function QuizShell({
  certId, certLabel, certSubtitle, questions, startTime,
}: QuizShellProps) {
  const router = useRouter();
  const theme = THEMES[certId] ?? THEMES['az-900'];
  const learnModules = useLearnModules(certId);
  const durationMins = EXAM_DURATIONS[certId] ?? 60;

  const [answers, setAnswers] = useState<Map<string, number>>(new Map());
  const [multiAnswers, setMultiAnswers] = useState<Map<string, number[]>>(new Map());
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = useCallback(() => {
    if (submitted) return;
    setSubmitted(true);
    const result = calculateQuizResult(certId, questions, answers, startTime, Date.now(), multiAnswers);
    saveQuizResult(result);
    router.push(`/results/${result.id}`);
  }, [submitted, certId, questions, answers, startTime, multiAnswers, router]);

  const { remaining, display: timerDisplay } = useCountdown(durationMins * 60, handleSubmit);
  const timerWarn = remaining <= 300;

  const currentQuestion = questions[currentIndex];
  const answeredCount = getAnsweredCount(questions, answers, multiAnswers);
  const allAnswered = areAllQuestionsAnswered(questions, answers, multiAnswers);

  const isAnswered = useCallback((q: Question) =>
    q.type === 'multiple-choice'
      ? (multiAnswers.get(q.id)?.length ?? 0) > 0
      : answers.has(q.id),
  [answers, multiAnswers]);

  const handleSingleSelect = useCallback((optionIndex: number) => {
    setAnswers((prev) => new Map(prev).set(currentQuestion.id, optionIndex));
  }, [currentQuestion.id]);

  const handleMultiToggle = useCallback((optionIndex: number) => {
    setMultiAnswers((prev) => {
      const next = new Map(prev);
      const cur = next.get(currentQuestion.id) ?? [];
      next.set(
        currentQuestion.id,
        cur.includes(optionIndex) ? cur.filter((i) => i !== optionIndex) : [...cur, optionIndex],
      );
      return next;
    });
  }, [currentQuestion.id]);

  const toggleFlag = useCallback(() => {
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) next.delete(currentQuestion.id);
      else next.add(currentQuestion.id);
      return next;
    });
  }, [currentQuestion.id]);

  const handleNavigate = useCallback((i: number) => setCurrentIndex(i), []);
  const handlePrev = useCallback(() => setCurrentIndex((i) => Math.max(0, i - 1)), []);
  const handleNext = useCallback(() => setCurrentIndex((i) => i + 1), []);

  if (!currentQuestion) return null;

  const selectedSingle = answers.get(currentQuestion.id);
  const selectedMulti = multiAnswers.get(currentQuestion.id) ?? [];
  const hasAnsweredCurrent = isAnswered(currentQuestion);
  const isFlagged = flagged.has(currentQuestion.id);
  const bestModule = hasAnsweredCurrent ? findBestModule(currentQuestion.topic, learnModules) : null;
  const correctCount = currentQuestion.correctAnswers?.length ?? 1;

  return (
    <div className="flex min-h-screen flex-col bg-[#f3f2f1] dark:bg-gray-900">

      {/* ── Top bar ── */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div
            className="flex h-8 w-8 items-center justify-center rounded text-xs font-bold text-white"
            style={{ background: theme.accentHex }}
          >
            {certLabel.split('-')[0]}
          </div>
          <div className="leading-tight">
            <div className="text-xs font-bold text-gray-900 dark:text-gray-100">{certLabel}</div>
            <div className="text-[10px] text-gray-500 dark:text-gray-400">{certSubtitle}</div>
          </div>
        </div>

        <div className="hidden sm:block text-sm font-medium text-gray-600 dark:text-gray-400">
          Question{' '}
          <span className="font-bold text-gray-900 dark:text-gray-100">{currentIndex + 1}</span>
          {' '}of{' '}
          <span className="font-bold text-gray-900 dark:text-gray-100">{questions.length}</span>
        </div>

        <div
          className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-bold tabular-nums"
          style={{
            background: timerWarn ? '#fde7e9' : '#f3f2f1',
            color: timerWarn ? theme.timerWarn : '#323130',
            border: `1px solid ${timerWarn ? '#d83b01' : '#d2d0ce'}`,
          }}
        >
          <Clock className="h-3.5 w-3.5" />
          {timerDisplay}
          {timerWarn && <AlertTriangle className="h-3.5 w-3.5" />}
        </div>
      </header>

      {/* ── Body ── */}
      <div className="flex flex-1 gap-0">

        {/* ── Question panel ── */}
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
          <div className="mx-auto max-w-2xl">

            {/* Scenario */}
            {currentQuestion.scenario && (
              <div
                className="mb-5 rounded-lg border-l-4 bg-white dark:bg-gray-800 p-5 shadow-sm"
                style={{ borderColor: theme.accentHex }}
              >
                <p className="mb-1 text-[10px] font-bold uppercase tracking-widest" style={{ color: theme.accentHex }}>
                  Case Study / Scenario
                </p>
                <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                  {currentQuestion.scenario}
                </p>
              </div>
            )}

            {/* Question header row — topic badge + flag */}
            <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
              <>
                <span
                  className="mb-1 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
                  style={{ background: theme.accentHex }}
                >
                  {currentQuestion.topic}
                </span>
                {currentQuestion.type === 'multiple-choice' && (
                  <span className="ml-2 inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    <CheckSquare className="h-3 w-3" />
                    Select {correctCount}
                  </span>
                )}
              </>
              <button
                onClick={toggleFlag}
                title={isFlagged ? 'Remove flag' : 'Flag for review'}
                className={`flex items-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors ${
                  isFlagged
                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                    : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400 hover:bg-amber-50 hover:text-amber-600'
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                {isFlagged ? 'Flagged' : 'Flag'}
              </button>
            </div>

            <h2 className="mb-5 text-[15px] font-semibold leading-relaxed text-gray-900 dark:text-gray-100">
              {currentQuestion.question}
            </h2>

            <OptionList
              question={currentQuestion}
              selectedSingle={selectedSingle}
              selectedMulti={selectedMulti}
              accentHex={theme.accentHex}
              onSingleSelect={handleSingleSelect}
              onMultiToggle={handleMultiToggle}
            />

            {hasAnsweredCurrent && (
              <ExplanationPanel
                question={currentQuestion}
                bestModule={bestModule}
                accentHex={theme.accentHex}
              />
            )}

            {/* Navigation */}
            <div className="mt-6 flex items-center justify-between">
              <button
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="flex items-center gap-1.5 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-5 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  onClick={handleNext}
                  className="flex items-center gap-1.5 rounded px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                  style={{ background: theme.accentHex }}
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={!allAnswered}
                  className="rounded px-6 py-2 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                  style={{ background: allAnswered ? '#107c10' : '#a19f9d' }}
                >
                  Submit Exam
                </button>
              )}
            </div>
          </div>
        </main>

        <SidebarNavigator
          questions={questions}
          currentIndex={currentIndex}
          flagged={flagged}
          isAnswered={isAnswered}
          answeredCount={answeredCount}
          allAnswered={allAnswered}
          accentHex={theme.accentHex}
          onNavigate={handleNavigate}
          onSubmit={handleSubmit}
        />
      </div>

      {/* ── Bottom bar (mobile) ── */}
      <footer className="sticky bottom-0 z-20 flex items-center justify-between border-t border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2 lg:hidden">
        <span className="text-xs text-gray-500 dark:text-gray-400">{answeredCount}/{questions.length} answered</span>
        <div
          className="flex items-center gap-1 text-sm font-bold tabular-nums"
          style={{ color: timerWarn ? theme.timerWarn : '#323130' }}
        >
          <Clock className="h-4 w-4" />{timerDisplay}
        </div>
        <button
          onClick={handleSubmit}
          disabled={!allAnswered}
          className="rounded px-4 py-1.5 text-xs font-bold text-white disabled:opacity-40"
          style={{ background: allAnswered ? '#107c10' : '#a19f9d' }}
        >
          Submit
        </button>
      </footer>
    </div>
  );
}

// Made with Bob
