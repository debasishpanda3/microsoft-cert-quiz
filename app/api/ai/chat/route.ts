/**
 * POST /api/ai/chat { message, examId?, conversationId? }
 *
 * Retrieval-augmented study assistant over the question bank. With ANTHROPIC_API_KEY set the answer is
 * generated from the retrieved questions; without it the best-matching question is returned verbatim, so
 * the endpoint always works. Conversations and citations are stored for the caller.
 */
import { authed, json, parseBody, HttpError } from '@/lib/server/http';
import { getDb } from '@/lib/server/db';
import { enforceRateLimit, LIMITS } from '@/lib/server/rate-limit';
import { chatSchema } from '@/lib/server/validation';
import { aiConfigured, embeddingsConfigured, embed, retrieve, answer, buildContext, type ChatTurn, type Retrieved } from '@/lib/server/ai';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const HISTORY_TURNS = 10;

function fallbackText(items: Retrieved[]): string {
  if (items.length === 0) return 'I could not find a matching question in the bank. Try rephrasing, or pick an exam to practise.';
  return `Closest match from the question bank:\n\n${buildContext(items.slice(0, 1))}`;
}

export const POST = authed(async (req, { userId }) => {
  const { message, examId, conversationId } = await parseBody(req, chatSchema);
  const db = getDb();
  await enforceRateLimit(db, `chat:${userId}`, LIMITS.chat);

  let convId = conversationId;
  let history: ChatTurn[] = [];
  if (convId) {
    const owned = await db.query(`SELECT 1 FROM ai_conversations WHERE id = $1 AND user_id = $2`, [convId, userId]);
    if (owned.length === 0) throw new HttpError(404, 'Conversation not found');
    history = (
      await db.query<ChatTurn>(
        `SELECT role, content FROM (SELECT id, role, content FROM ai_messages WHERE conversation_id = $1 ORDER BY id DESC LIMIT $2) t ORDER BY id`,
        [convId, HISTORY_TURNS]
      )
    ).map((m) => ({ role: m.role, content: m.content }));
  } else {
    convId = crypto.randomUUID();
    await db.query(`INSERT INTO ai_conversations (id, user_id, exam_id, title) VALUES ($1, $2, $3, $4)`, [convId, userId, examId ?? null, message.slice(0, 80)]);
  }

  let queryEmbedding: number[] | undefined;
  if (embeddingsConfigured()) {
    try {
      [queryEmbedding] = await embed([message], AbortSignal.timeout(8000));
    } catch {
      // Embeddings are an optimisation: fall back to full-text retrieval only.
    }
  }
  const context = await retrieve(db, message, { examId, queryEmbedding });

  let text: string;
  let model: string | null = null;
  let inputTokens: number | null = null;
  let outputTokens: number | null = null;
  if (aiConfigured() && context.length > 0) {
    try {
      const a = await answer([...history, { role: 'user', content: message }], context, AbortSignal.timeout(25000));
      ({ text, model, inputTokens, outputTokens } = a);
    } catch (err) {
      console.error('AI answer failed, using fallback', err);
      text = fallbackText(context);
    }
  } else {
    text = fallbackText(context);
  }

  const citations = JSON.stringify(context.map((c) => ({ id: c.id, examId: c.examId })));
  await db.batch([
    { text: `INSERT INTO ai_messages (conversation_id, role, content) VALUES ($1, 'user', $2)`, params: [convId, message] },
    {
      text: `INSERT INTO ai_messages (conversation_id, role, content, citations, model, input_tokens, output_tokens)
             VALUES ($1, 'assistant', $2, $3::jsonb, $4, $5, $6)`,
      params: [convId, text, citations, model, inputTokens, outputTokens],
    },
    { text: `UPDATE ai_conversations SET updated_at = now() WHERE id = $1`, params: [convId] },
  ]);

  return json({
    conversationId: convId,
    reply: text,
    generated: model !== null,
    sources: context.map((c) => ({ id: c.id, examId: c.examId, examCode: c.examCode, topic: c.topic, question: c.body })),
  });
});
