import { describe, it, expect } from 'vitest';
import { cn, formatTime, generateId, shuffleArray } from '../utils';

describe('cn', () => {
  it('merges class strings', () => {
    expect(cn('a', 'b')).toBe('a b');
  });

  it('deduplicates conflicting Tailwind classes — last wins', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
  });

  it('handles conditional falsy values', () => {
    expect(cn('base', false && 'skip', undefined, null, 'end')).toBe('base end');
  });
});

describe('formatTime', () => {
  it('formats 0 as 00:00', () => {
    expect(formatTime(0)).toBe('00:00');
  });

  it('formats 90 seconds as 01:30', () => {
    expect(formatTime(90)).toBe('01:30');
  });

  it('formats exactly 1 hour as 60:00', () => {
    expect(formatTime(3600)).toBe('60:00');
  });

  it('pads single-digit minutes and seconds', () => {
    expect(formatTime(65)).toBe('01:05');
  });
});

describe('generateId', () => {
  it('returns a non-empty string', () => {
    expect(typeof generateId()).toBe('string');
    expect(generateId().length).toBeGreaterThan(0);
  });

  it('produces unique IDs on repeated calls', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateId()));
    expect(ids.size).toBe(100);
  });
});

describe('shuffleArray', () => {
  it('returns an array with the same length', () => {
    const arr = [1, 2, 3, 4, 5];
    expect(shuffleArray(arr).length).toBe(arr.length);
  });

  it('contains all the original elements', () => {
    const arr = [1, 2, 3, 4, 5];
    expect(shuffleArray(arr).sort()).toEqual([...arr].sort());
  });

  it('does not mutate the original array', () => {
    const arr = [1, 2, 3];
    const original = [...arr];
    shuffleArray(arr);
    expect(arr).toEqual(original);
  });

  it('handles an empty array', () => {
    expect(shuffleArray([])).toEqual([]);
  });

  it('handles a single-element array', () => {
    expect(shuffleArray([42])).toEqual([42]);
  });
});
