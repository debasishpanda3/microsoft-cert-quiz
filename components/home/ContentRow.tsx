'use client';

/**
 * components/home/ContentRow.tsx
 *
 * Horizontally scrolling carousel row of exam cards. Each card shows stacked cards behind
 * it, an always-visible label and a hover details panel.
 */
import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Play, BookOpen } from 'lucide-react';
import { ExamVendorIcon } from '@/components/ui/VendorLogos';
import { imageFor, type ExamCardData } from './home-data';

function ExamPosterCard({
  exam,
  index,
  peek,
  dealt,
}: {
  exam: ExamCardData;
  index: number;
  /** The next two exams in the row; their accent colours form the cards stacked behind. */
  peek: ExamCardData[];
  dealt: boolean;
}) {
  return (
    <div
      className={`stack-card group aspect-video w-[220px] shrink-0 snap-start sm:w-[260px] lg:w-[300px] ${
        dealt ? 'animate-deal' : ''
      }`}
      style={{ '--i': Math.min(index, 8) } as React.CSSProperties}
    >
      {/* Cards stacked behind the front one */}
      {peek.slice(0, 2).map((p, layer) => (
        <div
          key={p.id}
          aria-hidden="true"
          className={`stack-layer ${layer === 0 ? 'stack-layer-1' : 'stack-layer-2'}`}
          style={{ background: `linear-gradient(135deg, ${p.accentHex}cc, #1c1c1c 85%)` }}
        />
      ))}

      <div className="relative h-full w-full overflow-hidden rounded-md bg-nf-line shadow-xl shadow-black/60">
      <div
        className="absolute inset-0"
        style={{ background: `linear-gradient(135deg, ${exam.accentHex}88, #141414 80%)` }}
      />
      <Image
        src={imageFor(exam.id)}
        alt=""
        fill
        sizes="(min-width: 1024px) 300px, (min-width: 640px) 260px, 220px"
        className="object-cover opacity-60 transition-opacity duration-300 group-hover:opacity-90"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent" />

      {/* Always-visible label */}
      <div className="absolute inset-x-0 bottom-0 p-3 transition-opacity duration-200 group-hover:opacity-0 group-focus-within:opacity-0">
        <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-300">
          <ExamVendorIcon category={exam.category} title={exam.title} className="h-3.5 w-3.5" />
          <span className="truncate">{exam.code}</span>
        </div>
        <h3 className="line-clamp-2 text-sm font-bold leading-tight text-white">{exam.title}</h3>
      </div>

      {/* Hover details panel */}
      <div className="absolute inset-0 flex flex-col justify-end gap-2 bg-black/70 p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
        <h3 className="line-clamp-2 text-sm font-bold leading-tight text-white">{exam.title}</h3>
        <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-300">
          <span className="text-emerald-400">{exam.questionCount} Qs</span>
          <span className="text-slate-500">•</span>
          <span>{exam.durationMinutes}m</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {exam.topics.slice(0, 2).map((topic) => (
            <span key={topic} className="truncate rounded-sm bg-white/10 px-1.5 py-0.5 text-[10px] text-slate-200">
              {topic}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={exam.quizHref}
            aria-label={`Practice ${exam.title}`}
            className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded bg-white text-xs font-bold text-black transition hover:bg-white/80"
          >
            <Play className="h-3.5 w-3.5 fill-current" /> Play
          </Link>
          <Link
            href={exam.learnHref}
            aria-label={`Study notes for ${exam.title}`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/50 bg-black/40 text-white transition hover:border-white"
          >
            <BookOpen className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
      </div>
    </div>
  );
}

export function ContentRow({ title, exams }: { title: string; exams: ExamCardData[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  if (exams.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      className={`group/row relative px-[4%] ${visible ? 'animate-fade-up' : 'opacity-0'}`}
    >
      <h2 className="mb-1 flex items-baseline gap-2 text-base font-bold text-slate-100 sm:text-xl">
        {title}
        <span className="text-xs font-medium text-slate-500 opacity-0 transition-opacity group-hover/row:opacity-100">
          {exams.length} titles
        </span>
      </h2>

      <div className="relative">
        <button
          onClick={() => scrollBy(-1)}
          aria-label={`Scroll ${title} left`}
          className="absolute -left-[4%] top-0 z-40 hidden h-full w-[4%] min-w-10 items-center justify-center bg-black/50 text-white opacity-0 transition-opacity hover:bg-black/70 group-hover/row:opacity-100 md:flex"
        >
          <ChevronLeft className="h-8 w-8" />
        </button>

        {/* Vertical padding leaves room for the hover scale without clipping */}
        <div
          ref={trackRef}
          className="no-scrollbar -my-8 flex snap-x gap-5 overflow-x-auto scroll-smooth px-5 py-10"
        >
          {exams.map((exam, i) => (
            <ExamPosterCard
              key={exam.id}
              exam={exam}
              index={i}
              peek={[exams[(i + 1) % exams.length], exams[(i + 2) % exams.length]].filter(
                (p) => p.id !== exam.id
              )}
              dealt={visible}
            />
          ))}
        </div>

        <button
          onClick={() => scrollBy(1)}
          aria-label={`Scroll ${title} right`}
          className="absolute -right-[4%] top-0 z-40 hidden h-full w-[4%] min-w-10 items-center justify-center bg-black/50 text-white opacity-0 transition-opacity hover:bg-black/70 group-hover/row:opacity-100 md:flex"
        >
          <ChevronRight className="h-8 w-8" />
        </button>
      </div>
    </section>
  );
}
