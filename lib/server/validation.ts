/**
 * lib/server/validation.ts
 *
 * Request-body schemas for the API. Every route parses its input with one of these before touching
 * the database.
 */
import { z } from 'zod';

const id = z.string().trim().min(1).max(100);
const examId = z.string().trim().min(1).max(64).regex(/^[a-z0-9-]+$/i, 'invalid exam id');

export const attemptSchema = z.object({
  examId,
  /** Browser-generated per quiz session; makes a retried POST idempotent. */
  clientId: z.string().trim().min(8).max(64).regex(/^[A-Za-z0-9_-]+$/, 'invalid clientId'),
  timeTakenSeconds: z.number().int().min(0).max(24 * 3600),
  answers: z
    .array(z.object({ questionId: id, selected: z.array(z.number().int().min(0).max(25)).max(26) }))
    .min(1)
    .max(200),
});
export type AttemptInput = z.infer<typeof attemptSchema>;

export const bookmarkSchema = z.object({ questionId: id, examId });

export const planSchema = z.object({
  examId,
  examDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'examDate must be YYYY-MM-DD'),
  hoursPerWeek: z.number().int().min(1).max(40),
});

export const examRequestSchema = z.object({
  exam: z.string().trim().min(2, 'Enter the exam name or code.').max(100, 'Exam name must be 100 characters or fewer.'),
  note: z.string().trim().max(500, 'Notes must be 500 characters or fewer.').default(''),
});

export const chatSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  examId: examId.optional(),
  conversationId: z.uuid().optional(),
});

/** Lower-cased, whitespace-collapsed key for de-duplicating exam requests. */
export function normalizeName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

/** First human-readable problem in a zod error, for a 400 response. */
export function firstIssue(error: z.ZodError): string {
  const issue = error.issues[0];
  const path = issue.path.join('.');
  return path ? `${path}: ${issue.message}` : issue.message;
}
