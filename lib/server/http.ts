/**
 * lib/server/http.ts
 *
 * Shared plumbing for route handlers: JSON responses, error mapping, and anonymous device identity.
 *
 * Identity: until a real auth provider is wired in, each browser gets an httpOnly cookie holding a random
 * UUID (an unguessable bearer id) and a matching users row. users.external_id exists so accounts can be
 * linked later without a data migration.
 */
import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { getDb, DbNotConfiguredError } from './db';
import { firstIssue } from './validation';

export const USER_COOKIE = 'cq_uid';
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly headers?: Record<string, string>
  ) {
    super(message);
  }
}

export function json(data: unknown, init?: ResponseInit): NextResponse {
  return NextResponse.json(data, init);
}

export function errorResponse(err: unknown): NextResponse {
  if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status, headers: err.headers });
  if (err instanceof z.ZodError) return NextResponse.json({ error: firstIssue(err) }, { status: 400 });
  if (err instanceof DbNotConfiguredError) return NextResponse.json({ error: 'Database is not configured' }, { status: 503 });
  console.error(err);
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
}

/** Parses a JSON body with a zod schema; malformed JSON is a 400, not a 500. */
export async function parseBody<S extends z.ZodType>(req: Request, schema: S): Promise<z.infer<S>> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    throw new HttpError(400, 'Request body must be valid JSON');
  }
  return schema.parse(raw);
}

export interface Caller {
  userId: string;
  /** True when this request created the identity, so the response must set the cookie. */
  isNew: boolean;
}

/** Resolves (and if needed creates) the calling user's row. */
export async function resolveCaller(req: NextRequest): Promise<Caller> {
  const existing = req.cookies.get(USER_COOKIE)?.value;
  const isNew = !existing || !UUID_RE.test(existing);
  const userId = isNew ? crypto.randomUUID() : existing.toLowerCase();

  await getDb().query(
    `INSERT INTO users (id) VALUES ($1)
     ON CONFLICT (id) DO UPDATE SET last_seen_at = now()`,
    [userId]
  );
  return { userId, isNew };
}

export function withIdentity(res: NextResponse, caller: Caller): NextResponse {
  if (caller.isNew) {
    res.cookies.set(USER_COOKIE, caller.userId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 365 * 2,
    });
  }
  return res;
}

/** Wraps a handler that needs the caller: resolves identity, sets the cookie, maps errors. */
export function authed<Ctx = unknown>(
  handler: (req: NextRequest, caller: Caller, ctx: Ctx) => Promise<NextResponse>
): (req: NextRequest, ctx: Ctx) => Promise<NextResponse> {
  return async (req, ctx) => {
    try {
      const caller = await resolveCaller(req);
      return withIdentity(await handler(req, caller, ctx), caller);
    } catch (err) {
      return errorResponse(err);
    }
  };
}

/** Wraps a handler that needs no identity (public / aggregate endpoints). */
export function open<Ctx = unknown>(
  handler: (req: NextRequest, ctx: Ctx) => Promise<NextResponse>
): (req: NextRequest, ctx: Ctx) => Promise<NextResponse> {
  return async (req, ctx) => {
    try {
      return await handler(req, ctx);
    } catch (err) {
      return errorResponse(err);
    }
  };
}

export function clientIp(req: Request): string {
  return req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
}
