/**
 * GET /api/cron/maintenance — invoked daily by Vercel Cron (see vercel.json).
 * Vercel sends `Authorization: Bearer $CRON_SECRET`; anything else is rejected. Does two things:
 *   1. purges expired rate-limit windows
 *   2. embeds questions that have no (or a stale) embedding, up to BATCH per run (needs OPENAI_API_KEY)
 */
import { NextResponse, type NextRequest } from 'next/server';
import { getDb } from '@/lib/server/db';
import { purgeRateLimits } from '@/lib/server/rate-limit';
import { embed, embeddingText, embeddingsConfigured, toVectorLiteral, EMBEDDING_MODEL } from '@/lib/server/ai';
import { errorResponse } from '@/lib/server/http';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const BATCH = 96;

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const db = getDb();
    const purged = await purgeRateLimits(db);

    let embedded = 0;
    let pending = 0;
    if (embeddingsConfigured()) {
      const rows = await db.query<{ id: string; topic: string; body: string; explanation: string; hash: string }>(
        `SELECT q.id, q.topic, q.body, q.explanation, q.content_hash AS hash
           FROM questions q LEFT JOIN question_embeddings qe ON qe.question_id = q.id
          WHERE q.is_active AND (qe.question_id IS NULL OR qe.content_hash <> q.content_hash)
          ORDER BY q.id LIMIT $1`,
        [BATCH]
      );
      if (rows.length > 0) {
        const vectors = await embed(rows.map(embeddingText), AbortSignal.timeout(45000));
        await db.batch(
          rows.map((r, i) => ({
            text: `INSERT INTO question_embeddings (question_id, model, content_hash, embedding) VALUES ($1, $2, $3, $4::vector)
                   ON CONFLICT (question_id) DO UPDATE SET model = EXCLUDED.model, content_hash = EXCLUDED.content_hash,
                     embedding = EXCLUDED.embedding, created_at = now()`,
            params: [r.id, EMBEDDING_MODEL, r.hash, toVectorLiteral(vectors[i])],
          }))
        );
        embedded = rows.length;
      }
      const left = await db.query<{ n: number }>(
        `SELECT count(*)::int AS n FROM questions q LEFT JOIN question_embeddings qe ON qe.question_id = q.id
          WHERE q.is_active AND (qe.question_id IS NULL OR qe.content_hash <> q.content_hash)`
      );
      pending = left[0]?.n ?? 0;
    }
    return NextResponse.json({ purgedRateLimits: purged, embedded, pendingEmbeddings: pending });
  } catch (err) {
    return errorResponse(err);
  }
}
