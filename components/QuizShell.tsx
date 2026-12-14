'use client';

import React, { useState, useEffect, useRef, useCallback, memo, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Clock, Flag, ChevronLeft, ChevronRight, CheckCircle2,
  ExternalLink, Sparkles, BookOpen, AlertTriangle, Layers,
  Lock, User, CheckCircle, ArrowRight
} from 'lucide-react';
import { Question } from '@/types';
import { calculateQuizResult } from '@/lib/quiz-logic';
import { saveQuizResult } from '@/lib/storage';
import { getAnsweredCount, areAllQuestionsAnswered } from '@/lib/quiz-logic';
import { db } from '@/lib/db/database';
import { syncUserStatsOnQuizCompletion } from '@/lib/user-tracker';
import { useLearnModules, type MSLearnModule } from '@/lib/hooks/use-learn-modules';
import { findBestModule } from '@/lib/search';
import { useCountdown } from '@/hooks/use-countdown';
import { useAuth } from '@/hooks/use-auth';
import { LoginModal } from '@/components/auth/LoginModal';

// ─── Duration per cert (minutes) ─────────────────────────────────────────────

export const EXAM_DURATIONS: Record<string, number> = {
  'az-900': 45,
  'ab-900': 60,
  'az-102': 80,
  'az-204': 100,
  'gh-300': 45,
  'gh-600': 60,
  'gh-900': 60,
  'anthropic-prompt-eng': 45,
  'anthropic-claude-api': 45,
  'anthropic-mcp-spec': 50,
  'anthropic-ai-safety': 45,
  'anthropic-agentic-arch': 55,
  'anthropic-claude-code': 45,
  'ai-900': 45,
  'ai-102': 90,
  'dp-100': 100,
  'dp-600': 90,
};

// ─── Option List Component (Memoized) ─────────────────────────────────────────

interface OptionListProps {
  question: Question;
  selectedSingle: number | undefined;
  selectedMulti: number[];
  accentHex: string;
  onSingleSelect: (i: number) => void;
  onMultiToggle: (i: number) => void;
}

const OptionList = memo(function OptionList({
  question,
  selectedSingle,
  selectedMulti,
  accentHex,
  onSingleSelect,
  onMultiToggle,
}: OptionListProps) {
  const isMulti = question.type === 'multiple-choice';

  return (
    <div className="space-y-3">
      {question.options.map((option, idx) => {
        const isSelected = isMulti
          ? selectedMulti.includes(idx)
          : selectedSingle === idx;

        const letter = String.fromCharCode(65 + idx);

        return (
          <button
            key={idx}
            type="button"
            onClick={() => (isMulti ? onMultiToggle(idx) : onSingleSelect(idx))}
            className={`w-full text-left rounded-xl p-4 transition-all duration-150 flex items-start gap-3.5 border ${
              isSelected
                ? 'border-blue-500 bg-blue-950/30 text-white shadow-md shadow-blue-950/40'
                : 'border-slate-800 bg-[#090e1c] text-slate-300 hover:border-slate-700 hover:bg-[#0c1326]'
            }`}
          >
            <div
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-all ${
                isSelected
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800/80 text-slate-400 border border-slate-700'
              }`}
            >
              {letter}
            </div>
            <span className="text-sm leading-relaxed pt-0.5">{option}</span>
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
  accentHex: string;
}

const ExplanationPanel = memo(function ExplanationPanel({
  question,
  bestModule,
}: ExplanationPanelProps) {
  return (
    <div className="mt-6 rounded-xl border border-slate-800 bg-[#090e1c] p-4 text-xs text-slate-300">
      <div className="flex items-center gap-2 font-bold text-sky-400 mb-1.5">
        <Sparkles className="h-4 w-4" /> Explanation & Study Guidance
      </div>
      <p className="leading-relaxed text-slate-300 mb-2">{question.explanation}</p>

      {bestModule && (
        <a
          href={bestModule.learnUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-blue-400 hover:text-blue-300"
        >
          <BookOpen className="h-3 w-3" /> Study module on Microsoft Learn: {bestModule.title}
          <ExternalLink className="h-2.5 w-2.5 ml-0.5" />
        </a>
      )}
    </div>
  );
});

// ─── Sidebar Navigator Component (Memoized) ───────────────────────────────────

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
  questions,
  currentIndex,
  flagged,
  isAnswered,
  answeredCount,
  allAnswered,
  onNavigate,
  onSubmit,
}: SidebarNavigatorProps) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#070b16] p-4 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-3 text-xs">
          <span className="font-bold text-slate-300">Question Navigator</span>
          <span className="text-blue-400 font-bold">
            {answeredCount}/{questions.length} Answered
          </span>
        </div>

        <div className="grid grid-cols-5 gap-1.5 max-h-[340px] overflow-y-auto pr-1">
          {questions.map((q, idx) => {
            const answered = isAnswered(q);
            const isCurrent = idx === currentIndex;
            const isFlag = flagged.has(q.id);

            return (
              <button
                key={q.id}
                onClick={() => onNavigate(idx)}
                className={`relative flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold transition-all ${
                  isCurrent
                    ? 'border-2 border-blue-400 bg-blue-600 text-white shadow-md'
                    : answered
                    ? 'bg-blue-950/40 text-blue-300 border border-blue-600/40'
                    : 'bg-[#090e1c] text-slate-400 border border-slate-800 hover:border-slate-700'
                }`}
              >
                {idx + 1}
                {isFlag && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-amber-400" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800">
        <button
          onClick={onSubmit}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white py-2.5 text-xs font-bold transition-all shadow-lg shadow-blue-600/30"
        >
          Submit Final Exam
          <ArrowRight className="h-3.5 w-3.5" />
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
  const { isLoggedIn, isGuest, isLoginModalOpen, openLoginModal, closeLoginModal } = useAuth();
  const learnModules = useLearnModules(certId);
  const durationMins = EXAM_DURATIONS[certId] ?? 60;

  const [answers, setAnswers] = useState<Map<string, number>>(new Map());
  const [multiAnswers, setMultiAnswers] = useState<Map<string, number[]>>(new Map());
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [showLoginWall, setShowLoginWall] = useState(false);

  const handleSubmit = useCallback(() => {
    if (submitted) return;
    setSubmitted(true);
    const result = calculateQuizResult(certId, questions, answers, startTime, Date.now(), multiAnswers);
    saveQuizResult(result);
    db.updateCertStatus(certId, certLabel, result.score);
    syncUserStatsOnQuizCompletion(result);
    router.push(`/results/${result.id}`);
  }, [submitted, certId, certLabel, questions, answers, startTime, multiAnswers, router]);

  const { remaining, display: timerDisplay, isWarning } = useCountdown(durationMins * 60, handleSubmit);

  const currentQuestion = questions[currentIndex];
  const answeredCount = getAnsweredCount(questions, answers, multiAnswers);
  const allAnswered = areAllQuestionsAnswered(questions, answers, multiAnswers);

  const isAnswered = useCallback((q: Question) =>
    q.type === 'multiple-choice'
      ? (multiAnswers.get(q.id)?.length ?? 0) > 0
      : answers.has(q.id),
    [answers, multiAnswers]
  );

  const bestModule = useMemo(() => {
    if (!currentQuestion) return null;
    return findBestModule(currentQuestion.topic, learnModules);
  }, [currentQuestion, learnModules]);

  // Handle question navigation with 5-question login wall check for guests
  const handleNavigate = useCallback((index: number) => {
    if (isGuest && index >= 5) {
      setShowLoginWall(true);
      return;
    }
    setCurrentIndex(index);
    setShowLoginWall(false);
  }, [isGuest]);

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      if (isGuest && currentIndex + 1 >= 5) {
        setShowLoginWall(true);
      } else {
        setCurrentIndex((i) => i + 1);
      }
    }
  }, [currentIndex, questions.length, isGuest]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setShowLoginWall(false);
    }
  }, [currentIndex]);

  const handleSingleSelect = useCallback((optionIndex: number) => {
    if (!currentQuestion) return;
    setAnswers((prev) => {
      const next = new Map(prev);
      next.set(currentQuestion.id, optionIndex);
      return next;
    });
  }, [currentQuestion]);

  const handleMultiToggle = useCallback((optionIndex: number) => {
    if (!currentQuestion) return;
    setMultiAnswers((prev) => {
      const next = new Map(prev);
      const current = next.get(currentQuestion.id) ?? [];
      const updated = current.includes(optionIndex)
        ? current.filter((i) => i !== optionIndex)
        : [...current, optionIndex].sort((a, b) => a - b);
      next.set(currentQuestion.id, updated);
      return next;
    });
  }, [currentQuestion]);

  const handleToggleFlag = useCallback(() => {
    if (!currentQuestion) return;
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) next.delete(currentQuestion.id);
      else next.add(currentQuestion.id);
      return next;
    });
  }, [currentQuestion]);

  if (!currentQuestion) return null;

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] py-6 px-4">
      <div className="mx-auto max-w-5xl">
        {/* Top Header Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#090e1c] p-4 shadow-xl">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-blue-600 px-2 py-0.5 text-xs font-black text-white">
                {certLabel}
              </span>
              <h1 className="text-sm md:text-base font-bold text-white">{certSubtitle}</h1>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Question {currentIndex + 1} of {questions.length} • {currentQuestion.topic}
            </div>
          </div>

          {/* Countdown Timer */}
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold ${
              isWarning
                ? 'border-red-500/50 bg-red-950/30 text-red-400 animate-pulse'
                : 'border-slate-800 bg-[#060913] text-slate-200'
            }`}>
              <Clock className="h-3.5 w-3.5" />
              <span>{timerDisplay}</span>
            </div>

            <button
              onClick={handleToggleFlag}
              className={`p-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 transition-colors ${
                flagged.has(currentQuestion.id)
                  ? 'border-amber-500/50 bg-amber-950/30 text-amber-400'
                  : 'border-slate-800 bg-[#060913] text-slate-400 hover:text-slate-200'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Flag</span>
            </button>
          </div>
        </div>

        {/* Main Quiz Area */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Panel */}
          <div className="lg:col-span-3">
            {showLoginWall ? (
              /* ── 5-Question Login Wall Overlay ── */
              <div className="rounded-2xl border border-blue-500/40 bg-[#080d1a] p-8 text-center shadow-2xl animate-in fade-in duration-200">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-400 border border-blue-500/40">
                  <Lock className="h-6 w-6 text-sky-400" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">5-Question Free Preview Reached</h2>
                <p className="text-xs text-slate-400 max-w-md mx-auto mb-6 leading-relaxed">
                  Sign in with a free account to unlock the full 20+ questions, save your study streak, and track certification readiness in your profile.
                </p>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={openLoginModal}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 text-xs font-bold transition-all shadow-lg shadow-blue-600/30"
                  >
                    <User className="h-4 w-4" /> Sign In Free to Continue
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-800 bg-[#070b16] p-6 shadow-xl">
                {/* Scenario if present */}
                {currentQuestion.scenario && (
                  <div className="mb-4 rounded-xl border border-blue-900/30 bg-[#090e1c] p-3.5 text-xs text-slate-300 italic leading-relaxed">
                    {currentQuestion.scenario}
                  </div>
                )}

                {/* Question Text */}
                <h2 className="text-base md:text-lg font-bold text-white mb-6 leading-relaxed">
                  {currentQuestion.question}
                </h2>

                {/* Options List */}
                <OptionList
                  question={currentQuestion}
                  selectedSingle={answers.get(currentQuestion.id)}
                  selectedMulti={multiAnswers.get(currentQuestion.id) ?? []}
                  accentHex="#3b82f6"
                  onSingleSelect={handleSingleSelect}
                  onMultiToggle={handleMultiToggle}
                />

                {/* Explanation Panel */}
                <ExplanationPanel
                  question={currentQuestion}
                  bestModule={bestModule}
                  accentHex="#3b82f6"
                />

                {/* Bottom Navigation Row */}
                <div className="mt-8 flex items-center justify-between pt-4 border-t border-slate-800">
                  <button
                    onClick={handlePrev}
                    disabled={currentIndex === 0}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-[#090e1c] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" /> Previous
                  </button>

                  <div className="text-xs text-slate-400 font-medium">
                    {answeredCount} of {questions.length} completed
                  </div>

                  {currentIndex === questions.length - 1 ? (
                    <button
                      onClick={handleSubmit}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2 text-xs font-bold transition-all shadow-md shadow-emerald-600/30"
                    >
                      Finish Exam <CheckCircle2 className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      onClick={handleNext}
                      className="inline-flex items-center gap-1 rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 text-xs font-bold transition-all shadow-md shadow-blue-600/30"
                    >
                      Next <ChevronRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar Navigator */}
          <div className="lg:col-span-1">
            <SidebarNavigator
              questions={questions}
              currentIndex={currentIndex}
              flagged={flagged}
              isAnswered={isAnswered}
              answeredCount={answeredCount}
              allAnswered={allAnswered}
              accentHex="#3b82f6"
              onNavigate={handleNavigate}
              onSubmit={handleSubmit}
            />
          </div>
        </div>
      </div>

      {/* Global Login Modal */}
      <LoginModal isOpen={isLoginModalOpen} onClose={closeLoginModal} />
    </div>
  );
}
