'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { HOME_IMAGES } from './home-data';

const SEEN_KEY = 'certquiz-intro-seen';
const REPLAY_EVENT = 'certquiz:replay-intro';

/**
 * Replay the intro. Called when the header logo is clicked: clears the
 * "seen" flag (so the splash plays after navigating to "/" from another page)
 * and notifies an already-mounted splash (when the user is already on "/").
 */
export function replayIntro() {
  sessionStorage.removeItem(SEEN_KEY);
  window.dispatchEvent(new Event(REPLAY_EVENT));
}

/** Title-card beats shown first, one per 0.65s, starting at 0.5s. */
const BEATS = ['Every certification.', 'Every question.', 'One shot.'];
const BEAT_START = 0.5;
const BEAT_LEN = 0.65;

/** Flash-cut montage: one exam per 0.26s, starting at 2.5s. */
const CUT_START = 2.5;
const CUT_LEN = 0.26;
const CUT_COUNT = 8;

export interface IntroExam {
  code: string;
  title: string;
  accentHex: string;
}

/**
 * Trailer-style opening: letterbox bars, title-card beats, a fast flash-cut
 * montage of exams, a white flash, then the logo slams in with an impact shake.
 * Timings are defined once in globals.css; the delays here must match its header comment.
 * Plays once per browser session.
 */
export function IntroSplash({ exams }: { exams: IntroExam[] }) {
  const [done, setDone] = useState(false);
  // Bumped on every replay: remounts the overlay so CSS animations restart from zero
  // and any earlier `display: none` (already seen / reduced motion) is discarded.
  const [run, setRun] = useState(0);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Restart the animation when replayIntro() is called while this component is mounted
  useEffect(() => {
    const replay = () => {
      setDone(false);
      setRun((r) => r + 1);
    };
    window.addEventListener(REPLAY_EVENT, replay);
    return () => window.removeEventListener(REPLAY_EVENT, replay);
  }, []);

  useEffect(() => {
    if (done) return;

    // Skip entirely if already played this session, or if the user prefers reduced motion.
    // Both cases bail out before locking scroll, so nothing needs releasing.
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || sessionStorage.getItem(SEEN_KEY)) {
      if (overlayRef.current) overlayRef.current.style.display = 'none';
      return;
    }

    // Lock scroll while playing. Cleanup runs when `done` flips to true
    // (skip button / animation end) and on unmount, so scroll is always restored.
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [done, run]);

  const finish = () => {
    sessionStorage.setItem(SEEN_KEY, '1');
    setDone(true);
  };

  if (done) return null;

  const cuts = Array.from({ length: CUT_COUNT }, (_, i) => exams[i % Math.max(exams.length, 1)]).filter(Boolean);

  return (
    <div
      key={run}
      ref={overlayRef}
      className="intro-overlay fixed inset-0 z-[100] overflow-hidden bg-black"
      role="presentation"
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) finish();
      }}
    >
      <div className="intro-stage absolute inset-0 flex items-center justify-center">
        {/* Title-card beats */}
        {BEATS.map((text, i) => (
          <p
            key={text}
            aria-hidden="true"
            className="intro-beat display-heading absolute px-6 text-center text-2xl font-black uppercase text-white sm:text-5xl"
            style={{ animationDelay: `${(BEAT_START + i * BEAT_LEN).toFixed(2)}s` }}
          >
            {text}
          </p>
        ))}

        {/* Flash-cut montage */}
        {cuts.map((exam, i) => (
          <div
            key={i}
            aria-hidden="true"
            className="intro-cut absolute inset-0 overflow-hidden"
            style={{ animationDelay: `${(CUT_START + i * CUT_LEN).toFixed(2)}s` }}
          >
            <div
              className="absolute inset-0"
              style={{ background: `radial-gradient(ellipse at 50% 40%, ${exam.accentHex}99 0%, #000 75%)` }}
            />
            <Image
              src={HOME_IMAGES[(i * 5 + 1) % HOME_IMAGES.length]}
              alt=""
              fill
              sizes="100vw"
              className="object-cover opacity-55 mix-blend-screen"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/70" />
            <div
              className="intro-cut-text absolute inset-0 flex flex-col items-center justify-center text-center"
              style={{ animationDelay: `${(CUT_START + i * CUT_LEN).toFixed(2)}s` }}
            >
              <span className="display-heading text-6xl font-black tracking-tight text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.35)] sm:text-9xl">
                {exam.code}
              </span>
              <span className="mt-2 max-w-[80%] truncate text-xs font-bold uppercase tracking-[0.35em] text-slate-300 sm:text-sm">
                {exam.title}
              </span>
            </div>
          </div>
        ))}

        {/* Light burst behind the logo */}
        <div
          aria-hidden="true"
          className="intro-burst absolute h-[60vmin] w-[60vmin] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(229,9,20,0.55) 35%, transparent 70%)' }}
        />

        {/* Logo slam */}
        <div className="intro-logo relative overflow-hidden bg-brand px-6 py-2 shadow-[0_0_100px_rgba(229,9,20,0.7)] sm:px-12 sm:py-4">
          <span className="display-heading block text-4xl font-black uppercase tracking-[0.08em] text-white sm:text-8xl">
            CertQuiz
          </span>
          <span className="intro-shine pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-white/70 blur-md" />
        </div>

        <p className="intro-tagline absolute bottom-[26%] text-xs font-bold uppercase text-slate-300 sm:text-sm">
          Practice Studios
        </p>
      </div>

      {/* White flash between montage and logo */}
      <div aria-hidden="true" className="intro-flash pointer-events-none absolute inset-0" />

      {/* Letterbox bars */}
      <div aria-hidden="true" className="intro-bar-top pointer-events-none absolute inset-x-0 top-0 h-[11vh] bg-black" />
      <div aria-hidden="true" className="intro-bar-bottom pointer-events-none absolute inset-x-0 bottom-0 h-[11vh] bg-black" />

      <button
        onClick={finish}
        className="absolute bottom-[13vh] right-6 z-10 rounded bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-200 ring-1 ring-white/20 transition hover:bg-white/20"
      >
        Skip intro
      </button>
    </div>
  );
}
