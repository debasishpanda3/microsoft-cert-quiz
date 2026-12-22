import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { getExamRequests, saveExamRequest, MAX_EXAM_LENGTH, MAX_NOTE_LENGTH } from '../exam-requests';

const store: Record<string, string> = {};

beforeEach(() => {
  for (const k of Object.keys(store)) delete store[k];
  Object.defineProperty(global, 'window', { value: global, writable: true });
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => { store[k] = v; },
    removeItem: (k: string) => { delete store[k]; },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('saveExamRequest', () => {
  it('saves a trimmed request and returns it', () => {
    const res = saveExamRequest('  AWS SAA-C03 ', ' architect exam ');
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.request.exam).toBe('AWS SAA-C03');
      expect(res.request.note).toBe('architect exam');
    }
    expect(getExamRequests()).toHaveLength(1);
  });

  it('puts the newest request first', () => {
    saveExamRequest('First exam');
    saveExamRequest('Second exam');
    expect(getExamRequests().map((r) => r.exam)).toEqual(['Second exam', 'First exam']);
  });

  it('rejects an empty or too-short exam name', () => {
    expect(saveExamRequest('').ok).toBe(false);
    expect(saveExamRequest(' a ').ok).toBe(false);
    expect(getExamRequests()).toEqual([]);
  });

  it('rejects over-long names and notes', () => {
    expect(saveExamRequest('x'.repeat(MAX_EXAM_LENGTH + 1)).ok).toBe(false);
    expect(saveExamRequest('Valid exam', 'x'.repeat(MAX_NOTE_LENGTH + 1)).ok).toBe(false);
  });

  it('rejects duplicates case-insensitively', () => {
    saveExamRequest('CISSP');
    const res = saveExamRequest('cissp');
    expect(res.ok).toBe(false);
    expect(getExamRequests()).toHaveLength(1);
  });
});

describe('getExamRequests', () => {
  it('returns [] when storage holds corrupt JSON', () => {
    store['certquiz-exam-requests'] = 'not-json{{{';
    expect(getExamRequests()).toEqual([]);
  });
});
