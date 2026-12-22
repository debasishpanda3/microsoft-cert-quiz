/**
 * GET    /api/plans                                       → the caller's study plans
 * PUT    /api/plans  { examId, examDate, hoursPerWeek }   → create or replace the plan for an exam
 * DELETE /api/plans?examId=                               → remove it
 */
import { authed, json, parseBody, HttpError } from '@/lib/server/http';
import { getDb } from '@/lib/server/db';
import { planSchema } from '@/lib/server/validation';

export const dynamic = 'force-dynamic';

export const GET = authed(async (_req, { userId }) => {
  const rows = await getDb().query(
    `SELECT exam_id AS "examId", exam_date::text AS "examDate", hours_per_week AS "hoursPerWeek"
       FROM study_plans WHERE user_id = $1 ORDER BY exam_date`,
    [userId]
  );
  return json({ plans: rows }, { headers: { 'Cache-Control': 'private, no-store' } });
});

export const PUT = authed(async (req, { userId }) => {
  const plan = await parseBody(req, planSchema);
  if (Number.isNaN(Date.parse(`${plan.examDate}T00:00:00Z`))) throw new HttpError(400, 'examDate is not a valid date');
  const db = getDb();
  const exam = await db.query(`SELECT 1 FROM exams WHERE id = $1`, [plan.examId]);
  if (exam.length === 0) throw new HttpError(404, 'Exam not found');
  await db.query(
    `INSERT INTO study_plans (user_id, exam_id, exam_date, hours_per_week) VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, exam_id) DO UPDATE SET exam_date = EXCLUDED.exam_date,
       hours_per_week = EXCLUDED.hours_per_week, updated_at = now()`,
    [userId, plan.examId, plan.examDate, plan.hoursPerWeek]
  );
  return json({ ok: true });
});

export const DELETE = authed(async (req, { userId }) => {
  const examId = req.nextUrl.searchParams.get('examId');
  if (!examId) throw new HttpError(400, 'examId is required');
  await getDb().query(`DELETE FROM study_plans WHERE user_id = $1 AND exam_id = $2`, [userId, examId]);
  return json({ ok: true });
});
