// Question type definitions for the quiz application

export type QuestionType = 'single-choice' | 'multiple-choice';

/**
 * "static"  — original curated question from the app's JSON bank
 * "dump"    — sourced from a real exam dump / practice test import
 */
export type QuestionSource = 'static' | 'dump';

export interface Question {
  id: string;
  question: string;
  type: QuestionType;
  options: string[];
  /** Single-choice: index of the one correct answer */
  correctAnswer: number;
  /** Multiple-choice: sorted array of correct option indices */
  correctAnswers?: number[];
  explanation: string;
  topic: string;
  /** Optional scenario / case study paragraph shown above the question */
  scenario?: string;
  /** Origin of the question — displayed to the user as a badge */
  source?: QuestionSource;
}

export interface QuestionBank {
  certificationId: string;
  questions: Question[];
}

// Made with Bob
