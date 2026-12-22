/**
 * lib/exam-plan.ts
 *
 * Per-exam study planner: days until the exam and a week-by-week roadmap built from the
 * exam's topics. Plans (exam date + hours per week) are kept in localStorage, keyed by exam id.
 */

export interface ExamPlan {
  /** Exam day, YYYY-MM-DD (local). */
  examDate: string;
  hoursPerWeek: number;
}

export interface RoadmapWeek {
  /** 1-based week number. */
  week: number;
  /** First day of the week, YYYY-MM-DD (local). */
  startDate: string;
  title: string;
  /** Topics to cover this week (empty for the final review week). */
  topics: string[];
  kind: 'study' | 'review';
  hours: number;
}

export const PLANS_KEY = 'certquiz-exam-plans';
export const MIN_HOURS_PER_WEEK = 1;
export const MAX_HOURS_PER_WEEK = 40;
export const MAX_WEEKS = 26;

const DAY_MS = 86_400_000;

/** Parses YYYY-MM-DD as a local-time date at midnight; null if malformed or not a real date. */
export function parseDate(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(y, mo - 1, d);
  return date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d ? date : null;
}

export function formatDate(date: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

/** Whole calendar days from `now` to the exam date: 0 = today, negative = already passed. null if invalid. */
export function daysUntil(examDate: string, now: Date = new Date()): number | null {
  const target = parseDate(examDate);
  if (!target) return null;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / DAY_MS);
}

/**
 * Builds the roadmap. Weeks run from today to the exam (capped at MAX_WEEKS). With 3+ weeks the
 * last week is reserved for full practice exams and weak-area review; topics are spread evenly
 * over the rest, so a short runway packs several topics per week and a long one repeats focus.
 * Returns [] when the date is invalid, today or in the past.
 */
export function buildRoadmap(
  topics: string[],
  examDate: string,
  hoursPerWeek: number,
  now: Date = new Date()
): RoadmapWeek[] {
  const days = daysUntil(examDate, now);
  if (days === null || days < 1 || topics.length === 0) return [];

  const hours = Math.min(MAX_HOURS_PER_WEEK, Math.max(MIN_HOURS_PER_WEEK, Math.round(hoursPerWeek)));
  const totalWeeks = Math.min(MAX_WEEKS, Math.max(1, Math.ceil(days / 7)));
  const hasReviewWeek = totalWeeks >= 3;
  const studyWeeks = hasReviewWeek ? totalWeeks - 1 : totalWeeks;
  const n = topics.length;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const weeks: RoadmapWeek[] = [];
  for (let w = 0; w < studyWeeks; w++) {
    const start = Math.min(n - 1, Math.floor((w * n) / studyWeeks));
    const end = Math.max(start + 1, Math.floor(((w + 1) * n) / studyWeeks));
    const focus = topics.slice(start, end);
    const startDate = new Date(today.getTime() + w * 7 * DAY_MS);
    weeks.push({
      week: w + 1,
      startDate: formatDate(new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate())),
      title: focus.length === 1 ? focus[0] : `${focus[0]} to ${focus[focus.length - 1]}`,
      topics: focus,
      kind: 'study',
      hours,
    });
  }

  if (hasReviewWeek) {
    const startDate = new Date(today.getTime() + studyWeeks * 7 * DAY_MS);
    weeks.push({
      week: totalWeeks,
      startDate: formatDate(new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate())),
      title: 'Full practice exams and weak-area review',
      topics: [],
      kind: 'review',
      hours,
    });
  }
  return weeks;
}

// ─── Storage ──────────────────────────────────────────────────────────────────

function isClient(): boolean {
  return typeof window !== 'undefined';
}

function readAll(): Record<string, ExamPlan> {
  if (!isClient()) return {};
  try {
    const data = localStorage.getItem(PLANS_KEY);
    const parsed = data ? JSON.parse(data) : {};
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, ExamPlan>) : {};
  } catch {
    return {};
  }
}

export function getExamPlan(examId: string): ExamPlan | null {
  return readAll()[examId] ?? null;
}

export type SavePlanResult = { ok: true; plan: ExamPlan } | { ok: false; error: string };

/** Validates and stores the plan. The exam date must be in the future. */
export function saveExamPlan(
  examId: string,
  examDate: string,
  hoursPerWeek: number,
  now: Date = new Date()
): SavePlanResult {
  const days = daysUntil(examDate, now);
  if (days === null) return { ok: false, error: 'Choose a valid exam date.' };
  if (days < 1) return { ok: false, error: 'Choose a date after today.' };
  if (!Number.isFinite(hoursPerWeek) || hoursPerWeek < MIN_HOURS_PER_WEEK || hoursPerWeek > MAX_HOURS_PER_WEEK) {
    return { ok: false, error: `Hours per week must be between ${MIN_HOURS_PER_WEEK} and ${MAX_HOURS_PER_WEEK}.` };
  }
  if (!isClient()) return { ok: false, error: 'Plans can only be saved in the browser.' };

  const plan: ExamPlan = { examDate, hoursPerWeek: Math.round(hoursPerWeek) };
  try {
    localStorage.setItem(PLANS_KEY, JSON.stringify({ ...readAll(), [examId]: plan }));
  } catch {
    return { ok: false, error: 'Could not save your plan. Check that browser storage is enabled.' };
  }
  return { ok: true, plan };
}

export function clearExamPlan(examId: string): void {
  if (!isClient()) return;
  const all = readAll();
  delete all[examId];
  try {
    localStorage.setItem(PLANS_KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}
