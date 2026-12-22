/**
 * lib/server/attempts.ts
 *
 * Records a finished quiz. The client sends only what the user selected; correctness, score, XP and
 * badges are decided here from the questions table, so a tampered client cannot forge results.
 * Idempotent per (user, clientId): a retried request returns the stored attempt instead of double-counting.
 */
import type { Db } from './db';
import { pgErrorCode } from './db';
import { HttpError } from './http';
import { xpForAttempt, qualifyingBadges, levelFromXp, computeStreak, utcDay } from './gamification';
import { loadProgress } from './progress';
import type { AttemptInput } from './validation';

export const PASS_PERCENT = 70;

interface QuestionRow {
  id: string;
  correct_answers: number[];
  explanation: string;
  topic: string;
}

export interface ReviewItem {
  questionId: string;
  isCorrect: boolean;
  selected: number[];
  correctAnswers: number[];
  explanation: string;
  topic: string;
}

export interface AttemptResult {
  id: string;
  examId: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  timeTakenSeconds: number;
  passed: boolean;
  xpAwarded: number;
  totalXp: number;
  level: number;
  streak: number;
  newBadges: string[];
  review: ReviewItem[];
  /** True when this clientId was already recorded (a retry). */
  duplicate: boolean;
}

const sameSet = (a: number[], b: number[]): boolean => {
  const sa = new Set(a);
  return sa.size === new Set(b).size && b.every((x) => sa.has(x));
};

async function loadStoredAttempt(db: Db, userId: string, clientId: string): Promise<AttemptResult | null> {
  const rows = await db.query<{
    id: string;
    examId: string;
    score: number;
    correctCount: number;
    totalQuestions: number;
    timeTakenSeconds: number;
    passed: boolean;
    xpAwarded: number;
  }>(
    `SELECT id, exam_id AS "examId", score, correct_count AS "correctCount", total_questions AS "totalQuestions",
            time_taken_seconds AS "timeTakenSeconds", passed, xp_awarded AS "xpAwarded"
       FROM quiz_attempts WHERE user_id = $1 AND client_id = $2`,
    [userId, clientId]
  );
  const a = rows[0];
  if (!a) return null;

  const [review, progress] = await Promise.all([
    db.query<ReviewItem>(
      `SELECT aa.question_id AS "questionId", aa.is_correct AS "isCorrect", aa.selected::int[] AS selected,
              coalesce(q.correct_answers::int[], '{}') AS "correctAnswers", coalesce(q.explanation, '') AS explanation, aa.topic
         FROM attempt_answers aa LEFT JOIN questions q ON q.id = aa.question_id
        WHERE aa.attempt_id = $1 ORDER BY aa.question_id`,
      [a.id]
    ),
    loadProgress(db, userId, utcDay(new Date())),
  ]);
  return { ...a, totalXp: progress.totalXp, level: progress.level, streak: progress.streak, newBadges: [], review, duplicate: true };
}

export async function recordAttempt(db: Db, userId: string, input: AttemptInput, now: Date = new Date()): Promise<AttemptResult> {
  const stored = await loadStoredAttempt(db, userId, input.clientId);
  if (stored) return stored;

  const ids = input.answers.map((a) => a.questionId);
  if (new Set(ids).size !== ids.length) throw new HttpError(400, 'Duplicate questionId in answers');

  const rows = await db.query<QuestionRow>(
    `SELECT id, correct_answers::int[] AS correct_answers, explanation, topic
       FROM questions WHERE exam_id = $1 AND is_active AND id = ANY($2::text[])`,
    [input.examId, ids]
  );
  if (rows.length !== ids.length) throw new HttpError(400, 'Unknown question for this exam');
  const byId = new Map(rows.map((r) => [r.id, r]));

  const review: ReviewItem[] = input.answers.map((a) => {
    const q = byId.get(a.questionId)!;
    return {
      questionId: q.id,
      isCorrect: sameSet(a.selected, q.correct_answers),
      selected: [...new Set(a.selected)].sort((x, y) => x - y),
      correctAnswers: q.correct_answers,
      explanation: q.explanation,
      topic: q.topic,
    };
  });

  const total = review.length;
  const correct = review.filter((r) => r.isCorrect).length;
  const score = Math.round((correct / total) * 100);
  const xpAwarded = xpForAttempt(score);

  // Project the post-insert state so badges can be decided in the same transaction as the insert.
  const today = utcDay(now);
  const before = await loadProgress(db, userId, today);
  const totalXp = before.totalXp + xpAwarded;
  const level = levelFromXp(totalXp).level;
  const streak = computeStreak([...before.activeDays, today], today);
  const owned = new Set(before.badges.map((b) => b.id));
  const newBadges = qualifyingBadges({ examId: input.examId, score, totalAttempts: before.attempts + 1, streak, level }).filter(
    (id) => !owned.has(id)
  );

  const attemptId = crypto.randomUUID();
  const answerJson = JSON.stringify(
    review.map((r) => ({ q: r.questionId, s: r.selected, c: r.isCorrect, t: r.topic }))
  );

  try {
    await db.batch([
      {
        text: `INSERT INTO quiz_attempts (id, user_id, exam_id, client_id, score, correct_count, total_questions,
                                         time_taken_seconds, passed, xp_awarded, completed_at)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        params: [attemptId, userId, input.examId, input.clientId, score, correct, total, input.timeTakenSeconds, score >= PASS_PERCENT, xpAwarded, now.toISOString()],
      },
      {
        text: `INSERT INTO attempt_answers (attempt_id, question_id, selected, is_correct, topic)
               SELECT $1::uuid, a->>'q', ARRAY(SELECT jsonb_array_elements_text(a->'s')::smallint), (a->>'c')::boolean, a->>'t'
                 FROM jsonb_array_elements($2::jsonb) AS a`,
        params: [attemptId, answerJson],
      },
      {
        text: `INSERT INTO user_badges (user_id, badge_id, unlocked_at)
               SELECT $1::uuid, b, $3::timestamptz FROM unnest($2::text[]) AS b ON CONFLICT DO NOTHING`,
        params: [userId, newBadges, now.toISOString()],
      },
    ]);
  } catch (err) {
    // A concurrent request with the same clientId won the race: return its result.
    if (pgErrorCode(err) === '23505') {
      const winner = await loadStoredAttempt(db, userId, input.clientId);
      if (winner) return winner;
    }
    throw err;
  }

  return {
    id: attemptId,
    examId: input.examId,
    score,
    correctCount: correct,
    totalQuestions: total,
    timeTakenSeconds: input.timeTakenSeconds,
    passed: score >= PASS_PERCENT,
    xpAwarded,
    totalXp,
    level,
    streak,
    newBadges,
    review,
    duplicate: false,
  };
}
