/**
 * components/home/TaglineHero.tsx
 *
 * Compact homepage hero (Server Component): headline, one supporting line, two buttons.
 */
import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';

interface TaglineHeroProps {
  /** Total number of exams, shown in the supporting line. */
  examCount: number;
  /** Where "Start practicing" goes (a quiz route). */
  startHref: string;
}

export function TaglineHero({ examCount, startHref }: TaglineHeroProps) {
  return (
    <section className="px-[4%] pb-6 pt-10 text-center sm:pt-14">
      <h1 className="mx-auto max-w-3xl text-3xl font-black leading-tight text-white sm:text-5xl">
        Ace all your <span className="text-blue-400">certifications</span>
      </h1>
      <p className="mx-auto mt-3 max-w-xl text-sm text-slate-400 sm:text-base">
        {examCount} exams with practice questions, cheatsheets and progress tracking.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href={startHref}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-500"
        >
          Start practicing <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/learn"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
        >
          <BookOpen className="h-4 w-4" /> Cheatsheets
        </Link>
      </div>
    </section>
  );
}
