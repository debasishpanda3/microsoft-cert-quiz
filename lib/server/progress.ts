/**
 * lib/server/progress.ts
 *
 * Read side of the learning data: XP / level / streak / badges and the profile payload for GET /api/me.
 * Everything is derived from append-only tables, so there is no counter to corrupt.
 */
import type { Db } from './db';
import { levelFromXp, computeStreak, readiness } from './gamification';

export interface BadgeView {
  id: string;
  title: string;
  description: string;
  category: string;
  unlockedAt: string;
}

export interface Progress {
  totalXp: number;
  attempts: number;
  level: number;
  currentXp: number;
  nextLevelXp: number;
  levelProgress: number;
  streak: number;
  badges: BadgeView[];
  /** Distinct UTC days with at least one attempt in the 400 days up to `today` (YYYY-MM-DD). Caps a streak at 400. */
  activeDays: string[];
}

export async function loadProgress(db: Db, userId: string, today: string): Promise<Progress> {
  const [totals, days, badges] = await Promise.all([
    db.query<{ xp: number; attempts: number }>(
      `SELECT coalesce(sum(xp_awarded), 0)::int AS xp, count(*)::int AS attempts FROM quiz_attempts WHERE user_id = $1`,
      [userId]
    ),
    db.query<{ day: string }>(
      `SELECT DISTINCT to_char(completed_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day
         FROM quiz_attempts WHERE user_id = $1 AND completed_at > $2::date - interval '400 days'`,
      [userId, today]
    ),
    db.query<BadgeView>(
      `SELECT b.id, b.title, b.description, b.category, ub.unlocked_at::text AS "unlockedAt"
         FROM user_badges ub JOIN badges b ON b.id = ub.badge_id
        WHERE ub.user_id = $1 ORDER BY ub.unlocked_at`,
      [userId]
    ),
  ]);

  const totalXp = totals[0]?.xp ?? 0;
  const lvl = levelFromXp(totalXp);
  const activeDays = days.map((d) => d.day);
  return {
    totalXp,
    attempts: totals[0]?.attempts ?? 0,
    level: lvl.level,
    currentXp: lvl.currentXp,
    nextLevelXp: lvl.nextLevelXp,
    levelProgress: lvl.progress,
    streak: computeStreak(activeDays, today),
    badges,
    activeDays,
  };
}

export async function loadProfile(db: Db, userId: string, today: string) {
  const [progress, stats, weak, recent, bookmarks, plans] = await Promise.all([
    loadProgress(db, userId, today),
    db.query<{ examId: string; attempts: number; bestScore: number; latestScore: number; lastAttemptAt: string }>(
      `SELECT exam_id AS "examId", attempts, best_score AS "bestScore", latest_score AS "latestScore",
              last_attempt_at::text AS "lastAttemptAt"
         FROM user_exam_stats WHERE user_id = $1 ORDER BY last_attempt_at DESC`,
      [userId]
    ),
    db.query<{ examId: string; topic: string; seen: number; missed: number }>(
      `SELECT exam_id AS "examId", topic, seen, missed FROM user_topic_stats
        WHERE user_id = $1 AND missed > 0 ORDER BY missed DESC, seen DESC LIMIT 10`,
      [userId]
    ),
    db.query(
      `SELECT id, exam_id AS "examId", score, correct_count AS "correctCount", total_questions AS "totalQuestions",
              time_taken_seconds AS "timeTakenSeconds", passed, completed_at::text AS "completedAt"
         FROM quiz_attempts WHERE user_id = $1 ORDER BY completed_at DESC LIMIT 10`,
      [userId]
    ),
    db.query(
      `SELECT question_id AS "questionId", exam_id AS "examId", created_at::text AS "createdAt"
         FROM bookmarks WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    ),
    db.query(
      `SELECT exam_id AS "examId", exam_date::text AS "examDate", hours_per_week AS "hoursPerWeek"
         FROM study_plans WHERE user_id = $1 ORDER BY exam_date`,
      [userId]
    ),
  ]);

  const { activeDays, ...rest } = progress;
  void activeDays;
  return {
    userId,
    ...rest,
    exams: stats.map((s) => ({ ...s, readiness: readiness(s.attempts, s.bestScore, s.latestScore) })),
    weakTopics: weak.map((w) => ({ ...w, accuracy: Math.round(((w.seen - w.missed) / w.seen) * 100) })),
    recentAttempts: recent,
    bookmarks,
    plans,
  };
}
