'use client';

/**
 * components/home/HeroBillboard.tsx
 *
 * Homepage hero billboard. Cross-fading backdrop slides for featured exams, Netflix-style
 * vignettes, title/CTA content and slide indicators with progress.
 */
import React, { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Play, Info, Clock, ListChecks } from 'lucide-react';
import { ExamVendorIcon } from '@/components/ui/VendorLogos';
import { imageFor, type ExamCardData } from './home-data';

const SLIDE_MS = 8000;

export function HeroBillboard({ exams }: { exams: ExamCardData[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const next = useCallback(() => setActive((i) => (i + 1) % exams.length), [exams.length]);

  useEffect(() => {
    if (paused || exams.length < 2) return;
    const t = setTimeout(next, SLIDE_MS);
    return () => clearTimeout(t);
  }, [active, paused, next, exams.length]);

  if (exams.length === 0) return null;
  const current = exams[active];

  return (
    <section
      className="relative h-[72vh] min-h-[480px] max-h-[760px] w-full overflow-hidden bg-nf-bg"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured certifications"
    >
      {/* Backdrop slides (cross-fade) */}
      {exams.map((exam, i) => (
        <div
          key={exam.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            i === active ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden={i !== active}
        >
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse at 70% 30%, ${exam.accentHex}55 0%, #141414 70%)`,
            }}
          />
          <Image
            src={imageFor(exam.id)}
            alt=""
            fill
            sizes="100vw"
            fetchPriority={i === 0 ? 'high' : 'auto'}
            loading={i === 0 ? 'eager' : 'lazy'}
            className={`object-cover object-center ${i === active ? 'animate-ken-burns' : ''}`}
          />
        </div>
      ))}

      {/* Netflix-style vignettes */}
      <div className="absolute inset-0 bg-gradient-to-r from-nf-bg via-nf-bg/70 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-nf-bg to-transparent" />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/60 to-transparent" />

      {/* Content */}
      <div className="relative z-10 flex h-full items-center px-[4%] pb-24">
        <div key={current.id} className="max-w-xl">
          <div
            className="animate-fade-up mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-slate-200"
            style={{ animationDelay: '0.05s' }}
          >
            <span className="flex h-6 w-6 items-center justify-center rounded bg-black/50 ring-1 ring-white/10">
              <ExamVendorIcon category={current.category} title={current.title} className="h-4 w-4" />
            </span>
            <span>{current.category}</span>
          </div>

          <h1
            className="animate-fade-up display-heading text-4xl font-black leading-[1.05] text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)] sm:text-5xl lg:text-6xl"
            style={{ animationDelay: '0.15s' }}
          >
            {current.title}
          </h1>

          <div
            className="animate-fade-up mt-4 flex flex-wrap items-center gap-3 text-sm font-semibold"
            style={{ animationDelay: '0.25s' }}
          >
            <span className="text-emerald-400">{current.level}</span>
            <span className="flex items-center gap-1 text-slate-300">
              <ListChecks className="h-4 w-4" /> {current.questionCount} questions
            </span>
            <span className="flex items-center gap-1 text-slate-300">
              <Clock className="h-4 w-4" /> {current.durationMinutes} min
            </span>
          </div>

          <p
            className="animate-fade-up mt-4 line-clamp-3 text-sm leading-relaxed text-slate-200 drop-shadow-md sm:text-base"
            style={{ animationDelay: '0.35s' }}
          >
            {current.description}
          </p>

          <div
            className="animate-fade-up mt-6 flex flex-wrap items-center gap-3"
            style={{ animationDelay: '0.45s' }}
          >
            <Link
              href={current.quizHref}
              className="flex items-center gap-2 rounded bg-white px-6 py-2.5 text-sm font-bold text-black transition hover:bg-white/75 sm:text-base"
            >
              <Play className="h-5 w-5 fill-current" />
              Start Practice
            </Link>
            <Link
              href={current.learnHref}
              className="flex items-center gap-2 rounded bg-slate-500/50 px-6 py-2.5 text-sm font-bold text-white backdrop-blur transition hover:bg-slate-500/35 sm:text-base"
            >
              <Info className="h-5 w-5" />
              More Info
            </Link>
          </div>
        </div>
      </div>

      {/* Slide indicators with progress */}
      {exams.length > 1 && (
        <div className="absolute bottom-28 right-[4%] z-20 flex items-center gap-2 sm:bottom-32">
          {exams.map((exam, i) => (
            <button
              key={exam.id}
              onClick={() => setActive(i)}
              aria-label={`Show ${exam.title}`}
              aria-current={i === active}
              className="group relative h-1 w-8 overflow-hidden rounded-full bg-white/25 sm:w-12"
            >
              {i < active && <span className="absolute inset-0 bg-white/80" />}
              {i === active && (
                <span
                  key={`${active}-${paused}`}
                  className={`absolute inset-0 bg-brand ${paused ? '' : 'animate-progress'}`}
                  style={paused ? { transform: 'scaleX(1)' } : { animationDuration: `${SLIDE_MS}ms` }}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
