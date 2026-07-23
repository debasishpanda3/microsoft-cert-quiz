'use client';

import { useState, useEffect } from 'react';
import { Question } from '@/types';
import QuizShell from '@/components/QuizShell';
import questionsData from '@/data/gh-600-questions.json';
import { shuffleArray } from '@/lib/utils';

export default function GH600QuizPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [startTime, setStartTime] = useState(0);

  useEffect(() => {
    setQuestions(shuffleArray(questionsData.questions as Question[]));
    setStartTime(Date.now());
  }, []);

  if (!questions.length) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#ef4444] border-t-transparent" />
      </div>
    );
  }

  return (
    <QuizShell
      certId="gh-600"
      certLabel="GH-600"
      certSubtitle="GitHub Advanced Security"
      questions={questions}
      startTime={startTime}
    />
  );
}

// Made with Bob
