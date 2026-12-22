/**
 * lib/server/rate-limit.ts
 *
 * Fixed-window rate limiter backed by the rate_limits table, so the count is shared by every serverless
 * instance (an in-memory Map would reset per cold start and per instance).
 */
import type { Db } from './db';
import { HttpError } from './http';

export interface Limit {
  /** Max requests per window. */
  max: number;
  windowSeconds: number;
}

export const LIMITS = {
  chat: { max: 20, windowSeconds: 60 },
  write: { max: 60, windowSeconds: 60 },
} satisfies Record<string, Limit>;

/** Throws a 429 HttpError once `key` exceeds the limit in the current window. */
export async function enforceRateLimit(db: Db, key: string, limit: Limit, now: Date = new Date()): Promise<void> {
  const windowMs = limit.windowSeconds * 1000;
  const windowStart = new Date(Math.floor(now.getTime() / windowMs) * windowMs);

  const rows = await db.query<{ count: number }>(
    `INSERT INTO rate_limits (key, window_start, count) VALUES ($1, $2, 1)
     ON CONFLICT (key, window_start) DO UPDATE SET count = rate_limits.count + 1
     RETURNING count`,
    [key, windowStart.toISOString()]
  );

  if ((rows[0]?.count ?? 1) > limit.max) {
    const retryAfter = Math.max(1, Math.ceil((windowStart.getTime() + windowMs - now.getTime()) / 1000));
    throw new HttpError(429, 'Too many requests, slow down', { 'Retry-After': String(retryAfter) });
  }
}

/** Deletes expired windows. Called by the maintenance cron. */
export async function purgeRateLimits(db: Db): Promise<number> {
  const rows = await db.query<{ n: number }>(
    `WITH d AS (DELETE FROM rate_limits WHERE window_start < now() - interval '1 day' RETURNING 1) SELECT count(*)::int AS n FROM d`
  );
  return rows[0]?.n ?? 0;
}
