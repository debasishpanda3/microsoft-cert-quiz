/**
 * POST /api/exam-requests { exam, note? } → "request an exam". One request per exam name per user (409 on repeat).
 * GET  /api/exam-requests                  → public demand ranking: most-requested exams, no user data.
 */
import { authed, open, json, parseBody, HttpError } from '@/lib/server/http';
import { getDb, pgErrorCode } from '@/lib/server/db';
import { enforceRateLimit, LIMITS } from '@/lib/server/rate-limit';
import { examRequestSchema, normalizeName } from '@/lib/server/validation';

export const dynamic = 'force-dynamic';

export const POST = authed(async (req, { userId }) => {
  const { exam, note } = await parseBody(req, examRequestSchema);
  const db = getDb();
  await enforceRateLimit(db, `write:${userId}`, LIMITS.write);
  try {
    const rows = await db.query<{ id: string; createdAt: string }>(
      `INSERT INTO exam_requests (user_id, exam_name, note, normalized_name) VALUES ($1, $2, $3, $4)
       RETURNING id, created_at::text AS "createdAt"`,
      [userId, exam, note, normalizeName(exam)]
    );
    return json({ id: rows[0].id, exam, note, requestedAt: rows[0].createdAt }, { status: 201 });
  } catch (err) {
    if (pgErrorCode(err) === '23505') throw new HttpError(409, 'You have already requested this exam.');
    throw err;
  }
});

export const GET = open(async () => {
  const rows = await getDb().query(
    `SELECT min(exam_name) AS exam, count(*)::int AS requests, max(created_at)::text AS "lastRequestedAt"
       FROM exam_requests WHERE status = 'open'
      GROUP BY normalized_name ORDER BY requests DESC, max(created_at) DESC LIMIT 50`
  );
  return json({ demand: rows }, { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } });
});
