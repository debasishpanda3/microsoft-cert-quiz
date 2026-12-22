/**
 * GET /api/analytics?examId= → anonymous, aggregate-only analytics (no user ids, no per-user rows).
 *   hardestQuestions   lowest correct-rate questions with >= 5 answers
 *   examStats          attempts, average score and pass rate per exam
 */
import { open, json } from '@/lib/server/http';
import { getDb } from '@/lib/server/db';

export const dynamic = 'force-dynamic';

export const GET = open(async (req) => {
  const examId = req.nextUrl.searchParams.get('examId');
  const db = getDb();
  const [hardestQuestions, examStats] = await Promise.all([
    db.query(
      `SELECT q.id, q.exam_id AS "examId", q.topic, q.body AS question, s.attempts, round(s.correct_rate)::int AS "correctRate"
         FROM question_stats s JOIN questions q ON q.id = s.question_id
        WHERE s.attempts >= 5 AND q.is_active AND ($1::text IS NULL OR q.exam_id = $1)
        ORDER BY s.correct_rate ASC, s.attempts DESC LIMIT 20`,
      [examId]
    ),
    db.query(
      `SELECT exam_id AS "examId", count(*)::int AS attempts, round(avg(score))::int AS "averageScore",
              round(100.0 * count(*) FILTER (WHERE passed) / count(*))::int AS "passRate"
         FROM quiz_attempts WHERE ($1::text IS NULL OR exam_id = $1)
        GROUP BY exam_id ORDER BY attempts DESC`,
      [examId]
    ),
  ]);
  return json({ hardestQuestions, examStats }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } });
});
