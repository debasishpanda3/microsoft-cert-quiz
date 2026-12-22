/**
 * lib/server/gamification.ts
 *
 * Pure XP / level / streak / badge rules. These mirror the client rules in lib/user-tracker.ts, but are
 * computed from the append-only quiz_attempts table instead of mutated counters.
 */

/** +50 for finishing, +1 per score point, +50 for a pass (>= 70%). */
export function xpForAttempt(score: number): number {
  return 50 + score + (score >= 70 ? 50 : 0);
}

/** Level N needs N * 200 XP to reach level N + 1. */
export function levelFromXp(xp: number): { level: number; currentXp: number; nextLevelXp: number; progress: number } {
  let level = 1;
  let remaining = Math.max(0, xp);
  let threshold = 200;
  while (remaining >= threshold) {
    remaining -= threshold;
    level += 1;
    threshold = level * 200;
  }
  return { level, currentXp: remaining, nextLevelXp: threshold, progress: Math.round((remaining / threshold) * 100) };
}

const DAY_MS = 86_400_000;
const dayNumber = (isoDay: string): number => Math.floor(Date.parse(`${isoDay}T00:00:00Z`) / DAY_MS);

/** UTC calendar day, YYYY-MM-DD. */
export function utcDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Consecutive active days ending today. A streak that ended yesterday is still alive (the user has
 * until the end of today to extend it), so it is counted rather than reset to 0.
 */
export function computeStreak(activeDays: Iterable<string>, today: string): number {
  const days = new Set([...activeDays].map(dayNumber));
  const t = dayNumber(today);
  let cursor = days.has(t) ? t : t - 1;
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}

export interface BadgeContext {
  examId: string;
  score: number;
  /** Including the attempt being recorded. */
  totalAttempts: number;
  streak: number;
  level: number;
}

/** Badge ids the context qualifies for (the caller drops the ones the user already owns). */
export function qualifyingBadges(c: BadgeContext): string[] {
  const ids: string[] = [];
  if (c.totalAttempts >= 1) ids.push('first_quiz');
  if (c.score === 100) ids.push('perfect_score');
  if (c.streak >= 3) ids.push('streak_3');
  if (c.streak >= 7) ids.push('streak_7');
  if (c.examId.startsWith('anthropic')) ids.push('anthropic_scholar');
  if (c.examId.startsWith('ai-') || c.examId.startsWith('dp-')) ids.push('azure_ai_pioneer');
  if (c.level >= 5) ids.push('level_5');
  return ids;
}

/** Readiness: 60% best score + 40% latest score; 0 when never attempted. Matches lib/user-tracker.ts. */
export function readiness(attempts: number, best: number, latest: number): { percentage: number; status: 'Ready' | 'In Progress' | 'Not Started' } {
  if (attempts === 0) return { percentage: 0, status: 'Not Started' };
  const percentage = Math.min(100, Math.max(0, Math.round(best * 0.6 + latest * 0.4)));
  return { percentage, status: percentage >= 80 ? 'Ready' : 'In Progress' };
}
