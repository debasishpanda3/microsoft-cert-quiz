/**
 * components/home/ContentRow.tsx
 *
 * One category section: a heading and a compact grid of exam cards. All the key facts
 * (code, title, question count, duration, level) are always visible — no hover needed.
 */
import Link from 'next/link';
import { ExamVendorIcon } from '@/components/ui/VendorLogos';
import type { ExamCardData } from './home-data';

function ExamCard({ exam }: { exam: ExamCardData }) {
  return (
    <div
      className="flex flex-col gap-3 rounded-lg border border-l-4 border-white/10 bg-nf-surface p-4 transition hover:border-white/25 hover:bg-nf-elevated"
      style={{ borderLeftColor: exam.accentHex }}
    >
      <div>
        <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-400">
          <ExamVendorIcon category={exam.category} title={exam.title} className="h-3.5 w-3.5" />
          <span className="truncate">{exam.code}</span>
        </div>
        <h3 className="line-clamp-2 text-sm font-bold leading-snug text-white">{exam.title}</h3>
      </div>

      <p className="text-xs text-slate-400">
        {exam.questionCount} questions · {exam.durationMinutes} min · {exam.level}
      </p>

      <div className="mt-auto flex items-center gap-3">
        <Link
          href={exam.quizHref}
          aria-label={`Practice ${exam.title}`}
          title={`Start the ${exam.code} practice quiz`}
          className="rounded bg-blue-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-blue-500"
        >
          Practice
        </Link>
        <Link
          href={exam.learnHref}
          aria-label={`Study notes for ${exam.title}`}
          title={`Cheatsheet notes for ${exam.code}`}
          className="text-xs font-medium text-slate-400 transition hover:text-white"
        >
          Notes
        </Link>
        <Link
          href={`/plan/${exam.id}`}
          aria-label={`Study plan and countdown for ${exam.title}`}
          title={`Set an exam date and get a ${exam.code} study roadmap`}
          className="text-xs font-medium text-slate-400 transition hover:text-white"
        >
          Plan
        </Link>
      </div>
    </div>
  );
}

export function ContentRow({ title, exams }: { title: string; exams: ExamCardData[] }) {
  if (exams.length === 0) return null;

  return (
    <section className="px-[4%] py-4">
      <h2 className="mb-3 flex items-baseline gap-2 text-lg font-bold text-slate-100">
        {title}
        <span className="text-xs font-medium text-slate-500">{exams.length}</span>
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {exams.map((exam) => (
          <ExamCard key={exam.id} exam={exam} />
        ))}
      </div>
    </section>
  );
}
