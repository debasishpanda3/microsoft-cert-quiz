'use client';

import { useState, useEffect } from 'react';
import { Question } from '@/types';
import QuizShell from '@/components/QuizShell';
import questionsData from '@/data/az-204-questions.json';
import { shuffleArray } from '@/lib/utils';

export default function AZ204QuizPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [startTime, setStartTime] = useState(0);

  useEffect(() => {
    setQuestions(shuffleArray(questionsData.questions as Question[]));
    setStartTime(Date.now());
  }, []);

  if (!questions.length) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#ca5010] border-t-transparent" />
      </div>
    );
  }

  return (
    <QuizShell
      certId="az-204"
      certLabel="AZ-204"
      certSubtitle="Developing Solutions for Microsoft Azure"
      questions={questions}
      startTime={startTime}
    />
  );
}

// Made with Bob
