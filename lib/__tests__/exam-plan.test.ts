import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  daysUntil,
  buildRoadmap,
  saveExamPlan,
  getExamPlan,
  clearExamPlan,
  parseDate,
  MAX_WEEKS,
} from '../exam-plan';

// Wednesday 2026-01-14, midday local time
const NOW = new Date(2026, 0, 14, 12, 0, 0);
const TOPICS = ['Storage', 'Networking', 'Compute', 'Security', 'Databases'];

const store: Record<string, string> = {};

beforeEach(() => {
  for (const k of Object.keys(store)) delete store[k];
  Object.defineProperty(global, 'window', { value: global, writable: true });
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => { store[k] = v; },
    removeItem: (k: string) => { delete store[k]; },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('daysUntil', () => {
  it('counts whole calendar days regardless of the time of day', () => {
    expect(daysUntil('2026-01-14', NOW)).toBe(0);
    expect(daysUntil('2026-01-15', NOW)).toBe(1);
    expect(daysUntil('2026-02-14', NOW)).toBe(31);
    expect(daysUntil('2026-01-13', NOW)).toBe(-1);
  });

  it('returns null for malformed or impossible dates', () => {
    expect(daysUntil('', NOW)).toBeNull();
    expect(daysUntil('14/01/2026', NOW)).toBeNull();
    expect(daysUntil('2026-02-30', NOW)).toBeNull();
    expect(parseDate('2026-13-01')).toBeNull();
  });
});

describe('buildRoadmap', () => {
  it('returns [] for past, same-day, invalid dates or no topics', () => {
    expect(buildRoadmap(TOPICS, '2026-01-14', 5, NOW)).toEqual([]);
    expect(buildRoadmap(TOPICS, '2026-01-01', 5, NOW)).toEqual([]);
    expect(buildRoadmap(TOPICS, 'nope', 5, NOW)).toEqual([]);
    expect(buildRoadmap([], '2026-03-01', 5, NOW)).toEqual([]);
  });

  it('spans one week per 7 days and ends with a review week from 3 weeks out', () => {
    const plan = buildRoadmap(TOPICS, '2026-02-11', 6, NOW); // 28 days = 4 weeks
    expect(plan).toHaveLength(4);
    expect(plan.map((w) => w.week)).toEqual([1, 2, 3, 4]);
    expect(plan.slice(0, 3).every((w) => w.kind === 'study')).toBe(true);
    expect(plan[3].kind).toBe('review');
    expect(plan[3].topics).toEqual([]);
  });

  it('covers every topic exactly once when study weeks do not exceed topics', () => {
    const plan = buildRoadmap(TOPICS, '2026-02-11', 6, NOW);
    const covered = plan.flatMap((w) => w.topics);
    expect(covered.sort()).toEqual([...TOPICS].sort());
  });

  it('packs all topics into one week when the exam is under a week away', () => {
    const plan = buildRoadmap(TOPICS, '2026-01-18', 10, NOW);
    expect(plan).toHaveLength(1);
    expect(plan[0].kind).toBe('study');
    expect(plan[0].topics).toEqual(TOPICS);
  });

  it('gives every study week at least one topic, repeating focus on long runways', () => {
    const plan = buildRoadmap(['Only topic', 'Second'], '2026-04-15', 4, NOW); // 13 weeks
    const study = plan.filter((w) => w.kind === 'study');
    expect(study.every((w) => w.topics.length >= 1)).toBe(true);
    expect(new Set(study.flatMap((w) => w.topics))).toEqual(new Set(['Only topic', 'Second']));
  });

  it('starts week 1 today and each later week 7 days after', () => {
    const plan = buildRoadmap(TOPICS, '2026-02-11', 6, NOW);
    expect(plan.map((w) => w.startDate)).toEqual(['2026-01-14', '2026-01-21', '2026-01-28', '2026-02-04']);
  });

  it('clamps hours per week and caps the roadmap length', () => {
    expect(buildRoadmap(TOPICS, '2026-02-11', 500, NOW)[0].hours).toBe(40);
    expect(buildRoadmap(TOPICS, '2026-02-11', 0, NOW)[0].hours).toBe(1);
    expect(buildRoadmap(TOPICS, '2030-01-01', 5, NOW)).toHaveLength(MAX_WEEKS);
  });
});

describe('plan storage', () => {
  it('saves, reads back and clears a plan per exam', () => {
    expect(saveExamPlan('az-104', '2026-03-01', 6, NOW).ok).toBe(true);
    expect(saveExamPlan('aws-saa-c03', '2026-04-01', 4, NOW).ok).toBe(true);
    expect(getExamPlan('az-104')).toEqual({ examDate: '2026-03-01', hoursPerWeek: 6 });
    clearExamPlan('az-104');
    expect(getExamPlan('az-104')).toBeNull();
    expect(getExamPlan('aws-saa-c03')?.hoursPerWeek).toBe(4);
  });

  it('rejects invalid, same-day and past dates and out-of-range hours', () => {
    expect(saveExamPlan('az-104', 'bad', 6, NOW).ok).toBe(false);
    expect(saveExamPlan('az-104', '2026-01-14', 6, NOW).ok).toBe(false);
    expect(saveExamPlan('az-104', '2026-01-01', 6, NOW).ok).toBe(false);
    expect(saveExamPlan('az-104', '2026-03-01', 0, NOW).ok).toBe(false);
    expect(saveExamPlan('az-104', '2026-03-01', 41, NOW).ok).toBe(false);
    expect(getExamPlan('az-104')).toBeNull();
  });

  it('returns null when storage holds corrupt JSON', () => {
    store['certquiz-exam-plans'] = 'not-json{{{';
    expect(getExamPlan('az-104')).toBeNull();
  });
});
