import { describe, it, expect } from 'vitest';
import { xpForAttempt, levelFromXp, computeStreak, qualifyingBadges, readiness, utcDay } from '../gamification';

describe('xpForAttempt', () => {
  it('awards 50 + score, plus 50 for a pass', () => {
    expect(xpForAttempt(0)).toBe(50);
    expect(xpForAttempt(69)).toBe(119);
    expect(xpForAttempt(70)).toBe(170);
    expect(xpForAttempt(100)).toBe(200);
  });
});

describe('levelFromXp', () => {
  it('needs level * 200 xp per level', () => {
    expect(levelFromXp(0)).toMatchObject({ level: 1, currentXp: 0, nextLevelXp: 200, progress: 0 });
    expect(levelFromXp(199).level).toBe(1);
    expect(levelFromXp(200)).toMatchObject({ level: 2, currentXp: 0, nextLevelXp: 400 });
    expect(levelFromXp(600)).toMatchObject({ level: 3, currentXp: 0, nextLevelXp: 600 });
    expect(levelFromXp(1200).level).toBe(4);
    expect(levelFromXp(2000).level).toBe(5);
  });
  it('clamps negative xp', () => {
    expect(levelFromXp(-5).level).toBe(1);
  });
});

describe('computeStreak', () => {
  it('counts consecutive days ending today', () => {
    expect(computeStreak(['2026-03-10', '2026-03-09', '2026-03-08'], '2026-03-10')).toBe(3);
  });
  it('keeps a streak alive that ended yesterday', () => {
    expect(computeStreak(['2026-03-09', '2026-03-08'], '2026-03-10')).toBe(2);
  });
  it('resets after a missed day', () => {
    expect(computeStreak(['2026-03-08', '2026-03-07'], '2026-03-10')).toBe(0);
  });
  it('is not fooled by gaps, duplicates or month boundaries', () => {
    expect(computeStreak(['2026-03-01', '2026-02-28', '2026-02-26'], '2026-03-01')).toBe(2);
    expect(computeStreak(['2026-03-10', '2026-03-10'], '2026-03-10')).toBe(1);
    expect(computeStreak([], '2026-03-10')).toBe(0);
  });
});

describe('qualifyingBadges', () => {
  const base = { examId: 'az-900', score: 50, totalAttempts: 1, streak: 1, level: 1 };
  it('awards first_quiz on any attempt', () => {
    expect(qualifyingBadges(base)).toEqual(['first_quiz']);
  });
  it('awards score, streak, exam-family and level badges', () => {
    expect(qualifyingBadges({ ...base, score: 100 })).toContain('perfect_score');
    expect(qualifyingBadges({ ...base, streak: 7 })).toEqual(expect.arrayContaining(['streak_3', 'streak_7']));
    expect(qualifyingBadges({ ...base, examId: 'anthropic-mcp-spec' })).toContain('anthropic_scholar');
    expect(qualifyingBadges({ ...base, examId: 'ai-102' })).toContain('azure_ai_pioneer');
    expect(qualifyingBadges({ ...base, examId: 'dp-100' })).toContain('azure_ai_pioneer');
    expect(qualifyingBadges({ ...base, level: 5 })).toContain('level_5');
  });
});

describe('readiness', () => {
  it('is 60% best + 40% latest', () => {
    expect(readiness(0, 0, 0)).toEqual({ percentage: 0, status: 'Not Started' });
    expect(readiness(2, 90, 70)).toEqual({ percentage: 82, status: 'Ready' });
    expect(readiness(1, 50, 50)).toEqual({ percentage: 50, status: 'In Progress' });
  });
});

describe('utcDay', () => {
  it('formats the UTC calendar day', () => {
    expect(utcDay(new Date('2026-03-10T23:59:59Z'))).toBe('2026-03-10');
  });
});
