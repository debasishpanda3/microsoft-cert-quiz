// @vitest-environment node
// Calls the real route handlers with Web Request objects against an in-process Postgres.
import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import type { PGlite } from '@electric-sql/pglite';
import { setDb } from '../db';
import { createTestDb, seedBasics } from './pg';
import { USER_COOKIE } from '../http';
import { GET as health } from '@/app/api/health/route';
import { GET as me } from '@/app/api/me/route';
import { POST as postAttempt, GET as getAttempts } from '@/app/api/attempts/route';
import { POST as addBookmark, GET as getBookmarks, DELETE as delBookmark } from '@/app/api/bookmarks/route';
import { PUT as putPlan, GET as getPlans } from '@/app/api/plans/route';
import { POST as postRequest, GET as getDemand } from '@/app/api/exam-requests/route';
import { POST as chat } from '@/app/api/ai/chat/route';
import { GET as analytics } from '@/app/api/analytics/route';
import { GET as cron } from '@/app/api/cron/maintenance/route';

let pg: PGlite;

beforeAll(async () => {
  const t = await createTestDb();
  pg = t.pg;
  setDb(t.db);
  await seedBasics(t.db);
}, 60_000);

afterAll(async () => {
  setDb(null);
  await pg.close();
});

afterEach(() => {
  delete process.env.ANTHROPIC_API_KEY;
  delete process.env.OPENAI_API_KEY;
  delete process.env.CRON_SECRET;
});

const req = (path: string, init: { method?: string; body?: unknown; cookie?: string; headers?: Record<string, string> } = {}) =>
  new NextRequest(`http://localhost${path}`, {
    method: init.method ?? 'GET',
    headers: { ...(init.body !== undefined ? { 'content-type': 'application/json' } : {}), ...(init.cookie ? { cookie: `${USER_COOKIE}=${init.cookie}` } : {}), ...init.headers },
    body: init.body !== undefined ? (typeof init.body === 'string' ? init.body : JSON.stringify(init.body)) : undefined,
  });

const cookieOf = (res: Response): string => /cq_uid=([^;]+)/.exec(res.headers.get('set-cookie') ?? '')?.[1] ?? '';
const ctx = {} as never;

describe('identity cookie', () => {
  it('creates an httpOnly user cookie on first call and reuses it afterwards', async () => {
    const first = await me(req('/api/me'), ctx);
    expect(first.status).toBe(200);
    const setCookie = first.headers.get('set-cookie') ?? '';
    expect(setCookie).toMatch(/HttpOnly/i);
    expect(setCookie).toMatch(/SameSite=lax/i);
    const id = cookieOf(first);
    expect(id).toMatch(/^[0-9a-f-]{36}$/);

    const second = await me(req('/api/me', { cookie: id }), ctx);
    expect(second.headers.get('set-cookie')).toBeNull();
    expect((await second.json()).userId).toBe(id);
    expect(first.headers.get('cache-control')).toMatch(/no-store/);
  });

  it('replaces a malformed cookie instead of trusting it', async () => {
    const res = await me(req('/api/me', { cookie: "x'; DROP TABLE users;--" }), ctx);
    expect(res.status).toBe(200);
    expect(cookieOf(res)).toMatch(/^[0-9a-f-]{36}$/);
  });
});

describe('attempts + bookmarks + plans', () => {
  let uid = '';
  const body = { examId: 'ai-900', clientId: 'route-test-0001', timeTakenSeconds: 30, answers: [{ questionId: 'q1', selected: [1] }, { questionId: 'q2', selected: [0] }] };

  it('POST /api/attempts grades server-side (201) and is idempotent (200)', async () => {
    const res = await postAttempt(req('/api/attempts', { method: 'POST', body }), ctx);
    expect(res.status).toBe(201);
    uid = cookieOf(res);
    expect(await res.json()).toMatchObject({ score: 50, correctCount: 1, duplicate: false, newBadges: expect.arrayContaining(['first_quiz']) });

    const again = await postAttempt(req('/api/attempts', { method: 'POST', body, cookie: uid }), ctx);
    expect(again.status).toBe(200);
    expect((await again.json()).duplicate).toBe(true);

    const list = await (await getAttempts(req('/api/attempts?examId=ai-900', { cookie: uid }), ctx)).json();
    expect(list.attempts).toHaveLength(1);
  });

  it('maps bad input to 400 and malformed JSON to 400, never 500', async () => {
    const bad = await postAttempt(req('/api/attempts', { method: 'POST', body: { ...body, answers: [] }, cookie: uid }), ctx);
    expect(bad.status).toBe(400);
    expect((await bad.json()).error).toMatch(/answers/);
    const broken = await postAttempt(req('/api/attempts', { method: 'POST', body: '{nope', cookie: uid }), ctx);
    expect(broken.status).toBe(400);
    const unknown = await postAttempt(req('/api/attempts', { method: 'POST', body: { ...body, clientId: 'route-test-0002', answers: [{ questionId: 'zzz', selected: [0] }] }, cookie: uid }), ctx);
    expect(unknown.status).toBe(400);
  });

  it('bookmarks: add is idempotent, unknown question is 404, delete works', async () => {
    const add = () => addBookmark(req('/api/bookmarks', { method: 'POST', body: { questionId: 'q3', examId: 'ai-900' }, cookie: uid }), ctx);
    expect((await add()).status).toBe(201);
    expect((await add()).status).toBe(201);
    expect((await addBookmark(req('/api/bookmarks', { method: 'POST', body: { questionId: 'nope', examId: 'ai-900' }, cookie: uid }), ctx)).status).toBe(404);
    expect((await (await getBookmarks(req('/api/bookmarks', { cookie: uid }), ctx)).json()).bookmarks).toHaveLength(1);
    await delBookmark(req('/api/bookmarks?questionId=q3', { method: 'DELETE', cookie: uid }), ctx);
    expect((await (await getBookmarks(req('/api/bookmarks', { cookie: uid }), ctx)).json()).bookmarks).toHaveLength(0);
  });

  it('plans: upsert replaces, unknown exam is 404, invalid date is 400', async () => {
    const put = (b: unknown) => putPlan(req('/api/plans', { method: 'PUT', body: b, cookie: uid }), ctx);
    expect((await put({ examId: 'ai-900', examDate: '2026-09-01', hoursPerWeek: 5 })).status).toBe(200);
    expect((await put({ examId: 'ai-900', examDate: '2026-10-01', hoursPerWeek: 8 })).status).toBe(200);
    expect((await put({ examId: 'nope', examDate: '2026-10-01', hoursPerWeek: 8 })).status).toBe(404);
    expect((await put({ examId: 'ai-900', examDate: '2026-13-45', hoursPerWeek: 8 })).status).toBe(400);
    const plans = (await (await getPlans(req('/api/plans', { cookie: uid }), ctx)).json()).plans;
    expect(plans).toEqual([{ examId: 'ai-900', examDate: '2026-10-01', hoursPerWeek: 8 }]);
  });

  it('GET /api/me reflects the recorded data', async () => {
    const profile = await (await me(req('/api/me', { cookie: uid }), ctx)).json();
    expect(profile).toMatchObject({ attempts: 1, level: 1 });
    expect(profile.weakTopics[0]).toMatchObject({ topic: 'Generative AI', accuracy: 0 });
  });
});

describe('exam requests', () => {
  it('stores a request, rejects a repeat with 409, and exposes anonymous demand', async () => {
    const post = (cookie?: string, exam = 'AWS SAA-C03') => postRequest(req('/api/exam-requests', { method: 'POST', body: { exam, note: 'please' }, cookie }), ctx);
    const first = await post();
    expect(first.status).toBe(201);
    const uid = cookieOf(first);
    expect((await post(uid, '  aws   saa-c03 ')).status).toBe(409);
    expect((await post(undefined, 'aws saa-c03')).status).toBe(201); // a different user adds demand
    expect((await postRequest(req('/api/exam-requests', { method: 'POST', body: { exam: 'a' } }), ctx)).status).toBe(400);

    const demand = await (await getDemand(req('/api/exam-requests'), ctx)).json();
    expect(demand.demand[0]).toMatchObject({ requests: 2 });
    expect(JSON.stringify(demand)).not.toMatch(/user/i);
  });
});

describe('ai chat', () => {
  it('works without any AI key: returns the best bank match with sources and stores the conversation', async () => {
    const res = await chat(req('/api/ai/chat', { method: 'POST', body: { message: 'OCR text from images', examId: 'ai-900' } }), ctx);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.generated).toBe(false);
    expect(data.reply).toMatch(/OCR/);
    expect(data.sources[0]).toMatchObject({ id: 'q1', examCode: 'AI-900' });

    const followUp = await chat(req('/api/ai/chat', { method: 'POST', body: { message: 'prompt caching', conversationId: data.conversationId }, cookie: cookieOf(res) }), ctx);
    expect(followUp.status).toBe(200);
    const rows = await pg.query<{ n: number }>(`SELECT count(*)::int AS n FROM ai_messages WHERE conversation_id = $1`, [data.conversationId]);
    expect(rows.rows[0].n).toBe(4);
  });

  it("refuses another user's conversation (404)", async () => {
    const a = await chat(req('/api/ai/chat', { method: 'POST', body: { message: 'caching' } }), ctx);
    const { conversationId } = await a.json();
    const intruder = await chat(req('/api/ai/chat', { method: 'POST', body: { message: 'hi', conversationId } }), ctx);
    expect(intruder.status).toBe(404);
  });

  it('uses Anthropic when configured and falls back when the upstream fails', async () => {
    process.env.ANTHROPIC_API_KEY = 'test-key';
    const real = globalThis.fetch;
    try {
      globalThis.fetch = (async (url: string | URL | Request) => {
        expect(String(url)).toContain('api.anthropic.com');
        return new Response(JSON.stringify({ content: [{ type: 'text', text: 'Use Computer Vision [1]' }], usage: { input_tokens: 10, output_tokens: 5 } }), { status: 200 });
      }) as typeof fetch;
      const ok = await (await chat(req('/api/ai/chat', { method: 'POST', body: { message: 'OCR images' } }), ctx)).json();
      expect(ok).toMatchObject({ generated: true, reply: 'Use Computer Vision [1]' });

      globalThis.fetch = (async () => new Response('boom', { status: 500 })) as typeof fetch;
      const degraded = await (await chat(req('/api/ai/chat', { method: 'POST', body: { message: 'OCR images' } }), ctx)).json();
      expect(degraded.generated).toBe(false);
      expect(degraded.reply).toMatch(/Closest match/);
    } finally {
      globalThis.fetch = real;
    }
  });

  it('rate limits per user with 429 + Retry-After', async () => {
    const first = await chat(req('/api/ai/chat', { method: 'POST', body: { message: 'caching' } }), ctx);
    const uid = cookieOf(first);
    let last = first;
    for (let i = 0; i < 20; i++) last = await chat(req('/api/ai/chat', { method: 'POST', body: { message: 'caching' }, cookie: uid }), ctx);
    expect(last.status).toBe(429);
    expect(Number(last.headers.get('retry-after'))).toBeGreaterThan(0);
  });
});

describe('analytics, health and cron', () => {
  it('analytics are aggregate-only', async () => {
    const data = await (await analytics(req('/api/analytics'), ctx)).json();
    expect(data.examStats[0]).toMatchObject({ examId: 'ai-900' });
    expect(JSON.stringify(data)).not.toMatch(/user_id|userId/);
  });

  it('health reports ok with the database up', async () => {
    process.env.DATABASE_URL = 'postgres://unused';
    try {
      const res = await health();
      expect(res.status).toBe(200);
      expect(await res.json()).toMatchObject({ status: 'ok', database: 'ok', ai: { chat: false, embeddings: false } });
    } finally {
      delete process.env.DATABASE_URL;
    }
  });

  it('health is 503 when no database is configured', async () => {
    setDb(null);
    try {
      const res = await health();
      expect(res.status).toBe(503);
      expect((await res.json()).database).toBe('not_configured');
    } finally {
      // restore is not possible without the handle; remaining tests do not need the db
    }
  });

  it('cron requires the bearer secret', async () => {
    expect((await cron(req('/api/cron/maintenance'))).status).toBe(401);
    process.env.CRON_SECRET = 's3cret';
    expect((await cron(req('/api/cron/maintenance', { headers: { authorization: 'Bearer wrong' } }))).status).toBe(401);
  });
});
