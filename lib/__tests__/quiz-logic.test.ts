import { describe, it, expect } from 'vitest';
import {
  calculateQuizResult,
  areAllQuestionsAnswered,
  getAnsweredCount,
} from '../quiz-logic';
import type { Question } from '@/types';

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const singleQ: Question = {
  id: 'q1',
  question: 'What is Azure?',
  type: 'single-choice',
  options: ['Cloud platform', 'OS', 'Language', 'DB'],
  correctAnswer: 0,
  explanation: 'Azure is a cloud platform.',
  topic: 'Azure Fundamentals',
};

const multiQ: Question = {
  id: 'q2',
  question: 'Select two cloud service models.',
  type: 'multiple-choice',
  options: ['IaaS', 'PaaS', 'Cake', 'SaaS'],
  correctAnswer: 0,
  correctAnswers: [0, 1],
  explanation: 'IaaS and PaaS are cloud service models.',
  topic: 'Cloud Concepts',
};

const questions = [singleQ, multiQ];

// ─── calculateQuizResult ──────────────────────────────────────────────────────

describe('calculateQuizResult', () => {
  it('scores 100% when all answers are correct', () => {
    const answers = new Map([['q1', 0]]);
    const multiAnswers = new Map([['q2', [0, 1]]]);
    const result = calculateQuizResult('az-900', questions, answers, 0, 60_000, multiAnswers);
    expect(result.score).toBe(100);
    expect(result.correctCount).toBe(2);
    expect(result.totalQuestions).toBe(2);
  });

  it('scores 50% when only the single-choice is correct', () => {
    const answers = new Map([['q1', 0]]);
    const multiAnswers = new Map([['q2', [0]]]); // missing one answer
    const result = calculateQuizResult('az-900', questions, answers, 0, 0, multiAnswers);
    expect(result.score).toBe(50);
    expect(result.correctCount).toBe(1);
  });

  it('scores 0% when all answers are wrong', () => {
    const answers = new Map([['q1', 3]]);
    const multiAnswers = new Map([['q2', [2, 3]]]);
    const result = calculateQuizResult('az-900', questions, answers, 0, 0, multiAnswers);
    expect(result.score).toBe(0);
    expect(result.correctCount).toBe(0);
  });

  it('calculates timeTaken in seconds', () => {
    const answers = new Map<string, number>();
    const result = calculateQuizResult('az-900', questions, answers, 1000, 61_000);
    expect(result.timeTaken).toBe(60);
  });

  it('accepts answers in any order for multiple-choice', () => {
    const answers = new Map([['q1', 0]]);
    const multiAnswers = new Map([['q2', [1, 0]]]); // reversed order
    const result = calculateQuizResult('az-900', questions, answers, 0, 0, multiAnswers);
    expect(result.correctCount).toBe(2);
  });

  it('sets certificationId and completedAt on the result', () => {
    const result = calculateQuizResult('az-204', questions, new Map(), 0, 0);
    expect(result.certificationId).toBe('az-204');
    expect(result.completedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('marks single-choice answer as wrong when unanswered (-1)', () => {
    const answers = new Map<string, number>(); // q1 unanswered
    const result = calculateQuizResult('az-900', [singleQ], answers, 0, 0);
    expect(result.answers[0].isCorrect).toBe(false);
    expect(result.answers[0].selectedAnswer).toBe(-1);
  });
});

// ─── areAllQuestionsAnswered ──────────────────────────────────────────────────

describe('areAllQuestionsAnswered', () => {
  it('returns true when every question has an answer', () => {
    const answers = new Map([['q1', 0]]);
    const multiAnswers = new Map([['q2', [0, 1]]]);
    expect(areAllQuestionsAnswered(questions, answers, multiAnswers)).toBe(true);
  });

  it('returns false when single-choice is missing', () => {
    const answers = new Map<string, number>();
    const multiAnswers = new Map([['q2', [0, 1]]]);
    expect(areAllQuestionsAnswered(questions, answers, multiAnswers)).toBe(false);
  });

  it('returns false when multi-choice has empty selection', () => {
    const answers = new Map([['q1', 0]]);
    const multiAnswers = new Map([['q2', [] as number[]]]);
    expect(areAllQuestionsAnswered(questions, answers, multiAnswers)).toBe(false);
  });

  it('returns false when multi-choice is not in the map at all', () => {
    const answers = new Map([['q1', 0]]);
    expect(areAllQuestionsAnswered(questions, answers, new Map())).toBe(false);
  });

  it('returns true for an empty question list', () => {
    expect(areAllQuestionsAnswered([], new Map(), new Map())).toBe(true);
  });
});

// ─── getAnsweredCount ─────────────────────────────────────────────────────────

describe('getAnsweredCount', () => {
  it('returns 0 when nothing is answered', () => {
    expect(getAnsweredCount(questions, new Map(), new Map())).toBe(0);
  });

  it('counts only answered questions', () => {
    const answers = new Map([['q1', 0]]);
    expect(getAnsweredCount(questions, answers, new Map())).toBe(1);
  });

  it('counts a multi-choice question when it has at least one selection', () => {
    const answers = new Map([['q1', 0]]);
    const multiAnswers = new Map([['q2', [1]]]);
    expect(getAnsweredCount(questions, answers, multiAnswers)).toBe(2);
  });

  it('does not count multi-choice with empty array', () => {
    const answers = new Map([['q1', 0]]);
    const multiAnswers = new Map([['q2', [] as number[]]]);
    expect(getAnsweredCount(questions, answers, multiAnswers)).toBe(1);
  });
});
