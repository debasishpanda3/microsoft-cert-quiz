import { describe, it, expect } from 'vitest';
import { searchExams } from '../exam-search';

const codes = (q: string) => searchExams(q).map((r) => r.exam.code);

describe('searchExams', () => {
  it('returns [] for empty or too-short queries', () => {
    expect(searchExams('')).toEqual([]);
    expect(searchExams('a')).toEqual([]);
    expect(searchExams('   ')).toEqual([]);
  });

  it('finds an exam by code regardless of punctuation and spacing', () => {
    expect(codes('az-104')[0]).toBe('AZ-104');
    expect(codes('az104')[0]).toBe('AZ-104');
    expect(codes('AZ 104')[0]).toBe('AZ-104');
  });

  it('ranks an exact code match first', () => {
    expect(codes('gh-900')[0]).toBe('GH-900');
  });

  it('finds exams by vendor / category words', () => {
    expect(codes('aws')).toContain('AWS SAA-C03');
    expect(codes('comptia')).toContain('CompTIA Security+');
    expect(codes('google cloud')).toContain('Google ACE');
  });

  it('narrows results as more words are added', () => {
    const narrow = searchExams('aws architect');
    expect(narrow.length).toBeLessThanOrEqual(searchExams('aws').length);
    expect(narrow[0].exam.code).toBe('AWS SAA-C03');
  });

  it('respects the limit', () => {
    expect(searchExams('azure', 3).length).toBeLessThanOrEqual(3);
  });

  it('returns [] when nothing matches', () => {
    expect(searchExams('zzzzqqqq')).toEqual([]);
  });
});
