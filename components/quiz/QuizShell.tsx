'use client';

/**
 * components/quiz/QuizShell.tsx
 *
 * Shared quiz UI used by /quiz and /exam/[examId]. "Sprint" format: every question
 * has a 15-second timer and a locked answer, with instant feedback, a streak and points.
 *
 * Flow:
 *   1. Start card      — rules + Start button (the timer only begins after you press Start)
 *   2. Per question    — 15 s draining bar → pick an answer (single choice locks on click;
 *                        multiple choice needs "Lock in") → correct / wrong / time's up reveal
 *                        with the explanation → Next. Keys: A–D or 1–9 to answer.
 *   3. Finish          — "See Results" after the last question saves the result and opens /results/[id]
 * No going back: unanswered / timed-out questions count as incorrect.
 *
 * Screen layout (top to bottom):
 *   - Progress bar     thin red bar under the site header (questions completed / total)
 *   - Billboard banner vendor artwork, cert badge, title, "Question n of N", score + streak chips
 *   - Main grid        left 3 cols: start card, question card, or the guest login wall;
 *                      right 1 col: SprintSidebar (stats, per-question result dots, finish)
 *   - LoginModal       global sign-in dialog
 * Guests can play the first 5 questions, then see the login wall.
 */
import React, { useState, useEffect, useRef, useCallback, memo, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronRight, CheckCircle2, ExternalLink, Sparkles, BookOpen,
  Lock, User, ArrowRight, Flame, Zap, Check, X, Clock,
} from 'lucide-react';
import { Question } from '@/types';
import { calculateQuizResult, isMultiCorrect } from '@/lib/quiz-logic';
import { saveQuizResult } from '@/lib/storage';
import { db } from '@/lib/db/database';
import { syncUserStatsOnQuizCompletion } from '@/lib/user-tracker';
import { useLearnModules, type MSLearnModule } from '@/hooks/use-learn-modules';
import { findBestModule } from '@/lib/search';
import Image from 'next/image';
import { imageFor } from '@/components/home/home-data';
import { useQuestionTimer } from '@/hooks/use-question-timer';
import { useAuth } from '@/hooks/use-auth';
import { LoginModal } from '@/components/auth/LoginModal';

// ─── Sprint settings ──────────────────────────────────────────────────────────

/** Seconds allowed per question. */
export const QUESTION_SECONDS = 15;

/** How a question ended. */
type Outcome = 'correct' | 'wrong' | 'timeout';

// ─── Option List Component (Memoized) ─────────────────────────────────────────

interface OptionListProps {
  question: Question;
  selectedSingle: number | undefined;
  selectedMulti: number[];
  /** True once the question is locked: shows right/wrong colours and disables input. */
  revealed: boolean;
  onSingleSelect: (i: number) => void;
  onMultiToggle: (i: number) => void;
}

const OptionList = memo(function OptionList({
  question,
  selectedSingle,
  selectedMulti,
  revealed,
  onSingleSelect,
  onMultiToggle,
}: OptionListProps) {
  const isMulti = question.type === 'multiple-choice';
  const correctIndexes = isMulti && question.correctAnswers ? question.correctAnswers : [question.correctAnswer];

  return (
    <div className="space-y-2.5">
      {isMulti && (
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Select all that apply, then lock in
        </p>
      )}
      {question.options.map((option, idx) => {
        const isSelected = isMulti ? selectedMulti.includes(idx) : selectedSingle === idx;
        const isCorrectOption = correctIndexes.includes(idx);
        const letter = String.fromCharCode(65 + idx);

        // Colour states: open → selected (white) ; revealed → correct (green) / picked-wrong (red) / dimmed
        let tone: string;
        let badge: string;
        if (revealed) {
          if (isCorrectOption) {
            tone = 'bg-emerald-500/15 text-white ring-2 ring-emerald-500';
            badge = 'bg-emerald-500 text-white';
          } else if (isSelected) {
            tone = 'bg-brand/15 text-white ring-2 ring-brand animate-shake';
            badge = 'bg-brand text-white';
          } else {
            tone = 'bg-nf-line text-slate-400 opacity-50';
            badge = 'bg-black/40 text-slate-500';
          }
        } else if (isSelected) {
          tone = 'animate-fade-up bg-white text-black shadow-lg shadow-black/50 ring-2 ring-brand hover:scale-[1.015]';
          badge = 'bg-brand text-white';
        } else {
          tone = 'animate-fade-up bg-nf-line text-slate-200 hover:scale-[1.015] hover:bg-nf-line-strong';
          badge = 'bg-black/40 text-slate-400';
        }

        return (
          <button
            key={idx}
            type="button"
            aria-pressed={isSelected}
            disabled={revealed}
            onClick={() => (isMulti ? onMultiToggle(idx) : onSingleSelect(idx))}
            style={revealed ? undefined : { animationDelay: `${0.08 + idx * 0.06}s` }}
            className={`flex w-full items-start gap-3.5 rounded p-4 text-left transition duration-200 disabled:cursor-default ${tone}`}
          >
            <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-sm text-xs font-black transition ${badge}`}>
              {letter}
            </div>
            <span className="flex-1 pt-0.5 text-sm font-medium leading-relaxed sm:text-base">{option}</span>
            {revealed && isCorrectOption && <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />}
            {revealed && !isCorrectOption && isSelected && <X className="mt-0.5 h-5 w-5 shrink-0 text-brand" />}
          </button>
        );
      })}
    </div>
  );
});

// ─── Explanation Panel Component (Memoized) ───────────────────────────────────

interface ExplanationPanelProps {
  question: Question;
  bestModule: MSLearnModule | null;
}

const ExplanationPanel = memo(function ExplanationPanel({ question, bestModule }: ExplanationPanelProps) {
  return (
    <div className="mt-4 rounded bg-black/40 p-4 text-sm text-slate-300 ring-1 ring-white/10">
      <div className="mb-1.5 flex items-center gap-2 font-bold text-white">
        <Sparkles className="h-4 w-4 text-brand" /> Why
      </div>
      <p className="mb-2 leading-relaxed text-slate-300">{question.explanation}</p>

      {bestModule && (
        <a
          href={bestModule.learnUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-200 underline-offset-2 hover:underline"
        >
          <BookOpen className="h-3 w-3" /> Study module on Microsoft Learn: {bestModule.title}
          <ExternalLink className="ml-0.5 h-2.5 w-2.5" />
        </a>
      )}
    </div>
  );
});

// ─── Sprint Sidebar Component (Memoized) ──────────────────────────────────────

interface SprintSidebarProps {
  questions: Question[];
  currentIndex: number;
  outcomes: Map<string, Outcome>;
  score: number;
  streak: number;
  bestStreak: number;
  correctCount: number;
  onFinish: () => void;
}

const SprintSidebar = memo(function SprintSidebar({
  questions,
  currentIndex,
  outcomes,
  score,
  streak,
  bestStreak,
  correctCount,
  onFinish,
}: SprintSidebarProps) {
  const done = outcomes.size;
  const accuracy = done ? Math.round((correctCount / done) * 100) : 0;

  return (
    <div className="flex h-full flex-col justify-between rounded-md bg-nf-surface p-4 ring-1 ring-white/10 lg:sticky lg:top-20 lg:h-fit">
      <div>
        {/* Stat tiles */}
        <div className="mb-4 grid grid-cols-2 gap-2 text-center">
          <div className="rounded bg-black/40 p-3">
            <div className="text-xl font-black tabular-nums text-white">{score}</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Points</div>
          </div>
          <div className="rounded bg-black/40 p-3">
            <div className="flex items-center justify-center gap-1 text-xl font-black tabular-nums text-white">
              <Flame className={`h-4 w-4 ${streak >= 2 ? 'text-amber-400' : 'text-slate-500'}`} />
              {streak}
            </div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Streak</div>
          </div>
          <div className="rounded bg-black/40 p-3">
            <div className="text-xl font-black tabular-nums text-white">{accuracy}%</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Accuracy</div>
          </div>
          <div className="rounded bg-black/40 p-3">
            <div className="text-xl font-black tabular-nums text-white">{bestStreak}</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Best streak</div>
          </div>
        </div>

        {/* Result dots: one per question (not clickable, no going back) */}
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="text-sm font-bold text-white">Questions</span>
          <span className="font-semibold text-slate-400">{done}/{questions.length}</span>
        </div>
        <div className="grid max-h-[220px] grid-cols-5 gap-1.5 overflow-y-auto p-1">
          {questions.map((q, idx) => {
            const outcome = outcomes.get(q.id);
            const isCurrent = idx === currentIndex && !outcome;
            const tone = outcome === 'correct'
              ? 'bg-emerald-500 text-white'
              : outcome === 'wrong'
              ? 'bg-brand text-white'
              : outcome === 'timeout'
              ? 'bg-amber-500 text-black'
              : isCurrent
              ? 'bg-white text-black'
              : 'bg-nf-line text-slate-500';
            return (
              <div
                key={q.id}
                aria-label={`Question ${idx + 1}: ${outcome ?? (isCurrent ? 'current' : 'upcoming')}`}
                className={`flex h-8 items-center justify-center rounded-sm text-xs font-bold ${tone}`}
              >
                {idx + 1}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 border-t border-white/10 pt-4">
        <button
          onClick={onFinish}
          title="End this quiz now and see your results"
          className="flex w-full items-center justify-center gap-2 rounded bg-white py-2.5 text-sm font-bold text-black transition hover:bg-white/75"
        >
          Finish &amp; see results
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
});

// ─── Main QuizShell Component ─────────────────────────────────────────────────

export interface QuizShellProps {
  certId: string;
  certLabel: string;
  certSubtitle: string;
  questions: Question[];
  startTime: number;
}

export default function QuizShell({
  certId,
  certLabel,
  certSubtitle,
  questions,
  startTime,
}: QuizShellProps) {
  const router = useRouter();
  const { isGuest, isLoginModalOpen, openLoginModal, closeLoginModal } = useAuth();
  const learnModules = useLearnModules(certId);

  const [answers, setAnswers] = useState<Map<string, number>>(new Map());
  const [multiAnswers, setMultiAnswers] = useState<Map<string, number[]>>(new Map());
  const [outcomes, setOutcomes] = useState<Map<string, Outcome>>(new Map());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [runStart, setRunStart] = useState(startTime);
  const [submitted, setSubmitted] = useState(false);
  const [wallRequested, setWallRequested] = useState(false);
  const [score, setScore] = useState(0);
  const [lastPoints, setLastPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  const currentQuestion = questions[currentIndex];
  const isLocked = !!currentQuestion && outcomes.has(currentQuestion.id);
  const currentOutcome = currentQuestion ? outcomes.get(currentQuestion.id) : undefined;
  // Guest wall stays up until the user signs in (isGuest flips), then the locked question shows again with Next
  const showLoginWall = wallRequested && isGuest;

  const remainingRef = useRef(QUESTION_SECONDS * 1000);
  const nextRef = useRef<HTMLButtonElement>(null);

  const handleSubmit = useCallback(() => {
    if (submitted) return;
    setSubmitted(true);
    const result = calculateQuizResult(certId, questions, answers, runStart, Date.now(), multiAnswers);
    saveQuizResult(result);
    db.updateCertStatus(certId, certLabel, result.score);
    syncUserStatsOnQuizCompletion(result);
    router.push(`/results/${result.id}`);
  }, [submitted, certId, certLabel, questions, answers, runStart, multiAnswers, router]);

  /**
   * Lock the current question and score it. Called when a single-choice option is clicked,
   * when a multiple-choice answer is locked in, or when the 15 s timer runs out.
   * Points = 100 + 5 per second left + 10 per streak step (max 50) — only for correct answers.
   */
  const finalize = (single: number | undefined, multi: number[] | undefined, timedOut: boolean) => {
    if (!currentQuestion || outcomes.has(currentQuestion.id)) return;
    const q = currentQuestion;
    const isMultiQ = q.type === 'multiple-choice' && !!q.correctAnswers;
    const correct = isMultiQ ? isMultiCorrect(multi ?? [], q.correctAnswers!) : single === q.correctAnswer;
    const outcome: Outcome = correct ? 'correct' : timedOut ? 'timeout' : 'wrong';

    const secondsLeft = Math.ceil(remainingRef.current / 1000);
    const points = correct ? 100 + secondsLeft * 5 + Math.min(streak, 5) * 10 : 0;
    const nextStreak = correct ? streak + 1 : 0;

    setOutcomes((prev) => new Map(prev).set(q.id, outcome));
    setLastPoints(points);
    setScore((s) => s + points);
    setStreak(nextStreak);
    setBestStreak((b) => Math.max(b, nextStreak));
  };

  const { remainingMs, totalMs } = useQuestionTimer({
    seconds: QUESTION_SECONDS,
    resetKey: currentQuestion?.id ?? '',
    running: started && !!currentQuestion && !showLoginWall && !isLocked && !submitted,
    onExpire: () =>
      finalize(
        undefined,
        currentQuestion?.type === 'multiple-choice' ? multiAnswers.get(currentQuestion.id) ?? [] : undefined,
        true,
      ),
  });

  // Keep the latest remaining time available to finalize() for the speed bonus
  useEffect(() => {
    remainingRef.current = remainingMs;
  }, [remainingMs]);

  const bestModule = useMemo(() => {
    if (!currentQuestion) return null;
    return findBestModule(currentQuestion.topic, learnModules);
  }, [currentQuestion, learnModules]);

  const startQuiz = () => {
    setRunStart(Date.now());
    setStarted(true);
  };

  const handleSingleSelect = (optionIndex: number) => {
    if (!currentQuestion || isLocked || !started) return;
    setAnswers((prev) => new Map(prev).set(currentQuestion.id, optionIndex));
    finalize(optionIndex, undefined, false);
  };

  const handleMultiToggle = (optionIndex: number) => {
    if (!currentQuestion || isLocked || !started) return;
    setMultiAnswers((prev) => {
      const next = new Map(prev);
      const current = next.get(currentQuestion.id) ?? [];
      const updated = current.includes(optionIndex)
        ? current.filter((i) => i !== optionIndex)
        : [...current, optionIndex].sort((a, b) => a - b);
      next.set(currentQuestion.id, updated);
      return next;
    });
  };

  const handleLockIn = () => {
    if (!currentQuestion || isLocked) return;
    const selection = multiAnswers.get(currentQuestion.id) ?? [];
    if (selection.length === 0) return;
    finalize(undefined, selection, false);
  };

  // Advance, show the guest login wall after 5 questions, or finish after the last one
  const handleNext = () => {
    if (currentIndex >= questions.length - 1) {
      handleSubmit();
      return;
    }
    if (isGuest && currentIndex + 1 >= 5) {
      setWallRequested(true);
      return;
    }
    setCurrentIndex((i) => i + 1);
  };

  // Move focus to Next once a question is locked, so Enter continues
  useEffect(() => {
    if (isLocked) nextRef.current?.focus();
  }, [isLocked]);

  // Keyboard: A–Z / 1–9 pick an option, Enter locks in a multiple-choice answer
  useEffect(() => {
    if (!started || showLoginWall || isLoginModalOpen || !currentQuestion || isLocked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const isMultiQ = currentQuestion.type === 'multiple-choice';
      let idx = -1;
      if (/^[1-9]$/.test(e.key)) idx = Number(e.key) - 1;
      else if (/^[a-zA-Z]$/.test(e.key)) idx = e.key.toLowerCase().charCodeAt(0) - 97;

      if (idx >= 0 && idx < currentQuestion.options.length) {
        e.preventDefault();
        if (isMultiQ) handleMultiToggle(idx);
        else handleSingleSelect(idx);
      } else if (e.key === 'Enter' && isMultiQ && !(target instanceof HTMLButtonElement)) {
        e.preventDefault();
        handleLockIn();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!currentQuestion) return null;

  const correctCount = Array.from(outcomes.values()).filter((o) => o === 'correct').length;
  const progressPct = questions.length ? (outcomes.size / questions.length) * 100 : 0;
  const isMultiQuestion = currentQuestion.type === 'multiple-choice';
  const selectedMulti = multiAnswers.get(currentQuestion.id) ?? [];

  // Timer visuals: green → amber (≤8 s) → red (≤5 s)
  const secondsLeft = Math.ceil(remainingMs / 1000);
  const timerColor = secondsLeft <= 5 ? '#e50914' : secondsLeft <= 8 ? '#f5a623' : '#46d369';

  return (
    <div className="min-h-screen bg-nf-bg text-slate-100">
      {/* Progress bar (questions completed / total), sits under the site header */}
      <div className="sticky top-14 z-30 h-1 w-full bg-white/10">
        <div
          className="h-full origin-left bg-brand transition-transform duration-500 ease-out"
          style={{ transform: `scaleX(${progressPct / 100})` }}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progressPct)}
          aria-label="Questions completed"
        />
      </div>

      {/* Billboard: cinematic title banner */}
      <div className="relative h-44 w-full overflow-hidden sm:h-56">
        <Image
          src={imageFor(certId)}
          alt=""
          fill
          sizes="100vw"
          fetchPriority="high"
          className="animate-ken-burns object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-nf-bg via-nf-bg/70 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-nf-bg to-transparent" />

        <div className="relative z-10 flex h-full items-end justify-between gap-4 px-[4%] pb-6">
          <div className="animate-fade-up min-w-0">
            <span className="mb-2 inline-block rounded-sm bg-brand px-2 py-0.5 text-xs font-black uppercase tracking-wider text-white">
              {certLabel}
            </span>
            <h1 className="display-heading truncate text-2xl font-black text-white drop-shadow-lg sm:text-4xl">
              {certSubtitle}
            </h1>
            <div className="mt-1 text-xs font-semibold text-slate-300 sm:text-sm">
              <span className="text-emerald-400">Question {currentIndex + 1} of {questions.length}</span>
              <span className="mx-2 text-slate-500">•</span>
              {currentQuestion.topic}
            </div>
          </div>

          {/* Score + streak chips */}
          <div className="flex shrink-0 items-center gap-2">
            <div className="flex items-center gap-1.5 rounded bg-black/60 px-3 py-1.5 text-sm font-bold tabular-nums text-slate-100 ring-1 ring-white/15">
              <Zap className="h-4 w-4 text-brand" />
              <span>{score}</span>
            </div>
            <div
              className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-sm font-bold tabular-nums ring-1 ${
                streak >= 2 ? 'bg-amber-400 text-black ring-amber-300' : 'bg-black/60 text-slate-100 ring-white/15'
              }`}
            >
              <Flame className="h-4 w-4" />
              <span>{streak}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Quiz Area */}
      <div className="grid grid-cols-1 gap-6 px-[4%] pb-12 lg:grid-cols-4">
        {/* Question Panel */}
        <div className="lg:col-span-3">
          {!started ? (
            /* ── Start card ── */
            <div className="animate-fade-up rounded-md bg-nf-surface p-8 text-center ring-1 ring-white/10 sm:p-12">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand/15 text-brand ring-1 ring-brand/40">
                <Clock className="h-6 w-6" />
              </div>
              <h2 className="mb-2 text-2xl font-black text-white sm:text-3xl">
                {QUESTION_SECONDS} seconds. One shot per question.
              </h2>
              <p className="mx-auto mb-6 max-w-md text-sm leading-relaxed text-slate-400">
                {questions.length} questions. Answer before the bar runs out. No going back.
              </p>
              <div className="mx-auto mb-8 grid max-w-xl gap-2 text-left text-sm sm:grid-cols-3">
                <div className="rounded bg-black/40 p-3 text-slate-300">
                  <Zap className="mb-1 h-4 w-4 text-brand" /> Faster answers earn bonus points
                </div>
                <div className="rounded bg-black/40 p-3 text-slate-300">
                  <Flame className="mb-1 h-4 w-4 text-amber-400" /> Chain correct answers to build a streak
                </div>
                <div className="rounded bg-black/40 p-3 text-slate-300">
                  <Sparkles className="mb-1 h-4 w-4 text-emerald-400" /> Every answer comes with a why
                </div>
              </div>
              <button
                onClick={startQuiz}
                title="Start the quiz — each question has a 15-second timer"
                className="inline-flex items-center gap-2 rounded bg-brand px-8 py-3 text-base font-bold text-white transition hover:bg-brand-hover"
              >
                Start <ChevronRight className="h-5 w-5" />
              </button>
              <p className="mt-4 text-xs text-slate-500">Tip: press A–D or 1–4 to answer.</p>
            </div>
          ) : showLoginWall ? (
            /* ── 5-Question Login Wall ── */
            <div className="animate-fade-up rounded-md bg-nf-surface p-8 text-center ring-1 ring-white/10 sm:p-12">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand/15 text-brand ring-1 ring-brand/40">
                <Lock className="h-6 w-6" />
              </div>
              <h2 className="mb-2 text-2xl font-black text-white">Your free preview has ended</h2>
              <p className="mx-auto mb-6 max-w-md text-sm leading-relaxed text-slate-400">
                Sign in with a free account to unlock all questions, keep your study streak, and track certification readiness in your profile.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={openLoginModal}
                  title="Guests can answer 5 questions; sign in to unlock the rest"
                  className="inline-flex items-center gap-2 rounded bg-brand px-6 py-2.5 text-sm font-bold text-white transition hover:bg-brand-hover"
                >
                  <User className="h-4 w-4" /> Sign In Free to Continue
                </button>
                <button
                  onClick={handleSubmit}
                  title="Stop here and score the questions you have answered"
                  className="inline-flex items-center gap-2 rounded bg-slate-500/40 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-slate-500/25"
                >
                  Finish with my answers
                </button>
              </div>
            </div>
          ) : (
            <div key={currentQuestion.id} className="animate-fade-up rounded-md bg-nf-surface p-5 ring-1 ring-white/10 sm:p-8">
              {/* 15 s countdown: draining bar + seconds */}
              <div className="mb-6 flex items-center gap-3">
                <div
                  className="h-2 flex-1 overflow-hidden rounded-full bg-white/10"
                  role="timer"
                  aria-label={`${secondsLeft} seconds left`}
                >
                  <div
                    className="h-full origin-left rounded-full transition-[background-color] duration-300"
                    style={{
                      transform: `scaleX(${Math.max(0, remainingMs / totalMs)})`,
                      backgroundColor: timerColor,
                    }}
                  />
                </div>
                <span
                  className={`w-9 text-right text-2xl font-black tabular-nums ${secondsLeft <= 5 && !isLocked ? 'animate-pulse' : ''}`}
                  style={{ color: isLocked ? '#94a3b8' : timerColor }}
                >
                  {secondsLeft}
                </span>
              </div>

              {/* Scenario if present */}
              {currentQuestion.scenario && (
                <div className="mb-5 rounded border-l-4 border-brand bg-black/40 p-4 text-sm italic leading-relaxed text-slate-300">
                  {currentQuestion.scenario}
                </div>
              )}

              {/* Question Text */}
              <h2 className="mb-6 text-lg font-bold leading-relaxed text-white sm:text-2xl">
                {currentQuestion.question}
              </h2>

              {/* Options List */}
              <OptionList
                question={currentQuestion}
                selectedSingle={answers.get(currentQuestion.id)}
                selectedMulti={selectedMulti}
                revealed={isLocked}
                onSingleSelect={handleSingleSelect}
                onMultiToggle={handleMultiToggle}
              />

              {/* Result strip + explanation, shown after the question locks */}
              {isLocked && (
                <>
                  <div
                    className={`animate-pop mt-6 flex items-center gap-3 rounded p-4 ring-1 ${
                      currentOutcome === 'correct'
                        ? 'bg-emerald-500/15 ring-emerald-500/50'
                        : 'bg-brand/15 ring-brand/50'
                    }`}
                  >
                    {currentOutcome === 'correct' ? (
                      <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" />
                    ) : currentOutcome === 'timeout' ? (
                      <Clock className="h-6 w-6 shrink-0 text-amber-400" />
                    ) : (
                      <X className="h-6 w-6 shrink-0 text-brand" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-base font-black text-white">
                        {currentOutcome === 'correct'
                          ? 'Correct!'
                          : currentOutcome === 'timeout'
                          ? "Time's up!"
                          : 'Not quite.'}
                      </div>
                      {currentOutcome === 'correct' && (
                        <div className="text-xs font-semibold text-slate-300">
                          +{lastPoints} pts
                          {streak >= 2 && (
                            <span className="ml-2 inline-flex items-center gap-1 text-amber-400">
                              <Flame className="h-3 w-3" /> {streak} in a row
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <ExplanationPanel question={currentQuestion} bestModule={bestModule} />
                </>
              )}

              {/* Bottom action row */}
              <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
                <div className="text-xs font-medium text-slate-400">
                  {outcomes.size} of {questions.length} done
                </div>

                {isLocked ? (
                  <button
                    ref={nextRef}
                    onClick={handleNext}
                    title={currentIndex === questions.length - 1 ? 'Finish the quiz and see results' : 'Go to the next question'}
                    className={`inline-flex items-center gap-1.5 rounded px-6 py-2 text-sm font-bold transition ${
                      currentIndex === questions.length - 1
                        ? 'bg-brand text-white hover:bg-brand-hover'
                        : 'bg-white text-black hover:bg-white/75'
                    }`}
                  >
                    {currentIndex === questions.length - 1 ? (
                      <>See Results <CheckCircle2 className="h-4 w-4" /></>
                    ) : (
                      <>Next <ChevronRight className="h-4 w-4" /></>
                    )}
                  </button>
                ) : isMultiQuestion ? (
                  <button
                    onClick={handleLockIn}
                    title="Submit your selected answers"
                    disabled={selectedMulti.length === 0}
                    className="inline-flex items-center gap-1.5 rounded bg-brand px-6 py-2 text-sm font-bold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Lock in <Lock className="h-4 w-4" />
                  </button>
                ) : (
                  <span className="text-xs text-slate-500">Pick an answer, or press A–D</span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <SprintSidebar
            questions={questions}
            currentIndex={currentIndex}
            outcomes={outcomes}
            score={score}
            streak={streak}
            bestStreak={bestStreak}
            correctCount={correctCount}
            onFinish={handleSubmit}
          />
        </div>
      </div>

      {/* Global Login Modal */}
      <LoginModal isOpen={isLoginModalOpen} onClose={closeLoginModal} />
    </div>
  );
}
