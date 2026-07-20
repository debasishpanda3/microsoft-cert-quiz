'use client';

import { useState, useEffect } from 'react';
import { Question } from '@/types';
import QuizShell from '@/components/QuizShell';
import questionsData from '@/data/az-102-questions.json';
import { shuffleArray } from '@/lib/utils';

export default function AZ102QuizPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [startTime, setStartTime] = useState(0);

  useEffect(() => {
    setQuestions(shuffleArray(questionsData.questions as Question[]));
    setStartTime(Date.now());
  }, []);

  if (!questions.length) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#107c10] border-t-transparent" />
      </div>
    );
  }

  return (
    <QuizShell
      certId="az-102"
      certLabel="AZ-102"
      certSubtitle="Microsoft Azure Administrator"
      questions={questions}
      startTime={startTime}
    />
  );
}

// Made with Bob
