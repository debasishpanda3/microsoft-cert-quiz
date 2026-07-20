// Quiz session and result type definitions

import { Question } from './question';

export interface QuizSession {
  id: string;
  certificationId: string;
  questions: Question[];
  currentQuestionIndex: number;
  answers: Map<string, number>; // single-choice: questionId -> selected index
  multiAnswers: Map<string, number[]>; // multiple-choice: questionId -> selected indices
  startTime: number;
  endTime?: number;
}

export interface QuizResult {
  id: string;
  certificationId: string;
  score: number; // percentage (0–100)
  correctCount: number;
  totalQuestions: number;
  timeTaken: number; // seconds
  completedAt: string; // ISO date string
  answers: QuestionAnswer[];
}

export interface QuestionAnswer {
  questionId: string;
  /** For single-choice */
  selectedAnswer: number;
  correctAnswer: number;
  /** For multiple-choice */
  selectedAnswers?: number[];
  correctAnswers?: number[];
  isCorrect: boolean;
  question: string;
  explanation: string;
  options: string[];
  topic: string;
}

// Made with Bob
