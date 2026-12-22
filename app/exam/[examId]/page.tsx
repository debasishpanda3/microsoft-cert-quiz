'use client';

/**
 * app/exam/[examId]/page.tsx
 *
 * Generic quiz route (/exam/<id>) that serves any exam in the registry.
 * UI states, in order:
 *   1. Not-found screen  — unknown examId, with a link back to the catalogue
 *   2. Loading spinner   — questions are shuffled client-side after mount
 *   3. <QuizShell />     — the actual quiz experience
 */
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Question } from '@/types';
import QuizShell from '@/components/quiz/QuizShell';
import { getExamById } from '@/lib/exam-registry';
import { loadExamQuestions } from '@/lib/exam-question-loaders';
import { shuffleArray } from '@/lib/utils';
import { ArrowLeft, BookOpen, AlertCircle } from 'lucide-react';

export default function DynamicExamPage() {
  const params = useParams();
  const router = useRouter();
  const examId = typeof params?.examId === 'string' ? params.examId : '';

  const [questions, setQuestions] = useState<Question[]>([]);
  const [startTime, setStartTime] = useState(0);

  const exam = getExamById(examId);

  // Each exam's question bank is its own chunk, fetched only when that quiz opens.
  useEffect(() => {
    if (!exam) return;
    let cancelled = false;
    loadExamQuestions(exam.id).then((loaded) => {
      if (cancelled || loaded.length === 0) return;
      setQuestions(shuffleArray(loaded));
      setStartTime(Date.now());
    });
    return () => {
      cancelled = true;
    };
  }, [exam]);

  // State 1: unknown exam id → centred error message + CTA back to the home page
  if (!exam) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <AlertCircle className="h-12 w-12 text-blue-400 mb-4" />
        <h1 className="text-2xl font-bold text-white mb-2">Exam Not Found</h1>
        <p className="text-sm text-slate-400 max-w-md mb-6">
          We couldn&apos;t find an exam matching &ldquo;{examId}&rdquo;. Choose from our 52 available certifications.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 text-sm font-bold transition-all"
        >
          <ArrowLeft className="h-4 w-4" /> Browse All 52 Exams
        </Link>
      </div>
    );
  }

  // State 2: waiting for the shuffle effect → spinner + label
  if (!questions.length) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
          <span className="text-xs text-slate-400 font-medium">Preparing {exam.code} Quiz...</span>
        </div>
      </div>
    );
  }

  // State 3: ready → hand off to the shared quiz UI
  return (
    <QuizShell
      certId={exam.id}
      certLabel={exam.code}
      certSubtitle={exam.title}
      questions={questions}
      startTime={startTime}
    />
  );
}
