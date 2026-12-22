// In-process Postgres (PGlite + pgvector) that implements the server Db interface, so tests run the real
// migration and the real SQL instead of mocks.
import { PGlite } from '@electric-sql/pglite';
import { vector } from '@electric-sql/pglite-pgvector';
import type { Db, Row, Stmt } from '../db';
import { migrate } from '../migrate';

export async function createTestDb(): Promise<{ db: Db; pg: PGlite }> {
  const pg = new PGlite({ extensions: { vector } });
  await migrate({
    exec: async (sql) => void (await pg.exec(sql)),
    applied: async () => (await pg.query<{ name: string }>('SELECT name FROM schema_migrations')).rows.map((r) => r.name),
    record: async (name) => void (await pg.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name])),
  });

  const db: Db = {
    query: async <T extends Row = Record<string, unknown>>(text: string, params: unknown[] = []) =>
      (await pg.query<T>(text, params)).rows,
    batch: async (stmts: Stmt[]) =>
      pg.transaction(async (tx) => {
        const out: Row[][] = [];
        for (const s of stmts) out.push((await tx.query<Row>(s.text, s.params ?? [])).rows);
        return out;
      }),
  };
  return { db, pg };
}

export const USER_A = '11111111-1111-4111-8111-111111111111';
export const USER_B = '22222222-2222-4222-8222-222222222222';

/** Inserts two users, one exam and a few questions (single + multiple choice). */
export async function seedBasics(db: Db): Promise<void> {
  await db.query(`INSERT INTO users (id) VALUES ($1), ($2)`, [USER_A, USER_B]);
  await db.query(
    `INSERT INTO exams (id, code, title, category, level, duration_minutes, passing_score, question_count)
     VALUES ('ai-900', 'AI-900', 'Azure AI Fundamentals', 'Azure AI & GenAI', 'Fundamentals', 45, 700, 3),
            ('anthropic-prompt-eng', 'Claude Prompt Eng', 'Prompt Engineer', 'Anthropic Claude & MCP', 'Anthropic Certified', 45, 700, 1)`
  );
  const q = (id: string, exam: string, body: string, correct: number[], topic: string, type = 'single-choice') =>
    db.query(
      `INSERT INTO questions (id, exam_id, body, type, options, correct_answers, explanation, topic, content_hash)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6::smallint[], $7, $8, $1)`,
      [id, exam, body, type, JSON.stringify(['A opt', 'B opt', 'C opt', 'D opt']), correct, `Because ${id}`, topic]
    );
  await q('q1', 'ai-900', 'Which service analyses images and extracts text with OCR?', [1], 'Computer Vision');
  await q('q2', 'ai-900', 'What does a transformer attention mechanism compute?', [2], 'Generative AI');
  await q('q3', 'ai-900', 'Select the two responsible AI principles', [0, 3], 'Responsible AI', 'multiple-choice');
  await q('q4', 'anthropic-prompt-eng', 'How does prompt caching reduce latency for long prompts?', [0], 'Prompt Caching');
}
