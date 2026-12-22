/**
 * POST /api/attempts
 *   body: { examId, clientId, timeTakenSeconds, answers: [{ questionId, selected: number[] }] }
 * Grades server-side, awards XP / badges and returns the review. Idempotent per clientId (retry-safe).
 *
 * GET /api/attempts?examId=&limit= → the caller's attempt history, newest first.
 */
import { authed, json, parseBody } from '@/lib/server/http';
import { getDb } from '@/lib/server/db';
import { recordAttempt } from '@/lib/server/attempts';
import { enforceRateLimit, LIMITS } from '@/lib/server/rate-limit';
import { attemptSchema } from '@/lib/server/validation';

export const dynamic = 'force-dynamic';

export const POST = authed(async (req, { userId }) => {
  const input = await parseBody(req, attemptSchema);
  const db = getDb();
  await enforceRateLimit(db, `write:${userId}`, LIMITS.write);
  const result = await recordAttempt(db, userId, input);
  return json(result, { status: result.duplicate ? 200 : 201 });
});

export const GET = authed(async (req, { userId }) => {
  const examId = req.nextUrl.searchParams.get('examId');
  const limit = Math.min(Math.max(Number(req.nextUrl.searchParams.get('limit')) || 20, 1), 100);
  const rows = await getDb().query(
    `SELECT id, exam_id AS "examId", score, correct_count AS "correctCount", total_questions AS "totalQuestions",
            time_taken_seconds AS "timeTakenSeconds", passed, xp_awarded AS "xpAwarded", completed_at::text AS "completedAt"
       FROM quiz_attempts WHERE user_id = $1 AND ($2::text IS NULL OR exam_id = $2)
      ORDER BY completed_at DESC LIMIT $3`,
    [userId, examId, limit]
  );
  return json({ attempts: rows }, { headers: { 'Cache-Control': 'private, no-store' } });
});
