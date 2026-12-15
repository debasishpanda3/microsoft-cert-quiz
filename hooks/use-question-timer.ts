'use client';

/**
 * hooks/use-question-timer.ts
 *
 * Per-question countdown for the quiz "sprint" mode. Restarts from the full
 * duration whenever `resetKey` changes (i.e. a new question) and only ticks
 * while `running` is true. Uses a wall-clock deadline rather than counting
 * ticks, so it stays accurate when the browser throttles background tabs.
 * `remainingMs` updates every 100 ms to drive a smooth draining bar.
 */
import { useState, useEffect, useRef } from 'react';

interface QuestionTimerOptions {
  seconds: number;
  /** Changing this restarts the countdown (use the question id). */
  resetKey: string;
  /** Pauses the countdown when false (answered, login wall, not started). */
  running: boolean;
  /** Called once when the countdown reaches zero. */
  onExpire: () => void;
}

export function useQuestionTimer({ seconds, resetKey, running, onExpire }: QuestionTimerOptions) {
  const totalMs = seconds * 1000;
  // The reading is tagged with the key it belongs to, so a new key shows a full
  // bar immediately without resetting state inside an effect.
  const [reading, setReading] = useState({ key: resetKey, ms: totalMs });
  const onExpireRef = useRef(onExpire);

  // Always call the latest onExpire without restarting the interval
  useEffect(() => {
    onExpireRef.current = onExpire;
  });

  useEffect(() => {
    if (!running) return;

    const deadline = Date.now() + totalMs;

    const id = setInterval(() => {
      const left = Math.max(0, deadline - Date.now());
      setReading({ key: resetKey, ms: left });
      if (left === 0) {
        clearInterval(id);
        onExpireRef.current();
      }
    }, 100);

    return () => clearInterval(id);
  }, [resetKey, running, totalMs]);

  const remainingMs = reading.key === resetKey ? reading.ms : totalMs;
  return { remainingMs, totalMs };
}
