'use client';

/**
 * app/custom-quiz/page.tsx
 *
 * Custom quiz generator (/custom-quiz). Multi-step flow with a step indicator:
 *   1. Input   - paste text, choose question count + difficulty, Generate button, how-it-works guide
 *   2. Quiz    - progress bar, question card, Previous/Next, question overview grid
 *   3. Results - score ring, stat pills, topic accuracy bars, answer review, action buttons
 */
import { useState, useRef, useCallback } from 'react';
import {
  Sparkles, FileText, ChevronLeft, ChevronRight, CheckCircle,
  RefreshCw, BookOpen, Zap, Target, BarChart3, AlertCircle,
  ClipboardPaste, Settings2, Play, Trophy, RotateCcw, Eye, EyeOff,
} from 'lucide-react';
import { generateQuiz, Difficulty, GeneratedQuestion, GeneratorResult } from '@/lib/quiz-generator';
import { generateId } from '@/lib/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

type Step = 'configure' | 'generating' | 'quiz' | 'results';

interface Config {
  count: 5 | 10 | 15 | 20;
  difficulty: Difficulty;
}

// ─── Difficulty meta ──────────────────────────────────────────────────────────

const DIFFICULTY_META: Record<Difficulty, { label: string; desc: string; color: string; bg: string; border: string }> = {
  easy:   { label: 'Easy',   desc: 'Definition & recall questions', color: '#16a34a', bg: 'rgba(22,163,74,0.08)',   border: 'rgba(22,163,74,0.3)'  },
  medium: { label: 'Medium', desc: 'Mix of templates & concepts',   color: '#d97706', bg: 'rgba(217,119,6,0.08)',   border: 'rgba(217,119,6,0.3)'  },
  hard:   { label: 'Hard',   desc: 'Fill-in-blank & factual recall', color: '#dc2626', bg: 'rgba(220,38,38,0.08)',   border: 'rgba(220,38,38,0.3)'  },
  mixed:  { label: 'Mixed',  desc: 'Cycling across all difficulties', color: '#7c3aed', bg: 'rgba(124,58,237,0.08)', border: 'rgba(124,58,237,0.3)' },
};

const COUNT_OPTIONS: Array<5 | 10 | 15 | 20> = [5, 10, 15, 20];

// ─── Sub-components ───────────────────────────────────────────────────────────

function Step1Configure({
  text,
  setText,
  config,
  setConfig,
  onGenerate,
}: {
  text: string;
  setText: (v: string) => void;
  config: Config;
  setConfig: (c: Config) => void;
  onGenerate: () => void;
}) {
  const MIN_CHARS = 150;
  const charCount = text.trim().length;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const canGenerate = charCount >= MIN_CHARS;
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function handlePaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    // allow default, just trigger re-render
    setTimeout(() => setText(textareaRef.current?.value ?? ''), 0);
    e.stopPropagation();
  }

  return (
    <div className="mx-auto max-w-3xl">

      {/* Page header */}
      <div className="mb-10 text-center">
        <div
          className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl"
          style={{ background: 'linear-gradient(135deg,rgba(59,130,246,0.15),rgba(139,92,246,0.15))' }}
        >
          <Sparkles className="h-8 w-8" style={{ color: 'var(--accent-alt)' }} />
        </div>
        <h1 className="display-heading mb-2 text-3xl" style={{ color: 'var(--foreground)' }}>
          Custom Quiz Generator
        </h1>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          Paste any text — article, notes, documentation — and get a tailored quiz in seconds.
        </p>
      </div>

      {/* ── Text input ── */}
      <div
        className="mb-6 overflow-hidden rounded-2xl border"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
      >
        {/* Toolbar */}
        <div
          className="flex items-center gap-3 border-b px-5 py-3"
          style={{ borderColor: 'var(--border)' }}
        >
          <FileText className="h-4 w-4 shrink-0" style={{ color: 'var(--muted)' }} />
          <span className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>
            Study Material
          </span>
          <div className="ml-auto flex items-center gap-4 text-xs tabular-nums" style={{ color: 'var(--muted)' }}>
            <span>{wordCount.toLocaleString()} words</span>
            <span
              className="rounded-full px-2 py-0.5 text-xs font-semibold"
              style={
                charCount === 0
                  ? { background: 'var(--border)', color: 'var(--muted)' }
                  : canGenerate
                  ? { background: 'rgba(22,163,74,0.12)', color: '#16a34a' }
                  : { background: 'rgba(217,119,6,0.12)', color: '#d97706' }
              }
            >
              {charCount < MIN_CHARS ? `${MIN_CHARS - charCount} more chars needed` : `${charCount.toLocaleString()} chars ✓`}
            </span>
          </div>
        </div>

        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onPaste={handlePaste}
          placeholder={`Paste your study material, article, or notes here…\n\nExamples:\n• A Wikipedia article about cloud computing\n• Lecture notes from a course\n• Documentation from a technical guide\n• Any paragraph-length text (min ${MIN_CHARS} characters)`}
          rows={14}
          className="w-full resize-y px-5 py-4 text-sm outline-none"
          style={{
            background: 'var(--surface)',
            color: 'var(--foreground)',
            lineHeight: 1.75,
          }}
        />

        {/* Paste hint strip */}
        {charCount === 0 && (
          <div
            className="flex items-center gap-2 border-t px-5 py-2.5 text-xs"
            style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
          >
            <ClipboardPaste className="h-3.5 w-3.5 shrink-0" />
            Tip: Ctrl+V / ⌘V to paste — or type directly in the box above
          </div>
        )}
      </div>

      {/* ── Configuration panel ── */}
      <div
        className="mb-6 rounded-2xl border p-5"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
      >
        <div className="mb-4 flex items-center gap-2">
          <Settings2 className="h-4 w-4" style={{ color: 'var(--muted)' }} />
          <span className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>
            Quiz Settings
          </span>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          {/* Number of questions */}
          <div>
            <label className="mb-2.5 block text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
              Number of Questions
            </label>
            <div className="grid grid-cols-4 gap-2">
              {COUNT_OPTIONS.map((n) => (
                <button
                  key={n}
                  onClick={() => setConfig({ ...config, count: n })}
                  className="rounded-xl border-2 py-3 text-sm font-bold transition-all"
                  style={
                    config.count === n
                      ? { borderColor: 'var(--accent)', background: 'rgba(59,130,246,0.1)', color: 'var(--accent)' }
                      : { borderColor: 'var(--border)', background: 'var(--background)', color: 'var(--muted)' }
                  }
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <label className="mb-2.5 block text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
              Difficulty Level
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(DIFFICULTY_META) as Difficulty[]).map((d) => {
                const meta = DIFFICULTY_META[d];
                const active = config.difficulty === d;
                return (
                  <button
                    key={d}
                    onClick={() => setConfig({ ...config, difficulty: d })}
                    className="rounded-xl border-2 px-3 py-2.5 text-left transition-all"
                    style={
                      active
                        ? { borderColor: meta.color, background: meta.bg, color: meta.color }
                        : { borderColor: 'var(--border)', background: 'var(--background)', color: 'var(--muted)' }
                    }
                  >
                    <div className="text-xs font-bold">{meta.label}</div>
                    <div className="mt-0.5 text-xs opacity-70">{meta.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── Generate button ── */}
      <button
        onClick={onGenerate}
        disabled={!canGenerate}
        className="relative w-full overflow-hidden rounded-2xl py-4 text-sm font-bold text-white transition-all disabled:cursor-not-allowed disabled:opacity-40"
        style={{ background: canGenerate ? 'linear-gradient(135deg,var(--accent),var(--accent-alt))' : 'var(--border)' }}
      >
        <span className="flex items-center justify-center gap-2">
          <Play className="h-4 w-4" />
          Generate {config.count} Questions · {DIFFICULTY_META[config.difficulty].label}
        </span>
      </button>

      {!canGenerate && charCount > 0 && (
        <p className="mt-2 text-center text-xs" style={{ color: 'var(--muted)' }}>
          Add {MIN_CHARS - charCount} more characters to enable generation
        </p>
      )}

      {/* How it works */}
      <div
        className="mt-8 rounded-2xl border p-5"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
      >
        <h3 className="mb-4 text-sm font-semibold" style={{ color: 'var(--foreground)' }}>How it works</h3>
        <div className="grid gap-3 sm:grid-cols-4">
          {[
            { icon: <ClipboardPaste className="h-4 w-4" />, label: 'Paste text', desc: 'Any article, notes, or documentation' },
            { icon: <Settings2 className="h-4 w-4" />, label: 'Configure', desc: 'Pick question count & difficulty' },
            { icon: <Zap className="h-4 w-4" />, label: 'Auto-generate', desc: 'Instant, no AI API required' },
            { icon: <Target className="h-4 w-4" />, label: 'Take the quiz', desc: 'Score yourself with explanations' },
          ].map(({ icon, label, desc }) => (
            <div key={label} className="text-center">
              <div
                className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ background: 'rgba(99,102,241,0.1)', color: 'var(--accent-alt)' }}
              >
                {icon}
              </div>
              <div className="text-xs font-semibold" style={{ color: 'var(--foreground)' }}>{label}</div>
              <div className="text-xs" style={{ color: 'var(--muted)' }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Generating screen ────────────────────────────────────────────────────────

function StepGenerating({ config }: { config: Config }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 text-center">
      <div className="relative">
        <div
          className="h-20 w-20 animate-spin rounded-full border-4 border-t-transparent"
          style={{ borderColor: 'var(--accent-alt)', borderTopColor: 'transparent' }}
        />
        <Sparkles
          className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2"
          style={{ color: 'var(--accent-alt)' }}
        />
      </div>
      <div>
        <p className="text-lg font-bold" style={{ color: 'var(--foreground)' }}>
          Analysing your text…
        </p>
        <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
          Extracting concepts · Building {config.count} {DIFFICULTY_META[config.difficulty].label} questions
        </p>
      </div>
      <div className="flex gap-1.5">
        {[0, 0.15, 0.3].map((delay, i) => (
          <div
            key={i}
            className="h-2 w-2 animate-bounce rounded-full"
            style={{ background: 'var(--accent-alt)', animationDelay: `${delay}s` }}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Quiz screen ──────────────────────────────────────────────────────────────

function StepQuiz({
  questions,
  detectedTopics,
  config,
  onFinish,
}: {
  questions: GeneratedQuestion[];
  detectedTopics: string[];
  config: Config;
  onFinish: (answers: Map<string, number>) => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Map<string, number>>(new Map());

  const current = questions[currentIndex];
  const selected = answers.get(current.id);
  const answered = answers.size;
  const allAnswered = answered === questions.length;
  const diff = DIFFICULTY_META[current.difficulty];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  function select(idx: number) {
    setAnswers(prev => new Map(prev).set(current.id, idx));
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Header */}
      <div className="mb-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{ background: 'linear-gradient(135deg,rgba(59,130,246,0.15),rgba(139,92,246,0.15))' }}
            >
              <Sparkles className="h-4 w-4" style={{ color: 'var(--accent-alt)' }} />
            </div>
            <div>
              <h2 className="text-lg font-bold" style={{ color: 'var(--foreground)' }}>
                Custom Quiz
              </h2>
              {detectedTopics.length > 0 && (
                <p className="text-xs" style={{ color: 'var(--muted)' }}>
                  {detectedTopics.slice(0, 3).join(' · ')}
                </p>
              )}
            </div>
          </div>
          <div
            className="rounded-lg border px-3 py-1.5 text-xs font-semibold tabular-nums"
            style={{ borderColor: 'var(--border)', color: 'var(--muted)', background: 'var(--surface)' }}
          >
            {currentIndex + 1} / {questions.length}
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-1 h-1.5 w-full overflow-hidden rounded-full" style={{ background: 'var(--border)' }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${progress}%`, background: 'var(--accent-alt)' }}
          />
        </div>
        <div className="flex justify-between text-xs" style={{ color: 'var(--muted)' }}>
          <span>{answered} of {questions.length} answered</span>
          <span>{Math.round(progress)}%</span>
        </div>
      </div>

      {/* Question card */}
      <div
        className="mb-5 rounded-2xl border p-7"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
      >
        {/* Badges */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span
            className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
            style={{ background: diff.bg, color: diff.color, border: `1px solid ${diff.border}` }}
          >
            {diff.label}
          </span>
          <span
            className="rounded-full px-2.5 py-0.5 text-xs font-medium"
            style={{ background: 'var(--background)', color: 'var(--muted)', border: '1px solid var(--border)' }}
          >
            {current.topic}
          </span>
        </div>

        <h3 className="mb-5 text-lg font-semibold leading-snug" style={{ color: 'var(--foreground)' }}>
          {current.question}
        </h3>

        <div className="space-y-2.5">
          {current.options.map((opt, i) => {
            const isSelected = selected === i;
            const letter = ['A', 'B', 'C', 'D'][i];
            return (
              <button
                key={i}
                onClick={() => select(i)}
                className="w-full rounded-xl border-2 p-4 text-left transition-all"
                style={
                  isSelected
                    ? { borderColor: 'var(--accent-alt)', background: 'rgba(124,58,237,0.08)' }
                    : { borderColor: 'var(--border)', background: 'var(--surface)' }
                }
              >
                <div className="flex items-start gap-3">
                  <span
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-all"
                    style={
                      isSelected
                        ? { borderColor: 'var(--accent-alt)', background: 'var(--accent-alt)', color: '#fff' }
                        : { borderColor: 'var(--border)', color: 'var(--muted)' }
                    }
                  >
                    {isSelected ? <CheckCircle className="h-3.5 w-3.5" /> : letter}
                  </span>
                  <span
                    className="text-sm leading-relaxed"
                    style={{ color: isSelected ? 'var(--foreground)' : 'var(--muted)', fontWeight: isSelected ? 500 : 400 }}
                  >
                    {opt}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
          className="flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-40"
          style={{ borderColor: 'var(--border)', color: 'var(--muted)', background: 'var(--surface)' }}
        >
          <ChevronLeft className="h-4 w-4" /> Previous
        </button>

        {currentIndex < questions.length - 1 ? (
          <button
            onClick={() => setCurrentIndex(i => i + 1)}
            className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-all hover:opacity-90"
            style={{ background: 'var(--accent-alt)' }}
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={() => onFinish(answers)}
            disabled={!allAnswered}
            className="flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold text-white transition-all disabled:cursor-not-allowed disabled:opacity-50"
            style={{ background: allAnswered ? '#16a34a' : 'var(--border)' }}
          >
            <Trophy className="h-4 w-4" /> Submit Quiz
          </button>
        )}
      </div>

      {/* Question overview grid */}
      <div
        className="mt-7 rounded-2xl border p-5"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
      >
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
          Question overview
        </p>
        <div className="flex flex-wrap gap-1.5">
          {questions.map((q, i) => {
            const isAnswered = answers.has(q.id);
            const isCurrent = i === currentIndex;
            return (
              <button
                key={q.id}
                onClick={() => setCurrentIndex(i)}
                title={`Q${i + 1}${isAnswered ? ' ✓' : ''}`}
                className="h-8 w-8 rounded-lg border-2 text-xs font-semibold transition-all hover:scale-110"
                style={
                  isCurrent
                    ? { borderColor: 'var(--accent-alt)', background: 'var(--accent-alt)', color: '#fff' }
                    : isAnswered
                    ? { borderColor: '#16a34a', background: 'rgba(22,163,74,0.12)', color: '#16a34a' }
                    : { borderColor: 'var(--border)', background: 'var(--background)', color: 'var(--muted)' }
                }
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Results screen ───────────────────────────────────────────────────────────

function StepResults({
  questions,
  answers,
  detectedTopics,
  config,
  onRetry,
  onReset,
}: {
  questions: GeneratedQuestion[];
  answers: Map<string, number>;
  detectedTopics: string[];
  config: Config;
  onRetry: () => void;
  onReset: () => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const [revealedIdx, setRevealedIdx] = useState<Set<number>>(new Set());

  const total = questions.length;
  const correct = questions.filter((q) => answers.get(q.id) === q.correctAnswer).length;
  const score = Math.round((correct / total) * 100);
  const passed = score >= 60;

  const topicScores = detectedTopics.map((topic) => {
    const topicQs = questions.filter((q) => q.topic === topic);
    if (topicQs.length === 0) return null;
    const topicCorrect = topicQs.filter((q) => answers.get(q.id) === q.correctAnswer).length;
    return { topic, correct: topicCorrect, total: topicQs.length, pct: Math.round((topicCorrect / topicQs.length) * 100) };
  }).filter(Boolean) as { topic: string; correct: number; total: number; pct: number }[];

  function toggleReveal(i: number) {
    setRevealedIdx(prev => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  }

  const displayedQs = showAll ? questions : questions.filter((q) => answers.get(q.id) !== q.correctAnswer);

  return (
    <div className="mx-auto max-w-3xl">

      {/* Score ring card */}
      <div
        className="mb-8 overflow-hidden rounded-2xl border"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
      >
        <div
          className="px-6 py-5"
          style={{ background: passed ? 'rgba(22,163,74,0.06)' : 'rgba(220,38,38,0.06)' }}
        >
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            {/* SVG score ring */}
            <div className="relative h-28 w-28 shrink-0">
              <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                <circle cx="50" cy="50" r="40" fill="none" stroke="var(--border)" strokeWidth="10" />
                <circle
                  cx="50" cy="50" r="40" fill="none"
                  stroke={passed ? '#16a34a' : '#dc2626'}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  strokeDashoffset={`${2 * Math.PI * 40 * (1 - score / 100)}`}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black" style={{ color: passed ? '#16a34a' : '#dc2626' }}>
                  {score}%
                </span>
              </div>
            </div>

            <div className="text-center sm:text-left">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5" style={{ color: passed ? '#16a34a' : '#dc2626' }} />
                <h2 className="text-xl font-black" style={{ color: 'var(--foreground)' }}>
                  {passed ? 'Great job!' : 'Keep practising'}
                </h2>
              </div>
              <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
                {correct} of {total} correct · {DIFFICULTY_META[config.difficulty].label} difficulty
              </p>
              {detectedTopics.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {detectedTopics.slice(0, 3).map((t) => (
                    <span
                      key={t}
                      className="rounded-full px-2 py-0.5 text-xs font-medium"
                      style={{ background: 'var(--background)', color: 'var(--muted)', border: '1px solid var(--border)' }}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Stats pills */}
            <div className="ml-auto flex gap-3 sm:flex-col">
              <div className="rounded-xl px-4 py-2 text-center" style={{ background: 'rgba(22,163,74,0.1)' }}>
                <div className="text-lg font-black" style={{ color: '#16a34a' }}>{correct}</div>
                <div className="text-xs" style={{ color: 'var(--muted)' }}>Correct</div>
              </div>
              <div className="rounded-xl px-4 py-2 text-center" style={{ background: 'rgba(220,38,38,0.1)' }}>
                <div className="text-lg font-black" style={{ color: '#dc2626' }}>{total - correct}</div>
                <div className="text-xs" style={{ color: 'var(--muted)' }}>Wrong</div>
              </div>
            </div>
          </div>
        </div>

        {/* Topic accuracy bars */}
        {topicScores.length > 0 && (
          <div className="border-t px-6 py-4" style={{ borderColor: 'var(--border)' }}>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
              Topic accuracy
            </p>
            <div className="space-y-2.5">
              {topicScores.map(({ topic, pct, correct: c, total: t }) => (
                <div key={topic}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span style={{ color: 'var(--foreground)' }}>{topic}</span>
                    <span style={{ color: 'var(--muted)' }}>{c}/{t} · {pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ background: 'var(--border)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${pct}%`,
                        background: pct >= 70 ? '#16a34a' : pct >= 40 ? '#d97706' : '#dc2626',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Review section */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>
          {showAll ? 'All Questions' : `Wrong Answers (${total - correct})`}
        </h3>
        <button
          onClick={() => setShowAll(v => !v)}
          className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
          style={{ borderColor: 'var(--border)', color: 'var(--muted)', background: 'var(--surface)' }}
        >
          {showAll ? <><EyeOff className="h-3.5 w-3.5" /> Wrong only</> : <><Eye className="h-3.5 w-3.5" /> Show all</>}
        </button>
      </div>

      {displayedQs.length === 0 && !showAll && (
        <div
          className="mb-6 rounded-2xl border py-8 text-center"
          style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
        >
          <Trophy className="mx-auto mb-2 h-8 w-8" style={{ color: '#16a34a' }} />
          <p className="font-semibold" style={{ color: 'var(--foreground)' }}>Perfect score!</p>
          <p className="text-sm" style={{ color: 'var(--muted)' }}>You got every question right.</p>
        </div>
      )}

      <div className="mb-8 space-y-3">
        {displayedQs.map((q, idx) => {
          const sel = answers.get(q.id) ?? -1;
          const isCorrect = sel === q.correctAnswer;
          const revealed = revealedIdx.has(idx);
          const diff = DIFFICULTY_META[q.difficulty];

          return (
            <div
              key={q.id}
              className="rounded-2xl border overflow-hidden"
              style={{
                borderColor: isCorrect ? 'rgba(22,163,74,0.3)' : 'rgba(220,38,38,0.3)',
                background: 'var(--surface)',
              }}
            >
              {/* Question header */}
              <div
                className="flex items-start justify-between gap-3 px-5 py-4"
                style={{ background: isCorrect ? 'rgba(22,163,74,0.05)' : 'rgba(220,38,38,0.05)' }}
              >
                <div className="flex items-start gap-2.5">
                  <div
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs"
                    style={
                      isCorrect
                        ? { background: '#16a34a', color: '#fff' }
                        : { background: '#dc2626', color: '#fff' }
                    }
                  >
                    {isCorrect ? '✓' : '✗'}
                  </div>
                  <div>
                    <p className="text-sm font-medium leading-snug" style={{ color: 'var(--foreground)' }}>
                      {q.question}
                    </p>
                    <div className="mt-1.5 flex gap-2">
                      <span className="text-xs rounded-full px-2 py-0.5" style={{ background: diff.bg, color: diff.color, border: `1px solid ${diff.border}` }}>
                        {diff.label}
                      </span>
                      <span className="text-xs" style={{ color: 'var(--muted)' }}>{q.topic}</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => toggleReveal(idx)}
                  className="shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors"
                  style={{ borderColor: 'var(--border)', color: 'var(--muted)', background: 'var(--background)' }}
                >
                  {revealed ? 'Hide' : 'Explain'}
                </button>
              </div>

              {/* Options */}
              <div className="grid gap-1.5 px-5 py-4 sm:grid-cols-2">
                {q.options.map((opt, i) => {
                  const isChosen = sel === i;
                  const isRight = i === q.correctAnswer;
                  return (
                    <div
                      key={i}
                      className="rounded-lg px-3 py-2 text-xs"
                      style={
                        isRight
                          ? { background: 'rgba(22,163,74,0.1)', border: '1px solid rgba(22,163,74,0.4)', color: '#16a34a', fontWeight: 600 }
                          : isChosen && !isRight
                          ? { background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.3)', color: '#dc2626' }
                          : { background: 'var(--background)', border: '1px solid var(--border)', color: 'var(--muted)' }
                      }
                    >
                      <span className="mr-1.5 font-bold">{['A','B','C','D'][i]}.</span>{opt}
                      {isRight && <span className="ml-1.5">✓</span>}
                      {isChosen && !isRight && <span className="ml-1.5">✗</span>}
                    </div>
                  );
                })}
              </div>

              {/* Explanation */}
              {revealed && (
                <div
                  className="border-t px-5 py-3.5 text-xs leading-relaxed"
                  style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
                >
                  <strong style={{ color: 'var(--foreground)' }}>Source: </strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={onRetry}
          className="flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-colors hover:opacity-80"
          style={{ borderColor: 'var(--border)', color: 'var(--foreground)', background: 'var(--surface)' }}
        >
          <RefreshCw className="h-4 w-4" /> Retry same questions
        </button>
        <button
          onClick={onReset}
          className="flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white transition-all hover:opacity-90"
          style={{ background: 'linear-gradient(135deg,var(--accent),var(--accent-alt))' }}
        >
          <RotateCcw className="h-4 w-4" /> Generate new quiz
        </button>
      </div>
    </div>
  );
}

// ─── Main orchestrator ────────────────────────────────────────────────────────

export default function CustomQuizPage() {
  const [step, setStep] = useState<Step>('configure');
  const [text, setText] = useState('');
  const [config, setConfig] = useState<Config>({ count: 10, difficulty: 'mixed' });
  const [genResult, setGenResult] = useState<GeneratorResult | null>(null);
  const [finalAnswers, setFinalAnswers] = useState<Map<string, number>>(new Map());

  const handleGenerate = useCallback(() => {
    setStep('generating');
    // Slight delay for the animation to feel responsive
    setTimeout(() => {
      const result = generateQuiz(text, config);
      if (result.questions.length === 0) {
        setStep('configure');
        return;
      }
      setGenResult(result);
      setStep('quiz');
    }, 900);
  }, [text, config]);

  function handleFinish(answers: Map<string, number>) {
    setFinalAnswers(answers);
    setStep('results');
  }

  function handleRetry() {
    setFinalAnswers(new Map());
    setStep('quiz');
  }

  function handleReset() {
    setGenResult(null);
    setFinalAnswers(new Map());
    setStep('configure');
  }

  return (
    <div className="container mx-auto px-4 py-10">
      {/* Step indicator (shown during quiz + results) */}
      {(step === 'quiz' || step === 'results') && (
        <div className="mx-auto mb-8 max-w-3xl">
          <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--muted)' }}>
            <button onClick={handleReset} className="hover:underline" style={{ color: 'var(--accent)' }}>
              ← New quiz
            </button>
            <span>/</span>
            <span>{step === 'quiz' ? 'Taking quiz' : 'Results'}</span>
          </div>
        </div>
      )}

      {step === 'configure' && (
        <Step1Configure
          text={text}
          setText={setText}
          config={config}
          setConfig={setConfig}
          onGenerate={handleGenerate}
        />
      )}

      {step === 'generating' && <StepGenerating config={config} />}

      {step === 'quiz' && genResult && (
        <StepQuiz
          questions={genResult.questions}
          detectedTopics={genResult.detectedTopics}
          config={config}
          onFinish={handleFinish}
        />
      )}

      {step === 'results' && genResult && (
        <StepResults
          questions={genResult.questions}
          answers={finalAnswers}
          detectedTopics={genResult.detectedTopics}
          config={config}
          onRetry={handleRetry}
          onReset={handleReset}
        />
      )}
    </div>
  );
}

// Made with Bob
