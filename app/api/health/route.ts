/**
 * GET /api/health → liveness + readiness. 200 when the database answers, 503 otherwise.
 * Reports which optional AI integrations are configured (booleans only, never values).
 */
import { NextResponse } from 'next/server';
import { getDb, databaseUrl } from '@/lib/server/db';
import { aiConfigured, embeddingsConfigured } from '@/lib/server/ai';

export const dynamic = 'force-dynamic';

export async function GET() {
  const ai = { chat: aiConfigured(), embeddings: embeddingsConfigured() };
  if (!databaseUrl()) return NextResponse.json({ status: 'degraded', database: 'not_configured', ai }, { status: 503 });

  try {
    const rows = await getDb().query<{ questions: number }>(`SELECT count(*)::int AS questions FROM questions WHERE is_active`);
    return NextResponse.json({ status: 'ok', database: 'ok', questions: rows[0]?.questions ?? 0, ai });
  } catch {
    return NextResponse.json({ status: 'degraded', database: 'error', ai }, { status: 503 });
  }
}
