// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import type { Db } from '../db';
import { createTestDb, seedBasics, USER_A, USER_B } from './pg';
import { recordAttempt } from '../attempts';
import { loadProfile, loadProgress } from '../progress';
import { enforceRateLimit, purgeRateLimits } from '../rate-limit';
import { retrieve } from '../ai';
import { syncContent } from '../content-sync';
import { HttpError } from '../http';

let db: Db;
let pg: PGlite;

beforeAll(async () => {
  ({ db, pg } = await createTestDb());
  await seedBasics(db);
}, 60_000);

afterAll(async () => {
  await pg.close();
});

const NOW = new Date('2026-03-10T12:00:00Z');
const input = (clientId: string, answers: { questionId: string; selected: number[] }[], examId = 'ai-900') => ({
  examId,
  clientId,
  timeTakenSeconds: 90,
  answers,
});

describe('migration', () => {
  it('creates the schema, views and badge reference data', async () => {
    const tables = await db.query<{ table_name: string }>(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY 1`
    );
    const names = tables.map((t) => t.table_name);
    for (const t of ['users', 'exams', 'questions', 'question_embeddings', 'quiz_attempts', 'attempt_answers', 'bookmarks',
      'study_plans', 'badges', 'user_badges', 'exam_requests', 'ai_conversations', 'ai_messages', 'rate_limits',
      'user_exam_stats', 'user_topic_stats', 'question_stats', 'schema_migrations']) {
      expect(names).toContain(t);
    }
    expect((await db.query(`SELECT 1 FROM badges`)).length).toBe(7);
  });
});

describe('recordAttempt', () => {
  it('grades server-side, handles multiple choice, awards xp and badges', async () => {
    const r = await recordAttempt(
      db,
      USER_A,
      input('client-aaaa-0001', [
        { questionId: 'q1', selected: [1] }, // correct
        { questionId: 'q2', selected: [0] }, // wrong
        { questionId: 'q3', selected: [3, 0] }, // correct (order-insensitive)
      ]),
      NOW
    );
    expect(r.duplicate).toBe(false);
    expect(r).toMatchObject({ correctCount: 2, totalQuestions: 3, score: 67, passed: false, xpAwarded: 117, totalXp: 117, level: 1, streak: 1 });
    expect(r.review.map((x) => x.isCorrect)).toEqual([true, false, true]);
    expect(r.review[1].correctAnswers).toEqual([2]);
    expect(r.newBadges).toEqual(['first_quiz', 'azure_ai_pioneer'] /* ai-* exam */);
  });

  it('is idempotent per clientId and does not double count xp', async () => {
    const again = await recordAttempt(db, USER_A, input('client-aaaa-0001', [{ questionId: 'q1', selected: [0] }]), NOW);
    expect(again.duplicate).toBe(true);
    expect(again.score).toBe(67);
    expect(again.totalXp).toBe(117);
    expect((await loadProgress(db, USER_A, '2026-03-10')).attempts).toBe(1);
  });

  it('awards the perfect-score badge once and stacks xp', async () => {
    const r = await recordAttempt(db, USER_A, input('client-aaaa-0002', [{ questionId: 'q1', selected: [1] }]), new Date(NOW.getTime() + 60_000));
    expect(r).toMatchObject({ score: 100, passed: true, xpAwarded: 200, totalXp: 317 });
    expect(r.newBadges).toEqual(['perfect_score']);
    const owned = (await loadProgress(db, USER_A, '2026-03-10')).badges.map((b) => b.id).sort();
    expect(owned).toEqual(['azure_ai_pioneer', 'first_quiz', 'perfect_score']);
  });

  it('rejects unknown questions, questions from another exam and duplicate ids', async () => {
    await expect(recordAttempt(db, USER_A, input('client-aaaa-0003', [{ questionId: 'nope', selected: [0] }]), NOW)).rejects.toMatchObject({ status: 400 });
    await expect(recordAttempt(db, USER_A, input('client-aaaa-0004', [{ questionId: 'q4', selected: [0] }]), NOW)).rejects.toBeInstanceOf(HttpError);
    await expect(
      recordAttempt(db, USER_A, input('client-aaaa-0005', [{ questionId: 'q1', selected: [0] }, { questionId: 'q1', selected: [1] }]), NOW)
    ).rejects.toMatchObject({ status: 400 });
  });

  it('keeps users isolated and lets two users reuse a clientId', async () => {
    const r = await recordAttempt(db, USER_B, input('client-aaaa-0001', [{ questionId: 'q2', selected: [2] }]), NOW);
    expect(r.duplicate).toBe(false);
    expect(r.totalXp).toBe(200);
    expect((await loadProgress(db, USER_B, '2026-03-10')).attempts).toBe(1);
  });

  it('builds the streak from consecutive days', async () => {
    await recordAttempt(db, USER_B, input('client-bbbb-0002', [{ questionId: 'q1', selected: [1] }]), new Date('2026-03-11T08:00:00Z'));
    const r = await recordAttempt(db, USER_B, input('client-bbbb-0003', [{ questionId: 'q1', selected: [1] }]), new Date('2026-03-12T08:00:00Z'));
    expect(r.streak).toBe(3);
    expect(r.newBadges).toContain('streak_3');
  });
});

describe('loadProfile + views', () => {
  it('reports readiness, weak topics and recent attempts from the append-only data', async () => {
    const p = await loadProfile(db, USER_A, '2026-03-10');
    expect(p.totalXp).toBe(317);
    expect(p.exams).toHaveLength(1);
    expect(p.exams[0]).toMatchObject({ examId: 'ai-900', attempts: 2, bestScore: 100, latestScore: 100 });
    expect(p.exams[0].readiness).toEqual({ percentage: 100, status: 'Ready' });
    expect(p.weakTopics).toEqual([{ examId: 'ai-900', topic: 'Generative AI', seen: 1, missed: 1, accuracy: 0 }]);
    expect(p.recentAttempts).toHaveLength(2);
  });

  it('exposes aggregate question stats', async () => {
    const rows = await db.query<{ question_id: string; attempts: number }>(`SELECT question_id, attempts FROM question_stats WHERE question_id = 'q1'`);
    expect(rows[0].attempts).toBeGreaterThanOrEqual(3);
  });
});

describe('enforceRateLimit', () => {
  it('allows up to max then throws 429 with Retry-After', async () => {
    const limit = { max: 2, windowSeconds: 60 };
    await enforceRateLimit(db, 'k1', limit, NOW);
    await enforceRateLimit(db, 'k1', limit, NOW);
    const err = await enforceRateLimit(db, 'k1', limit, NOW).catch((e) => e);
    expect(err).toBeInstanceOf(HttpError);
    expect(err.status).toBe(429);
    expect(Number(err.headers['Retry-After'])).toBeGreaterThan(0);
  });
  it('starts a fresh window and isolates keys', async () => {
    const limit = { max: 1, windowSeconds: 60 };
    await enforceRateLimit(db, 'k2', limit, NOW);
    await expect(enforceRateLimit(db, 'k3', limit, NOW)).resolves.toBeUndefined();
    await expect(enforceRateLimit(db, 'k2', limit, new Date(NOW.getTime() + 61_000))).resolves.toBeUndefined();
  });
  it('purges expired windows', async () => {
    expect(await purgeRateLimits(db)).toBeGreaterThan(0);
  });
});

describe('retrieve (hybrid search)', () => {
  it('finds questions by full-text and honours the exam filter', async () => {
    const hits = await retrieve(db, 'OCR text images');
    expect(hits[0]).toMatchObject({ id: 'q1', examCode: 'AI-900', correctAnswers: [1] });
    expect(await retrieve(db, 'caching latency', { examId: 'ai-900' })).toEqual([]);
    expect((await retrieve(db, 'caching latency', { examId: 'anthropic-prompt-eng' }))[0].id).toBe('q4');
  });

  it('fuses semantic neighbours from pgvector when a query embedding is given', async () => {
    const vec = (i: number) => `[${Array.from({ length: 1536 }, (_, k) => (k === i ? 1 : 0)).join(',')}]`;
    await db.query(`INSERT INTO question_embeddings (question_id, model, content_hash, embedding) VALUES ('q2', 'm', 'h', $1::vector), ('q3', 'm', 'h', $2::vector)`, [vec(0), vec(1)]);
    const q = Array.from({ length: 1536 }, (_, k) => (k === 1 ? 1 : 0));
    const hits = await retrieve(db, 'zzzz nomatch', { queryEmbedding: q, limit: 2 });
    expect(hits[0].id).toBe('q3');
  });
});

describe('syncContent', () => {
  it('projects the real JSON banks, is idempotent and soft-deactivates removed questions', async () => {
    const first = await syncContent(db);
    expect(first.exams).toBeGreaterThan(40);
    expect(first.questions).toBeGreaterThan(600);
    expect(first.missingBanks).toEqual([]); // every registry exam has a question bank
    // Banks with no registry entry (e.g. the gcp-* stubs) are skipped and reported, never inserted.
    const orphan = await db.query(`SELECT 1 FROM exams WHERE id = ANY($1::text[])`, [first.orphanBanks]);
    expect(orphan).toEqual([]);

    const second = await syncContent(db);
    expect(second.changed).toBe(0);
    expect(second.deactivated).toBe(0);

    // q1..q4 from the fixtures are not in the real banks: they must be soft-deactivated, not deleted.
    const row = await db.query<{ is_active: boolean }>(`SELECT is_active FROM questions WHERE id = 'q1'`);
    expect(row[0].is_active).toBe(false);
    const attempts = await db.query(`SELECT 1 FROM attempt_answers WHERE question_id = 'q1'`);
    expect(attempts.length).toBeGreaterThan(0);

    const multi = await db.query<{ n: number }>(`SELECT count(*)::int AS n FROM questions WHERE type = 'multiple-choice' AND cardinality(correct_answers) >= 2`);
    expect(multi[0].n).toBeGreaterThan(0);
  }, 120_000);
});
