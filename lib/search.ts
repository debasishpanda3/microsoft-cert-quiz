/**
 * lib/search.ts
 * Lightweight keyword-based search over the knowledge base + all quiz questions.
 * No external deps — pure string matching with a simple TF-like scoring model.
 *
 * Also exports helpers for merging live MS Learn module results and resolving the
 * best matching module for a given topic string (used by quiz explanation panels).
 */

import { knowledgeBase, KBEntry } from './knowledge-base';
import type { MSLearnModule } from './ms-learn-client';
import az900Data from '@/data/microsoft/foundational/az-900-questions.json';
import ab900Data from '@/data/microsoft/foundational/ab-900-questions.json';
import az102Data from '@/data/microsoft/professional/az-102-questions.json';
import az204Data from '@/data/microsoft/professional/az-204-questions.json';

// ─── Types ───────────────────────────────────────────────────────────────────

export type ResultKind = 'article' | 'question';

export interface ArticleResult {
  kind: 'article';
  id: string;
  title: string;
  cert: string;
  topic: string;
  summary: string;
  detail: string;
  learnUrl: string;
  quizHref: string;
  score: number;
}

export interface QuestionResult {
  kind: 'question';
  id: string;
  cert: string;
  certId: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  topic: string;
  quizHref: string;
  score: number;
  source?: string;
}

export type SearchResult = ArticleResult | QuestionResult;

// ─── Internal question record ─────────────────────────────────────────────────

interface RawQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  topic: string;
  source?: string;
}

interface QuestionBank {
  certificationId: string;
  questions: RawQuestion[];
}

// Cert display labels
const CERT_LABELS: Record<string, string> = {
  'az-900': 'AZ-900',
  'ab-900': 'AB-900',
  'az-102': 'AZ-102',
  'az-204': 'AZ-204',
};

const QUIZ_HREFS: Record<string, string> = {
  'az-900': '/quiz',
  'ab-900': '/exam/ab-900',
  'az-102': '/exam/az-102',
  'az-204': '/exam/az-204',
};

// Pre-load all question banks
const allBanks: QuestionBank[] = [
  az900Data as QuestionBank,
  ab900Data as QuestionBank,
  az102Data as QuestionBank,
  az204Data as QuestionBank,
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Normalise a string to lowercase, remove punctuation, split into tokens */
function tokenise(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

/**
 * Score a target text against the query tokens.
 * Each matching token contributes +1 (more weight for exact substring matches).
 */
function scoreText(target: string, queryTokens: string[]): number {
  const lower = target.toLowerCase();
  let score = 0;
  for (const token of queryTokens) {
    if (lower.includes(token)) score += 1;
    // Boost for exact word boundary match
    if (new RegExp(`\\b${token}\\b`).test(lower)) score += 0.5;
  }
  return score;
}

// ─── Main search function ─────────────────────────────────────────────────────

/**
 * Search the knowledge base and all quiz questions.
 * Returns up to `limit` results sorted by relevance score (descending).
 */
export function search(query: string, limit = 20): SearchResult[] {
  if (!query || query.trim().length < 2) return [];

  const queryTokens = tokenise(query);
  if (queryTokens.length === 0) return [];

  const results: SearchResult[] = [];

  // ── Score KB articles ──────────────────────────────────────────────────────
  for (const entry of knowledgeBase) {
    const textToSearch = [
      entry.title,
      entry.summary,
      entry.detail,
      entry.topic,
      entry.cert,
      ...entry.tags,
    ].join(' ');

    const score =
      scoreText(entry.title, queryTokens) * 3 +   // title carries most weight
      scoreText(entry.topic, queryTokens) * 2 +
      scoreText(entry.cert, queryTokens) * 1.5 +
      scoreText(entry.summary, queryTokens) * 1.5 +
      scoreText(entry.detail, queryTokens) +
      scoreText(entry.tags.join(' '), queryTokens) * 2;

    if (score > 0) {
      results.push({
        kind: 'article',
        id: entry.id,
        title: entry.title,
        cert: entry.cert,
        topic: entry.topic,
        summary: entry.summary,
        detail: entry.detail,
        learnUrl: entry.learnUrl,
        quizHref: entry.quizHref,
        score,
      } satisfies ArticleResult);
    }
  }

  // ── Score quiz questions ───────────────────────────────────────────────────
  for (const bank of allBanks) {
    const certId = bank.certificationId;
    const certLabel = CERT_LABELS[certId] ?? certId.toUpperCase();
    const quizHref = QUIZ_HREFS[certId] ?? '/quiz';

    for (const q of bank.questions) {
      const score =
        scoreText(q.question, queryTokens) * 3 +
        scoreText(q.topic, queryTokens) * 2 +
        scoreText(q.explanation, queryTokens) +
        scoreText(q.options.join(' '), queryTokens) * 0.5;

      if (score > 0) {
        results.push({
          kind: 'question',
          id: q.id,
          cert: certLabel,
          certId,
          question: q.question,
          options: q.options,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          topic: q.topic,
          quizHref,
          score,
          source: q.source,
        } satisfies QuestionResult);
      }
    }
  }

  // Sort by score descending, then cap
  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

// ─── MS Learn module helpers ──────────────────────────────────────────────────

/**
 * Score a list of MS Learn modules against already-tokenised query tokens and
 * return them as ArticleResult entries (same shape the UI already renders).
 */
function scoreModules(modules: MSLearnModule[], queryTokens: string[]): ArticleResult[] {
  const results: ArticleResult[] = [];

  for (const mod of modules) {
    const score =
      scoreText(mod.title, queryTokens) * 3 +
      scoreText(mod.topic, queryTokens) * 2 +
      scoreText(mod.cert, queryTokens) * 1.5 +
      scoreText(mod.summary, queryTokens) * 1.5 +
      scoreText(mod.tags.join(' '), queryTokens) * 2;

    if (score > 0) {
      results.push({
        kind: 'article',
        id: mod.id,
        title: mod.title,
        cert: mod.cert,
        topic: mod.topic,
        summary: mod.summary,
        detail: mod.detail,
        learnUrl: mod.learnUrl,
        quizHref: mod.quizHref,
        score,
      } satisfies ArticleResult);
    }
  }

  return results;
}

/**
 * Merge live MS Learn modules into an existing SearchResult array.
 * Duplicates (same id already in base results) are skipped.
 * The merged list is re-sorted by score and capped at `limit`.
 */
export function mergeLearnResults(
  base: SearchResult[],
  modules: MSLearnModule[],
  query: string,
  limit = 20
): SearchResult[] {
  if (modules.length === 0 || !query || query.trim().length < 2) return base;

  const existingIds = new Set(base.map((r) => r.id));
  const queryTokens = tokenise(query);
  if (queryTokens.length === 0) return base;

  const newEntries = scoreModules(modules, queryTokens).filter(
    (r) => !existingIds.has(r.id)
  );

  return [...base, ...newEntries]
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Find the single best-matching MS Learn module for a given topic string.
 * Returns null if no module scores > 0 (safe to call with an empty array).
 * Used by quiz pages to show a "Learn more" link in explanation panels.
 */
export function findBestModule(
  topic: string,
  modules: MSLearnModule[]
): MSLearnModule | null {
  if (modules.length === 0 || !topic) return null;

  const tokens = tokenise(topic);
  if (tokens.length === 0) return null;

  let best: MSLearnModule | null = null;
  let bestScore = 0;

  for (const mod of modules) {
    const score =
      scoreText(mod.title, tokens) * 3 +
      scoreText(mod.topic, tokens) * 2 +
      scoreText(mod.tags.join(' '), tokens) * 2;

    if (score > bestScore) {
      bestScore = score;
      best = mod;
    }
  }

  return best;
}

// ─── Suggested topics (shown on empty/no-results state) ──────────────────────

export const SUGGESTED_TOPICS = [
  'IaaS PaaS SaaS',
  'Shared Responsibility Model',
  'Azure Regions and Availability Zones',
  'RBAC permissions',
  'Power Automate flows',
  'Dataverse tables',
  'Cosmos DB partition key',
  'Azure Key Vault secrets',
  'Managed Identity',
  'Power BI DirectQuery',
  'Azure Functions triggers',
  'DLP policy',
  'Azure Policy compliance',
  'Service Bus vs Event Grid',
  'Durable Functions patterns',
] as const;
