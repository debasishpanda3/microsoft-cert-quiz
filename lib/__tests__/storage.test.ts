import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { saveQuizResult, getQuizResults, getQuizResultById, getQuizResultsByCert, clearQuizResults } from '../storage';
import type { QuizResult } from '@/types';

// ─── Fixtures ─────────────────────────────────────────────────────────────────

function makeResult(overrides: Partial<QuizResult> = {}): QuizResult {
  return {
    id: 'test-id-1',
    certificationId: 'az-900',
    score: 80,
    correctCount: 4,
    totalQuestions: 5,
    timeTaken: 120,
    completedAt: new Date().toISOString(),
    answers: [],
    ...overrides,
  };
}

// ─── localStorage mock ────────────────────────────────────────────────────────

const store: Record<string, string> = {};

beforeEach(() => {
  // Clear the backing store before every test
  for (const k of Object.keys(store)) delete store[k];

  Object.defineProperty(global, 'window', { value: global, writable: true });
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => { store[k] = v; },
    removeItem: (k: string) => { delete store[k]; },
    clear: () => { for (const k of Object.keys(store)) delete store[k]; },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('getQuizResults', () => {
  it('returns [] when storage is empty', () => {
    expect(getQuizResults()).toEqual([]);
  });

  it('returns previously saved results', () => {
    const r = makeResult();
    store['quiz-results'] = JSON.stringify([r]);
    expect(getQuizResults()).toEqual([r]);
  });

  it('returns [] when stored data is corrupt JSON', () => {
    store['quiz-results'] = 'not-json{{{';
    expect(getQuizResults()).toEqual([]);
  });
});

describe('saveQuizResult', () => {
  it('persists a result so getQuizResults returns it', () => {
    const r = makeResult();
    saveQuizResult(r);
    expect(getQuizResults()).toEqual([r]);
  });

  it('appends to existing results', () => {
    const r1 = makeResult({ id: 'a' });
    const r2 = makeResult({ id: 'b' });
    saveQuizResult(r1);
    saveQuizResult(r2);
    const results = getQuizResults();
    expect(results).toHaveLength(2);
    expect(results.map((r) => r.id)).toContain('a');
    expect(results.map((r) => r.id)).toContain('b');
  });
});

describe('getQuizResultById', () => {
  it('returns null when no results exist', () => {
    expect(getQuizResultById('missing')).toBeNull();
  });

  it('finds a result by id', () => {
    const r = makeResult({ id: 'find-me' });
    saveQuizResult(r);
    expect(getQuizResultById('find-me')).toEqual(r);
  });

  it('returns null for an unknown id', () => {
    saveQuizResult(makeResult({ id: 'exists' }));
    expect(getQuizResultById('ghost')).toBeNull();
  });
});

describe('getQuizResultsByCert', () => {
  it('returns only results for the requested cert', () => {
    saveQuizResult(makeResult({ id: '1', certificationId: 'az-900' }));
    saveQuizResult(makeResult({ id: '2', certificationId: 'az-204' }));
    saveQuizResult(makeResult({ id: '3', certificationId: 'az-900' }));
    const az900 = getQuizResultsByCert('az-900');
    expect(az900).toHaveLength(2);
    expect(az900.every((r) => r.certificationId === 'az-900')).toBe(true);
  });

  it('returns [] when no results match the cert', () => {
    saveQuizResult(makeResult({ certificationId: 'az-900' }));
    expect(getQuizResultsByCert('ab-900')).toEqual([]);
  });
});

describe('clearQuizResults', () => {
  it('removes all stored results', () => {
    saveQuizResult(makeResult({ id: '1' }));
    saveQuizResult(makeResult({ id: '2' }));
    clearQuizResults();
    expect(getQuizResults()).toEqual([]);
  });
});
