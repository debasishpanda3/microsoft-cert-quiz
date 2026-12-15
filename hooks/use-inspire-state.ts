/**
 * hooks/use-inspire-state.ts
 *
 * Per-device state for the Inspire feed, kept in localStorage under `certquiz_inspire`:
 *   - liked card ids
 *   - saved card ids
 *   - daily visit streak (consecutive days the user opened /inspire)
 *
 * Built on useSyncExternalStore so the server render and first client render
 * agree (empty state), and all components stay in sync when state changes.
 */

'use client';

import { useCallback, useEffect, useSyncExternalStore } from 'react';

const KEY = 'certquiz_inspire';

interface InspireState {
  liked: string[];
  saved: string[];
  streak: number;
  /** Local date (YYYY-MM-DD) of the last visit counted toward the streak */
  lastVisit: string;
}

const EMPTY: InspireState = { liked: [], saved: [], streak: 0, lastVisit: '' };

const listeners = new Set<() => void>();
// Cache the parsed snapshot by raw string so getSnapshot returns a stable reference
let cachedRaw: string | null | undefined;
let cachedState: InspireState = EMPTY;

function readState(): InspireState {
  const raw = localStorage.getItem(KEY);
  if (raw === cachedRaw) return cachedState;
  cachedRaw = raw;
  try {
    cachedState = raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<InspireState>) } : EMPTY;
  } catch {
    cachedState = EMPTY;
  }
  return cachedState;
}

function writeState(next: InspireState) {
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function localDate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function useInspireState() {
  const state = useSyncExternalStore(subscribe, readState, () => EMPTY);

  // Count today's visit toward the streak (once per day)
  useEffect(() => {
    const current = readState();
    const today = localDate(new Date());
    if (current.lastVisit === today) return;
    const yesterday = localDate(new Date(Date.now() - 24 * 60 * 60 * 1000));
    writeState({
      ...current,
      streak: current.lastVisit === yesterday ? current.streak + 1 : 1,
      lastVisit: today,
    });
  }, []);

  const toggle = useCallback((field: 'liked' | 'saved', id: string) => {
    const current = readState();
    const list = current[field];
    writeState({
      ...current,
      [field]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
    });
  }, []);

  /** Like without un-liking — used by double-tap so a second tap never removes the heart */
  const like = useCallback((id: string) => {
    const current = readState();
    if (!current.liked.includes(id)) writeState({ ...current, liked: [...current.liked, id] });
  }, []);

  return {
    liked: state.liked,
    saved: state.saved,
    streak: state.streak,
    toggleLike: (id: string) => toggle('liked', id),
    toggleSave: (id: string) => toggle('saved', id),
    like,
  };
}
