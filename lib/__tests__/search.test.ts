import { describe, it, expect } from 'vitest';
import { search, findBestModule, mergeLearnResults } from '../search';
import type { MSLearnModule } from '../ms-learn-client';

// ─── search() ────────────────────────────────────────────────────────────────

describe('search', () => {
  it('returns [] for an empty query', () => {
    expect(search('')).toEqual([]);
  });

  it('returns [] for a single-character query', () => {
    expect(search('a')).toEqual([]);
  });

  it('returns results for a known topic keyword', () => {
    const results = search('IaaS');
    expect(results.length).toBeGreaterThan(0);
  });

  it('returns results sorted by score descending', () => {
    const results = search('azure virtual machine');
    for (let i = 1; i < results.length; i++) {
      expect(results[i - 1].score).toBeGreaterThanOrEqual(results[i].score);
    }
  });

  it('caps results at the default limit of 20', () => {
    const results = search('azure');
    expect(results.length).toBeLessThanOrEqual(20);
  });

  it('respects a custom limit', () => {
    const results = search('azure', 5);
    expect(results.length).toBeLessThanOrEqual(5);
  });

  it('returns question results with the correct shape', () => {
    const results = search('IaaS PaaS SaaS');
    const questions = results.filter((r) => r.kind === 'question');
    expect(questions.length).toBeGreaterThan(0);
    for (const q of questions) {
      expect(q).toHaveProperty('id');
      expect(q).toHaveProperty('question');
      expect(q).toHaveProperty('options');
      expect(q).toHaveProperty('explanation');
      expect(q).toHaveProperty('quizHref');
    }
  });

  it('returns article results with the correct shape', () => {
    const results = search('shared responsibility');
    const articles = results.filter((r) => r.kind === 'article');
    if (articles.length > 0) {
      expect(articles[0]).toHaveProperty('title');
      expect(articles[0]).toHaveProperty('learnUrl');
    }
  });
});

// ─── findBestModule() ─────────────────────────────────────────────────────────

const mockModule = (id: string, title: string, topic: string, tags: string[]): MSLearnModule => ({
  id,
  title,
  cert: 'AZ-900',
  topic,
  summary: title,
  detail: title,
  learnUrl: `https://learn.microsoft.com/${id}`,
  quizHref: '/quiz',
  tags,
  durationInMinutes: 30,
  type: 'ms-learn-module',
});

describe('findBestModule', () => {
  const modules = [
    mockModule('m1', 'Introduction to Azure Storage', 'Azure Storage', ['storage', 'blob', 'azure']),
    mockModule('m2', 'Azure Security Fundamentals', 'Security', ['security', 'identity', 'azure']),
    mockModule('m3', 'Networking in Azure', 'Networking', ['vnet', 'networking', 'azure']),
  ];

  it('returns null for an empty modules array', () => {
    expect(findBestModule('Azure Storage', [])).toBeNull();
  });

  it('returns null for an empty topic string', () => {
    expect(findBestModule('', modules)).toBeNull();
  });

  it('returns the module whose title/topic best matches the topic string', () => {
    const result = findBestModule('Azure Storage', modules);
    expect(result?.id).toBe('m1');
  });

  it('returns a security module for a security topic', () => {
    const result = findBestModule('Security', modules);
    expect(result?.id).toBe('m2');
  });

  it('returns null when no module scores > 0', () => {
    const result = findBestModule('zzz-no-match-xyz', modules);
    expect(result).toBeNull();
  });
});

// ─── mergeLearnResults() ─────────────────────────────────────────────────────

describe('mergeLearnResults', () => {
  it('returns base when modules array is empty', () => {
    const base = search('azure', 3);
    expect(mergeLearnResults(base, [], 'azure')).toEqual(base);
  });

  it('returns base when query is too short', () => {
    const base = search('azure', 3);
    expect(mergeLearnResults(base, [], 'a')).toEqual(base);
  });

  it('does not introduce duplicate ids', () => {
    const base = search('azure', 10);
    const extraModule = mockModule(base[0]?.id ?? 'unique-new', 'Azure Intro', 'Azure', ['azure']);
    const merged = mergeLearnResults(base, [extraModule], 'azure');
    const ids = merged.map((r) => r.id);
    expect(ids.length).toBe(new Set(ids).size);
  });

  it('adds new high-scoring modules from the live feed', () => {
    const base = search('azure storage', 5);
    const newMod = mockModule('brand-new-ms-learn-id', 'Azure Blob Storage Deep Dive', 'Azure Storage', ['storage', 'blob', 'azure']);
    const merged = mergeLearnResults(base, [newMod], 'azure storage');
    expect(merged.some((r) => r.id === 'brand-new-ms-learn-id')).toBe(true);
  });

  it('keeps results sorted by score after merging', () => {
    const base = search('azure', 10);
    const newMod = mockModule('new-mod', 'Azure Overview', 'Azure', ['azure']);
    const merged = mergeLearnResults(base, [newMod], 'azure');
    for (let i = 1; i < merged.length; i++) {
      expect(merged[i - 1].score).toBeGreaterThanOrEqual(merged[i].score);
    }
  });
});
