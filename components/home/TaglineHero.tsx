 /**
 * components/home/TaglineHero.tsx
 *
 * Homepage hero (Server Component). Centred layout, top to bottom:
 *   pill badge → "Ace All Your Certifications." headline (gradient on the last word)
 *   → supporting sentence → primary + secondary call-to-action buttons.
 * A soft blue/violet glow sits behind the text; the page background shows through.
 */
import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';

interface TaglineHeroProps {
  /** Total number of exams, shown in the badge. */
  examCount: number;
  /** Where "Start for Free" goes (a quiz route). */
  startHref: string;
}

export function TaglineHero({ examCount, startHref }: TaglineHeroProps) {
  return (
    <section className="relative isolate overflow-hidden bg-nf-bg px-[4%] pb-16 pt-20 text-center sm:pb-24 sm:pt-28">
      {/* Ambient glow behind the headline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 30%, rgba(99,102,241,0.22) 0%, transparent 70%), radial-gradient(ellipse 40% 35% at 80% 20%, rgba(56,189,248,0.12) 0%, transparent 70%)',
        }}
      />

      {/* Pill badge */}
      <div className="animate-fade-up mx-auto mb-8 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-950/30 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-blue-400 sm:text-xs">
        <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
        {examCount} exams · Cloud, AI &amp; Enterprise
      </div>

      {/* Headline — gradient on the final word */}
      <h1
        className="animate-fade-up display-heading mx-auto max-w-5xl text-5xl font-black leading-[1.02] text-white sm:text-7xl lg:text-8xl"
        style={{ animationDelay: '0.1s' }}
      >
        Ace All Your{' '}
        <span className="bg-gradient-to-r from-blue-500 via-violet-500 to-sky-400 bg-clip-text text-transparent">
          Certifications.
        </span>
      </h1>

      {/* Supporting copy */}
      <p
        className="animate-fade-up mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-xl"
        style={{ animationDelay: '0.2s' }}
      >
        Practice with exam-grade questions, study curated cheatsheets, and track your progress — all in one platform
        built for serious learners.
      </p>

      {/* Calls to action */}
      <div
        className="animate-fade-up mt-10 flex flex-wrap items-center justify-center gap-4"
        style={{ animationDelay: '0.3s' }}
      >
        <Link
          href={startHref}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-base font-bold text-white shadow-lg shadow-blue-600/40 transition hover:-translate-y-0.5 hover:bg-blue-500"
        >
          Start for Free <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/learn"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 px-7 py-3.5 text-base font-bold text-white transition hover:border-slate-600 hover:bg-slate-800"
        >
          <BookOpen className="h-4 w-4" /> View Cheatsheets
        </Link>
      </div>
    </section>
  );
}
