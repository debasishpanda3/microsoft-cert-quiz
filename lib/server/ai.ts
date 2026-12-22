/**
 * lib/server/ai.ts
 *
 * Retrieval-augmented answers over the question bank.
 *   retrieve()  hybrid search: Postgres full-text rank fused (RRF) with pgvector similarity when
 *               embeddings exist. Works with full-text only, so AI features degrade gracefully.
 *   embed()     OpenAI embeddings over fetch (optional; needs OPENAI_API_KEY).
 *   answer()    Anthropic Messages API over fetch (optional; needs ANTHROPIC_API_KEY). Without a key the
 *               caller falls back to returning the best-matching bank question.
 * No SDKs: plain fetch keeps the serverless bundle small and cold starts fast.
 */
import type { Db } from './db';

export const EMBEDDING_MODEL = 'text-embedding-3-small';
export const EMBEDDING_DIMENSIONS = 1536;
export const DEFAULT_CHAT_MODEL = 'claude-sonnet-4-5';

export interface Retrieved {
  id: string;
  examId: string;
  examCode: string;
  topic: string;
  body: string;
  options: string[];
  correctAnswers: number[];
  explanation: string;
}

export const aiConfigured = (): boolean => Boolean(process.env.ANTHROPIC_API_KEY);
export const embeddingsConfigured = (): boolean => Boolean(process.env.OPENAI_API_KEY);

/** pgvector text literal, e.g. "[0.1,0.2]". */
export const toVectorLiteral = (v: number[]): string => `[${v.join(',')}]`;

/** Reciprocal-rank fusion of ranked id lists. Higher is better; k=60 is the standard constant. */
export function fuseRankings(lists: string[][], k = 60): string[] {
  const score = new Map<string, number>();
  for (const list of lists) list.forEach((id, i) => score.set(id, (score.get(id) ?? 0) + 1 / (k + i + 1)));
  return [...score.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}

export async function embed(texts: string[], signal?: AbortSignal): Promise<number[][]> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error('OPENAI_API_KEY is not set');
  const res = await fetch('https://api.openai.com/v1/embeddings', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: EMBEDDING_MODEL, input: texts }),
    signal,
  });
  if (!res.ok) throw new Error(`Embeddings request failed: ${res.status}`);
  const data = (await res.json()) as { data: { index: number; embedding: number[] }[] };
  return data.data.sort((a, b) => a.index - b.index).map((d) => d.embedding);
}

/** The text a question is embedded as. Changing this requires re-embedding (content_hash does not cover it). */
export const embeddingText = (q: { topic: string; body: string; explanation: string }): string =>
  `${q.topic}\n${q.body}\n${q.explanation}`;

const SELECT_RETRIEVED = `q.id, q.exam_id AS "examId", e.code AS "examCode", q.topic, q.body, q.options,
  q.correct_answers::int[] AS "correctAnswers", q.explanation`;

export async function retrieve(db: Db, query: string, opts: { examId?: string; limit?: number; queryEmbedding?: number[] } = {}): Promise<Retrieved[]> {
  const limit = opts.limit ?? 5;
  const pool = limit * 4;
  const exam = opts.examId ?? null;

  const lexical = await db.query<{ id: string }>(
    `SELECT q.id FROM questions q
      WHERE q.is_active AND ($2::text IS NULL OR q.exam_id = $2) AND q.search @@ websearch_to_tsquery('english', $1)
      ORDER BY ts_rank_cd(q.search, websearch_to_tsquery('english', $1)) DESC LIMIT $3`,
    [query, exam, pool]
  );

  let semantic: { id: string }[] = [];
  if (opts.queryEmbedding) {
    semantic = await db.query<{ id: string }>(
      `SELECT q.id FROM question_embeddings qe JOIN questions q ON q.id = qe.question_id
        WHERE q.is_active AND ($2::text IS NULL OR q.exam_id = $2)
        ORDER BY qe.embedding <=> $1::vector LIMIT $3`,
      [toVectorLiteral(opts.queryEmbedding), exam, pool]
    );
  }

  const ids = fuseRankings([lexical.map((r) => r.id), semantic.map((r) => r.id)]).slice(0, limit);
  if (ids.length === 0) return [];

  const rows = await db.query<Retrieved>(
    `SELECT ${SELECT_RETRIEVED} FROM questions q JOIN exams e ON e.id = q.exam_id WHERE q.id = ANY($1::text[])`,
    [ids]
  );
  const byId = new Map(rows.map((r) => [r.id, r]));
  return ids.map((id) => byId.get(id)).filter((r): r is Retrieved => Boolean(r));
}

const SYSTEM_PROMPT = `You are CertQuiz Copilot, a study assistant for IT certification exams.
Answer ONLY from the numbered context questions below. Cite the ones you used as [1], [2].
If the context does not contain the answer, say so plainly and suggest which exam topic to practise.
Be concise. Never invent exam facts, scores, or pass rates.`;

export function buildContext(items: Retrieved[]): string {
  return items
    .map((r, i) => {
      const correct = r.correctAnswers.map((n) => `${String.fromCharCode(65 + n)}. ${r.options[n]}`).join('; ');
      return `[${i + 1}] (${r.examCode} / ${r.topic}) ${r.body}\nCorrect: ${correct}\nWhy: ${r.explanation}`;
    })
    .join('\n\n');
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface AiAnswer {
  text: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
}

export async function answer(history: ChatTurn[], context: Retrieved[], signal?: AbortSignal): Promise<AiAnswer> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('ANTHROPIC_API_KEY is not set');
  const model = process.env.ANTHROPIC_MODEL || DEFAULT_CHAT_MODEL;

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model,
      max_tokens: 700,
      system: `${SYSTEM_PROMPT}\n\nContext:\n${buildContext(context)}`,
      messages: history,
    }),
    signal,
  });
  if (!res.ok) throw new Error(`Anthropic request failed: ${res.status}`);

  const data = (await res.json()) as {
    content: { type: string; text?: string }[];
    usage?: { input_tokens: number; output_tokens: number };
  };
  return {
    text: data.content.filter((b) => b.type === 'text').map((b) => b.text ?? '').join('').trim(),
    model,
    inputTokens: data.usage?.input_tokens ?? 0,
    outputTokens: data.usage?.output_tokens ?? 0,
  };
}
