// localStorage utility functions

import { QuizResult } from '@/types';

const STORAGE_KEYS = {
  QUIZ_RESULTS: 'quiz-results',
} as const;

/**
 * Save quiz result to localStorage
 */
function isClient(): boolean {
  return typeof window !== 'undefined';
}

export function saveQuizResult(result: QuizResult): void {
  if (!isClient()) return;
  try {
    const results = getQuizResults();
    results.push(result);
    localStorage.setItem(STORAGE_KEYS.QUIZ_RESULTS, JSON.stringify(results));
  } catch (error) {
    console.error('Failed to save quiz result:', error);
  }
}

/**
 * Get all quiz results from localStorage
 */
export function getQuizResults(): QuizResult[] {
  if (!isClient()) return [];
  try {
    const data = localStorage.getItem(STORAGE_KEYS.QUIZ_RESULTS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to get quiz results:', error);
    return [];
  }
}

/**
 * Get quiz results for a specific certification
 */
export function getQuizResultsByCert(certificationId: string): QuizResult[] {
  const results = getQuizResults();
  return results.filter(result => result.certificationId === certificationId);
}

/**
 * Get a specific quiz result by ID
 */
export function getQuizResultById(id: string): QuizResult | null {
  const results = getQuizResults();
  return results.find(result => result.id === id) || null;
}

/**
 * Clear all quiz results
 */
export function clearQuizResults(): void {
  if (!isClient()) return;
  try {
    localStorage.removeItem(STORAGE_KEYS.QUIZ_RESULTS);
  } catch (error) {
    console.error('Failed to clear quiz results:', error);
  }
}

// Made with Bob
