// Quiz logic and scoring functions

import { Question, QuizResult, QuestionAnswer } from '@/types';
import { generateId } from './utils';

/**
 * Check whether a multiple-choice answer set is fully correct.
 * Both arrays are sorted before comparison so order doesn't matter.
 */
export function isMultiCorrect(selected: number[], correct: number[]): boolean {
  if (selected.length !== correct.length) return false;
  const a = [...selected].sort((x, y) => x - y);
  const b = [...correct].sort((x, y) => x - y);
  return a.every((v, i) => v === b[i]);
}

/**
 * Calculate quiz score and generate result.
 * Accepts both single-choice answers (Map<id, number>) and
 * multiple-choice answers (Map<id, number[]>).
 */
export function calculateQuizResult(
  certificationId: string,
  questions: Question[],
  answers: Map<string, number>,
  startTime: number,
  endTime: number,
  multiAnswers?: Map<string, number[]>,
): QuizResult {
  const questionAnswers: QuestionAnswer[] = [];
  let correctCount = 0;

  questions.forEach((question) => {
    let isCorrect = false;
    let selectedAnswer = -1;
    let selectedAnswers: number[] | undefined;

    if (question.type === 'multiple-choice' && question.correctAnswers) {
      selectedAnswers = multiAnswers?.get(question.id) ?? [];
      isCorrect = isMultiCorrect(selectedAnswers, question.correctAnswers);
    } else {
      selectedAnswer = answers.get(question.id) ?? -1;
      isCorrect = selectedAnswer === question.correctAnswer;
    }

    if (isCorrect) correctCount++;

    questionAnswers.push({
      questionId: question.id,
      selectedAnswer,
      correctAnswer: question.correctAnswer,
      selectedAnswers,
      correctAnswers: question.correctAnswers,
      isCorrect,
      question: question.question,
      explanation: question.explanation,
      options: question.options,
      topic: question.topic,
    });
  });

  const totalQuestions = questions.length;
  const score = Math.round((correctCount / totalQuestions) * 100);
  const timeTaken = Math.floor((endTime - startTime) / 1000);

  return {
    id: generateId(),
    certificationId,
    score,
    correctCount,
    totalQuestions,
    timeTaken,
    completedAt: new Date().toISOString(),
    answers: questionAnswers,
  };
}

/**
 * Check if all questions have been answered (single or multi).
 */
export function areAllQuestionsAnswered(
  questions: Question[],
  answers: Map<string, number>,
  multiAnswers?: Map<string, number[]>,
): boolean {
  return questions.every((q) => {
    if (q.type === 'multiple-choice') {
      const sel = multiAnswers?.get(q.id);
      return sel !== undefined && sel.length > 0;
    }
    return answers.has(q.id);
  });
}

/**
 * Get the number of answered questions.
 */
export function getAnsweredCount(
  questions: Question[],
  answers: Map<string, number>,
  multiAnswers?: Map<string, number[]>,
): number {
  return questions.filter((q) => {
    if (q.type === 'multiple-choice') {
      const sel = multiAnswers?.get(q.id);
      return sel !== undefined && sel.length > 0;
    }
    return answers.has(q.id);
  }).length;
}

// Made with Bob
