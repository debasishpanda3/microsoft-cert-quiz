/**
 * GET /api/me → the caller's profile: XP / level / streak / badges, per-exam readiness, weak topics,
 * recent attempts, bookmarks and study plans. Creates the anonymous user (and cookie) on first call.
 */
import { authed, json } from '@/lib/server/http';
import { getDb } from '@/lib/server/db';
import { loadProfile } from '@/lib/server/progress';
import { utcDay } from '@/lib/server/gamification';

export const dynamic = 'force-dynamic';

export const GET = authed(async (_req, { userId }) => {
  const profile = await loadProfile(getDb(), userId, utcDay(new Date()));
  return json(profile, { headers: { 'Cache-Control': 'private, no-store' } });
});
