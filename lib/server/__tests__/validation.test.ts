import { describe, it, expect } from 'vitest';
import { attemptSchema, planSchema, examRequestSchema, chatSchema, normalizeName } from '../validation';

const answer = { questionId: 'q1', selected: [1] };
const attempt = { examId: 'ai-900', clientId: 'abcd1234', timeTakenSeconds: 60, answers: [answer] };

describe('attemptSchema', () => {
  it('accepts a valid attempt', () => {
    expect(attemptSchema.safeParse(attempt).success).toBe(true);
  });
  it.each([
    ['empty answers', { ...attempt, answers: [] }],
    ['bad exam id', { ...attempt, examId: 'ai 900; drop table' }],
    ['short clientId', { ...attempt, clientId: 'abc' }],
    ['negative time', { ...attempt, timeTakenSeconds: -1 }],
    ['fractional selection', { ...attempt, answers: [{ questionId: 'q1', selected: [1.5] }] }],
    ['over 200 answers', { ...attempt, answers: Array.from({ length: 201 }, (_, i) => ({ questionId: `q${i}`, selected: [0] })) }],
  ])('rejects %s', (_name, body) => {
    expect(attemptSchema.safeParse(body).success).toBe(false);
  });
});

describe('planSchema', () => {
  it('requires YYYY-MM-DD and 1–40 hours', () => {
    expect(planSchema.safeParse({ examId: 'az-900', examDate: '2026-09-01', hoursPerWeek: 5 }).success).toBe(true);
    expect(planSchema.safeParse({ examId: 'az-900', examDate: '01/09/2026', hoursPerWeek: 5 }).success).toBe(false);
    expect(planSchema.safeParse({ examId: 'az-900', examDate: '2026-09-01', hoursPerWeek: 41 }).success).toBe(false);
  });
});

describe('examRequestSchema', () => {
  it('trims and defaults the note', () => {
    expect(examRequestSchema.parse({ exam: '  AWS SAA-C03  ' })).toEqual({ exam: 'AWS SAA-C03', note: '' });
  });
  it('enforces the same limits as the client (2–100 / 500)', () => {
    expect(examRequestSchema.safeParse({ exam: 'a' }).success).toBe(false);
    expect(examRequestSchema.safeParse({ exam: 'x'.repeat(101) }).success).toBe(false);
    expect(examRequestSchema.safeParse({ exam: 'ok', note: 'x'.repeat(501) }).success).toBe(false);
  });
});

describe('chatSchema', () => {
  it('requires a message and a uuid conversationId', () => {
    expect(chatSchema.safeParse({ message: 'hi' }).success).toBe(true);
    expect(chatSchema.safeParse({ message: '   ' }).success).toBe(false);
    expect(chatSchema.safeParse({ message: 'hi', conversationId: 'nope' }).success).toBe(false);
  });
});

describe('normalizeName', () => {
  it('lower-cases and collapses whitespace', () => {
    expect(normalizeName('  AWS   SAA-C03 ')).toBe('aws saa-c03');
  });
});
