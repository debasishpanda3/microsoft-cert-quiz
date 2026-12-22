'use client';

/**
 * app/plan/[examId]/page.tsx
 *
 * Study planner for one exam: pick an exam date and weekly hours, see a live countdown and a
 * week-by-week roadmap built from the exam's topics. The plan is saved per exam in localStorage.
 */
import { useState, useSyncExternalStore } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { AlertCircle, ArrowLeft, CalendarDays, Play, Trash2 } from 'lucide-react';
import { getExamById } from '@/lib/exam-registry';
import {
  buildRoadmap,
  clearExamPlan,
  daysUntil,
  getExamPlan,
  saveExamPlan,
  formatDate,
  MAX_HOURS_PER_WEEK,
  MIN_HOURS_PER_WEEK,
  PLANS_KEY,
} from '@/lib/exam-plan';

// Plans live in localStorage. useSyncExternalStore reads them after hydration (no effect needed)
// and re-renders when this page saves or clears a plan, or another tab changes it.
const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener('storage', cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', cb);
  };
}
function notifyPlansChanged() {
  listeners.forEach((cb) => cb());
}
function getSnapshot(): string | null {
  try {
    return localStorage.getItem(PLANS_KEY) ?? '';
  } catch {
    return '';
  }
}
/** null on the server = "not loaded yet", so the saved plan never flashes in during hydration. */
function getServerSnapshot(): string | null {
  return null;
}

function countdownLabel(days: number): string {
  if (days > 1) return `${days} days to go`;
  if (days === 1) return 'Tomorrow';
  if (days === 0) return 'Exam day';
  return `Exam was ${-days} day${days === -1 ? '' : 's'} ago`;
}

export default function PlanPage() {
  const params = useParams();
  const examId = typeof params?.examId === 'string' ? params.examId : '';
  const exam = getExamById(examId);

  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const loaded = raw !== null;
  const plan = loaded && examId ? getExamPlan(examId) : null;

  // null = "show the saved value"; set once the user edits the field.
  const [dateInput, setDateInput] = useState<string | null>(null);
  const [hoursInput, setHoursInput] = useState<number | null>(null);
  const [error, setError] = useState('');
  const date = dateInput ?? plan?.examDate ?? '';
  const hours = hoursInput ?? plan?.hoursPerWeek ?? 6;

  if (!exam) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <AlertCircle className="mb-4 h-12 w-12 text-blue-400" />
        <h1 className="mb-2 text-2xl font-bold text-white">Exam not found</h1>
        <p className="mb-6 max-w-md text-sm text-slate-400">No exam matches &ldquo;{examId}&rdquo;.</p>
        <Link href="/" className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-500">
          <ArrowLeft className="h-4 w-4" /> Browse exams
        </Link>
      </div>
    );
  }

  const today = formatDate(new Date());
  const days = plan ? daysUntil(plan.examDate) : null;
  const roadmap = plan ? buildRoadmap(exam.topics, plan.examDate, plan.hoursPerWeek) : [];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = saveExamPlan(exam!.id, date, hours);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError('');
    setDateInput(null);
    setHoursInput(null);
    notifyPlansChanged();
  }

  function handleClear() {
    clearExamPlan(exam!.id);
    setDateInput(null);
    setHoursInput(null);
    setError('');
    notifyPlansChanged();
  }

  return (
    <div className="mx-auto max-w-3xl px-[4%] py-10">
      <Link href="/" title="Back to all exams" className="mb-4 inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" /> All exams
      </Link>

      <p className="text-xs font-semibold text-slate-400">{exam.code}</p>
      <h1 className="mb-1 text-2xl font-black text-white">{exam.title}</h1>
      <p className="mb-6 text-sm text-slate-400">Set your exam date to get a countdown and a week-by-week study roadmap.</p>

      <form onSubmit={handleSubmit} className="grid gap-3 rounded-lg border border-white/10 bg-nf-surface p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <label htmlFor="plan-date" className="mb-1 block text-xs font-semibold text-slate-300">Exam date</label>
          <input
            id="plan-date"
            title="The day you sit the exam"
            type="date"
            value={date}
            min={today}
            onChange={(e) => setDateInput(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-nf-bg px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-500"
          />
        </div>
        <div>
          <label htmlFor="plan-hours" className="mb-1 block text-xs font-semibold text-slate-300">Study hours per week</label>
          <input
            id="plan-hours"
            title={`Between ${MIN_HOURS_PER_WEEK} and ${MAX_HOURS_PER_WEEK} hours`}
            type="number"
            min={MIN_HOURS_PER_WEEK}
            max={MAX_HOURS_PER_WEEK}
            value={hours}
            onChange={(e) => setHoursInput(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-700 bg-nf-bg px-3 py-2 text-sm text-slate-100 outline-none focus:border-blue-500"
          />
        </div>
        <button
          type="submit"
          title="Save the plan in this browser"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-500"
        >
          <CalendarDays className="h-4 w-4" /> {plan ? 'Update plan' : 'Create plan'}
        </button>
      </form>

      <p role="alert" className="mt-2 min-h-5 text-sm text-red-400">{error}</p>

      {loaded && plan && days !== null && (
        <section className="mt-4" aria-label="Exam countdown and roadmap">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 border-l-4 bg-nf-surface p-4" style={{ borderLeftColor: exam.accentHex }}>
            <div>
              <p className="text-3xl font-black text-white" aria-live="polite">{countdownLabel(days)}</p>
              <p className="text-xs text-slate-400">Exam on {plan.examDate} · {plan.hoursPerWeek} h/week</p>
            </div>
            <div className="flex items-center gap-3">
              <Link href={exam.quizHref} className="inline-flex items-center gap-1.5 rounded bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-500">
                <Play className="h-3.5 w-3.5" /> Practice
              </Link>
              <button
                type="button"
                onClick={handleClear}
                title="Delete this study plan from your browser"
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove plan
              </button>
            </div>
          </div>

          {days < 1 ? (
            <p className="text-sm text-slate-400">
              {days === 0 ? 'Good luck today.' : 'This exam date has passed.'} Update the date above to build a new roadmap.
            </p>
          ) : (
            <ol className="space-y-3">
              {roadmap.map((w) => (
                <li key={w.week} className="rounded-lg border border-white/10 bg-nf-surface p-4">
                  <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-sm font-bold text-white">
                      Week {w.week}: {w.title}
                    </h2>
                    <span className="text-xs text-slate-500">from {w.startDate} · {w.hours} h</span>
                  </div>
                  {w.kind === 'study' ? (
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {w.topics.map((t) => (
                        <li key={t} className="rounded bg-white/10 px-2 py-0.5 text-xs text-slate-200">{t}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-400">Take full-length practice exams under timed conditions and revisit the topics you miss most.</p>
                  )}
                </li>
              ))}
            </ol>
          )}
        </section>
      )}
    </div>
  );
}
