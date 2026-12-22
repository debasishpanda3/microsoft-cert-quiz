/**
 * lib/exam-requests.ts
 *
 * "Request an exam" storage. Requests are kept in localStorage (the app has no backend).
 * Swap the body of saveExamRequest() for an API call when one exists.
 */

export interface ExamRequest {
  id: string;
  /** Exam name or code the user wants added, e.g. "AWS SAA-C03". */
  exam: string;
  /** Optional extra detail (vendor, topics, why). */
  note: string;
  requestedAt: string;
}

export const EXAM_REQUESTS_KEY = 'certquiz-exam-requests';
export const MAX_EXAM_LENGTH = 100;
export const MAX_NOTE_LENGTH = 500;

export type ExamRequestResult =
  | { ok: true; request: ExamRequest }
  | { ok: false; error: string };

function isClient(): boolean {
  return typeof window !== 'undefined';
}

export function getExamRequests(): ExamRequest[] {
  if (!isClient()) return [];
  try {
    const data = localStorage.getItem(EXAM_REQUESTS_KEY);
    return data ? (JSON.parse(data) as ExamRequest[]) : [];
  } catch {
    return [];
  }
}

/** Validates and stores a request. Duplicate exam names (case-insensitive) are rejected. */
export function saveExamRequest(exam: string, note = ''): ExamRequestResult {
  const name = exam.trim();
  const detail = note.trim();

  if (name.length < 2) return { ok: false, error: 'Enter the exam name or code.' };
  if (name.length > MAX_EXAM_LENGTH) return { ok: false, error: `Exam name must be ${MAX_EXAM_LENGTH} characters or fewer.` };
  if (detail.length > MAX_NOTE_LENGTH) return { ok: false, error: `Notes must be ${MAX_NOTE_LENGTH} characters or fewer.` };
  if (!isClient()) return { ok: false, error: 'Requests can only be saved in the browser.' };

  const existing = getExamRequests();
  if (existing.some((r) => r.exam.toLowerCase() === name.toLowerCase())) {
    return { ok: false, error: 'You have already requested this exam.' };
  }

  const request: ExamRequest = {
    id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    exam: name,
    note: detail,
    requestedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(EXAM_REQUESTS_KEY, JSON.stringify([request, ...existing]));
  } catch {
    return { ok: false, error: 'Could not save your request. Check that browser storage is enabled.' };
  }
  return { ok: true, request };
}
