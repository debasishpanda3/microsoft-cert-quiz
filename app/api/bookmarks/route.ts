/**
 * GET    /api/bookmarks                      → the caller's bookmarked questions
 * POST   /api/bookmarks  { questionId, examId } → add (idempotent)
 * DELETE /api/bookmarks?questionId=          → remove (idempotent)
 */
import { authed, json, parseBody, HttpError } from '@/lib/server/http';
import { getDb } from '@/lib/server/db';
import { bookmarkSchema } from '@/lib/server/validation';

export const dynamic = 'force-dynamic';

export const GET = authed(async (_req, { userId }) => {
  const rows = await getDb().query(
    `SELECT b.question_id AS "questionId", b.exam_id AS "examId", b.created_at::text AS "createdAt",
            q.body AS question, q.topic
       FROM bookmarks b LEFT JOIN questions q ON q.id = b.question_id
      WHERE b.user_id = $1 ORDER BY b.created_at DESC`,
    [userId]
  );
  return json({ bookmarks: rows }, { headers: { 'Cache-Control': 'private, no-store' } });
});

export const POST = authed(async (req, { userId }) => {
  const { questionId, examId } = await parseBody(req, bookmarkSchema);
  const db = getDb();
  const exists = await db.query(`SELECT 1 FROM questions WHERE id = $1 AND exam_id = $2 AND is_active`, [questionId, examId]);
  if (exists.length === 0) throw new HttpError(404, 'Question not found');
  await db.query(
    `INSERT INTO bookmarks (user_id, question_id, exam_id) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
    [userId, questionId, examId]
  );
  return json({ ok: true }, { status: 201 });
});

export const DELETE = authed(async (req, { userId }) => {
  const questionId = req.nextUrl.searchParams.get('questionId');
  if (!questionId) throw new HttpError(400, 'questionId is required');
  await getDb().query(`DELETE FROM bookmarks WHERE user_id = $1 AND question_id = $2`, [userId, questionId]);
  return json({ ok: true });
});
