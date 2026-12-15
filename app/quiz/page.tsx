'use client';

/**
 * app/quiz/page.tsx
 *
 * AZ-900 quiz route (/quiz). Loads the static question bank, shuffles it on the
 * client, then renders the shared <QuizShell /> UI.
 */
import { useState, useEffect } from 'react';
import { Question } from '@/types';
import QuizShell from '@/components/quiz/QuizShell';
import questionsData from '@/data/microsoft/foundational/az-900-questions.json';
import { shuffleArray } from '@/lib/utils';

export default function QuizPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [startTime, setStartTime] = useState(0);

  useEffect(() => {
    setQuestions(shuffleArray(questionsData.questions as Question[]));
    setStartTime(Date.now());
  }, []);

  // Loading state: Azure-blue spinner until the shuffle effect has run
  if (!questions.length) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#0078d4] border-t-transparent" />
      </div>
    );
  }

  return (
    <QuizShell
      certId="az-900"
      certLabel="AZ-900"
      certSubtitle="Microsoft Azure Fundamentals"
      questions={questions}
      startTime={startTime}
    />
  );
}

// Made with Bob
