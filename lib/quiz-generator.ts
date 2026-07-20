/**
 * lib/quiz-generator.ts
 *
 * Client-side question generator — no API, no external deps.
 * Works in all browsers (no lookbehind regex).
 */

import { generateId } from './utils';

// ─── Public types ─────────────────────────────────────────────────────────────

export type Difficulty = 'easy' | 'medium' | 'hard' | 'mixed';

export interface GeneratedQuestion {
  id: string;
  question: string;
  options: string[];          // exactly 4
  correctAnswer: number;      // 0–3
  explanation: string;
  topic: string;
  difficulty: Exclude<Difficulty, 'mixed'>;
}

export interface GeneratorConfig {
  count: number;
  difficulty: Difficulty;
}

export interface GeneratorResult {
  questions: GeneratedQuestion[];
  detectedTopics: string[];
  wordCount: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Title-case the first letter */
function cap(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

/** Truncate to n words */
function truncateWords(text: string, n: number): string {
  const w = text.split(/\s+/);
  return w.length <= n ? text : w.slice(0, n).join(' ') + '…';
}

/** Simple word list */
function tokenise(text: string): string[] {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
}

// ─── Sentence splitter (NO lookbehind — works in all browsers) ───────────────

function extractSentences(text: string): string[] {
  // Replace sentence-ending punctuation followed by whitespace with a separator
  const normalised = text
    .replace(/\r\n|\r/g, '\n')
    .replace(/([.!?])\s+/g, '$1\u0000');   // null byte as separator

  const raw = normalised.split('\u0000');

  return raw
    .map(s => s.trim())
    .filter(s => s.length >= 40 && s.length <= 600 && /[a-zA-Z]{3}/.test(s));
}

// ─── Topic detection ──────────────────────────────────────────────────────────

const TOPIC_SIGNALS: Array<{ topic: string; keywords: string[] }> = [
  { topic: 'Cloud Computing',  keywords: ['cloud','azure','aws','gcp','saas','paas','iaas','serverless','virtual machine','datacenter'] },
  { topic: 'Networking',       keywords: ['network','subnet','dns','firewall','vpn','bandwidth','routing','protocol','ip address','packet'] },
  { topic: 'Security',         keywords: ['security','encryption','authentication','authorization','password','certificate','vulnerability','threat','firewall','access'] },
  { topic: 'Databases',        keywords: ['database','sql','query','table','schema','index','record','row','column','transaction','nosql'] },
  { topic: 'Machine Learning', keywords: ['machine learning','neural','training','model','prediction','algorithm','dataset','accuracy','classification','regression'] },
  { topic: 'Storage',          keywords: ['storage','file','disk','backup','archive','blob','bucket','replication','cache','memory'] },
  { topic: 'DevOps',           keywords: ['deployment','container','pipeline','docker','kubernetes','release','ci cd','automation','build','test'] },
  { topic: 'Programming',      keywords: ['function','variable','loop','array','class','method','object','code','syntax','compile','runtime'] },
  { topic: 'Business',         keywords: ['revenue','cost','customer','strategy','market','product','enterprise','workflow','process','management'] },
  { topic: 'Data Analytics',   keywords: ['analytics','dashboard','report','metric','visualization','insight','trend','chart','graph','statistics'] },
];

function detectTopics(text: string): string[] {
  const joined = tokenise(text).join(' ');
  return TOPIC_SIGNALS
    .map(({ topic, keywords }) => ({
      topic,
      score: keywords.filter(k => joined.includes(k)).length,
    }))
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(s => s.topic);
}

function pickTopic(sentence: string, detected: string[]): string {
  if (detected.length === 0) return 'General Knowledge';
  const joined = tokenise(sentence).join(' ');
  for (const { topic, keywords } of TOPIC_SIGNALS) {
    if (detected.includes(topic) && keywords.some(k => joined.includes(k))) return topic;
  }
  return detected[0];
}

// ─── Distractor generation ────────────────────────────────────────────────────

const ANTONYMS: Record<string, string> = {
  increase: 'decrease', decrease: 'increase',
  more: 'fewer', fewer: 'more',
  high: 'low', low: 'high',
  fast: 'slow', slow: 'fast',
  large: 'small', small: 'large',
  enable: 'disable', disable: 'enable',
  allow: 'prevent', prevent: 'allow',
  public: 'private', private: 'public',
  encrypt: 'decrypt', decrypt: 'encrypt',
  add: 'remove', remove: 'add',
  create: 'delete', delete: 'create',
  start: 'stop', stop: 'start',
  open: 'close', close: 'open',
  secure: 'expose', expose: 'secure',
  primary: 'secondary', secondary: 'primary',
  sender: 'receiver', receiver: 'sender',
  input: 'output', output: 'input',
  read: 'write', write: 'read',
  online: 'offline', offline: 'online',
};

/**
 * Build exactly 3 distinct distractors for a correct answer string.
 * Guarantees they differ from `correct` and from each other.
 */
function buildDistractors(correct: string, sentenceFull: string): [string, string, string] {
  const strategies: (() => string)[] = [
    // 1. Antonym swap in the correct string itself
    () => {
      const ws = correct.split(/\s+/);
      for (let i = 0; i < ws.length; i++) {
        const key = ws[i].toLowerCase().replace(/[^a-z]/g, '');
        if (ANTONYMS[key]) {
          const copy = [...ws];
          copy[i] = ANTONYMS[key];
          return copy.join(' ');
        }
      }
      return '';
    },
    // 2. Antonym swap in the full sentence predicate
    () => {
      const ws = sentenceFull.split(/\s+/);
      for (let i = Math.floor(ws.length / 2); i < ws.length; i++) {
        const key = ws[i].toLowerCase().replace(/[^a-z]/g, '');
        if (ANTONYMS[key]) {
          const copy = [...ws];
          copy[i] = ANTONYMS[key];
          return truncateWords(copy.join(' '), 14);
        }
      }
      return '';
    },
    // 3. Reverse word order of the correct answer
    () => correct.split(/\s+/).reverse().join(' '),
    // 4. Prepend "NOT" or "NEVER"
    () => `Not ${correct.charAt(0).toLowerCase()}${correct.slice(1)}`,
    // 5. Prepend "Unlike common understanding,"
    () => `Unlike common understanding, ${correct.charAt(0).toLowerCase()}${correct.slice(1)}`,
    // 6. Replace first noun with "the system"
    () => {
      const ws = correct.split(/\s+/);
      if (ws.length >= 2) {
        const copy = [...ws];
        copy[0] = 'The system';
        return copy.join(' ');
      }
      return `The process ${correct.charAt(0).toLowerCase()}${correct.slice(1)}`;
    },
    // 7. Suffix "under specific conditions only"
    () => `${correct} under specific conditions only`,
    // 8. Replace last word
    () => {
      const ws = correct.split(/\s+/);
      const replacements = ['resources', 'components', 'services', 'instances', 'processes'];
      ws[ws.length - 1] = replacements[ws.length % replacements.length];
      return ws.join(' ');
    },
  ];

  const results: string[] = [];
  const seen = new Set([correct.toLowerCase().trim()]);

  for (const fn of strategies) {
    if (results.length === 3) break;
    try {
      const candidate = cap(fn().trim());
      const key = candidate.toLowerCase().trim();
      if (candidate.length > 3 && !seen.has(key)) {
        seen.add(key);
        results.push(candidate);
      }
    } catch {
      // ignore
    }
  }

  // Fill remaining slots with generic fallbacks if needed
  const genericPool = [
    'None of the above options',
    'This feature is not applicable here',
    'The opposite approach is used instead',
    'This depends entirely on external configuration',
    'All of the other options are equally valid',
  ];
  let gi = 0;
  while (results.length < 3 && gi < genericPool.length) {
    const candidate = genericPool[gi++];
    const key = candidate.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      results.push(candidate);
    }
  }

  return [results[0], results[1], results[2]] as [string, string, string];
}

/** Shuffle an array in-place and return it */
function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Build the final 4-option array with correct answer tracked */
function makeOptions(correct: string, distractors: [string, string, string]): { options: string[]; correctAnswer: number } {
  const pool = shuffle([correct, ...distractors]);
  return { options: pool, correctAnswer: pool.indexOf(correct) };
}

// ─── Question templates ───────────────────────────────────────────────────────

interface ParsedSentence {
  raw: string;
  subject: string;
  predicate: string;
  hasDefinitionPattern: boolean;
}

function parseSentence(s: string): ParsedSentence {
  // "X is/are/was/refers to Y"
  const m = s.match(/^(.+?)\s+(?:is|are|was|were|refers?\s+to|means?|describes?|allows?)\s+(.+)$/i);
  if (m) {
    return { raw: s, subject: m[1].trim(), predicate: m[2].trim(), hasDefinitionPattern: true };
  }
  const parts = s.split(/\s+/);
  const cut = Math.max(2, Math.min(6, Math.floor(parts.length / 3)));
  return {
    raw: s,
    subject: parts.slice(0, cut).join(' '),
    predicate: parts.slice(cut).join(' '),
    hasDefinitionPattern: false,
  };
}

function makeDefinitionQuestion(p: ParsedSentence, topic: string, diff: Exclude<Difficulty, 'mixed'>): GeneratedQuestion {
  const subject = cap(truncateWords(p.subject, 8));
  const wordLimit = diff === 'easy' ? 20 : diff === 'medium' ? 15 : 12;
  const correct = cap(truncateWords(p.predicate || p.raw, wordLimit));
  const distractors = buildDistractors(correct, p.raw);
  const { options, correctAnswer } = makeOptions(correct, distractors);
  return {
    id: `cq-${generateId()}`,
    question: `What is "${subject}"?`,
    options,
    correctAnswer,
    explanation: p.raw,
    topic,
    difficulty: diff,
  };
}

function makeFillBlankQuestion(p: ParsedSentence, topic: string, diff: Exclude<Difficulty, 'mixed'>): GeneratedQuestion {
  const wordList = p.raw.split(/\s+/);
  // Find a keyword to blank: min 5 chars, not first 3 words, prefer longer words
  const candidates = wordList
    .map((w, i) => ({ w: w.replace(/[^a-zA-Z0-9-]/g, ''), i }))
    .filter(({ w, i }) => i >= 3 && w.length >= 5);

  // Sort by length desc to pick more meaningful words
  candidates.sort((a, b) => b.w.length - a.w.length);
  const pick = candidates[0];

  // Fall back to definition question if no suitable word
  if (!pick || !pick.w) return makeDefinitionQuestion(p, topic, diff);

  const blanked = [...wordList];
  const correctWord = pick.w;
  blanked[pick.i] = '_____';

  const statement = truncateWords(cap(blanked.join(' ')), 20);
  const correct = cap(correctWord);

  // Distractors for fill-blank: single words pulled from the sentence or generic
  const otherWords = wordList
    .map(w => w.replace(/[^a-zA-Z0-9-]/g, ''))
    .filter(w => w.length >= 4 && w.toLowerCase() !== correctWord.toLowerCase());
  shuffle(otherWords);
  const wordDistractors: [string, string, string] = [
    otherWords[0] ? cap(otherWords[0]) : 'Configuration',
    otherWords[1] ? cap(otherWords[1]) : 'Management',
    otherWords[2] ? cap(otherWords[2]) : 'Processing',
  ];

  const { options, correctAnswer } = makeOptions(correct, wordDistractors);
  return {
    id: `cq-${generateId()}`,
    question: `Complete the statement: "${statement}"`,
    options,
    correctAnswer,
    explanation: `The correct word is "${correct}". Full text: ${p.raw}`,
    topic,
    difficulty: diff,
  };
}

function makeFactualQuestion(p: ParsedSentence, topic: string, diff: Exclude<Difficulty, 'mixed'>): GeneratedQuestion {
  const wordLimit = diff === 'hard' ? 12 : 18;
  const correct = cap(truncateWords(p.raw, wordLimit));
  const distractors = buildDistractors(correct, p.raw);
  const { options, correctAnswer } = makeOptions(correct, distractors);
  const subjectPreview = cap(truncateWords(p.subject || p.raw, 6));
  return {
    id: `cq-${generateId()}`,
    question: `Which of the following statements about "${subjectPreview}" is TRUE?`,
    options,
    correctAnswer,
    explanation: p.raw,
    topic,
    difficulty: diff,
  };
}

// ─── Sentence scoring ─────────────────────────────────────────────────────────

function scoreSentence(s: string): number {
  let score = 0;
  if (/\bis\b|\bare\b|\bwas\b|\bwere\b/i.test(s)) score += 3;
  if (/\brefers?\s+to\b|\bmeans?\b|\bdescribes?\b/i.test(s)) score += 4;
  if (s.length > 80 && s.length < 350) score += 2;
  if (/[A-Z][a-z]{2,}/.test(s)) score += 1;    // has capitalised word
  if (/\d/.test(s)) score += 1;                  // has a number
  if (/\b(the|a|an)\b/i.test(s)) score += 0.5;  // natural sentence marker
  return score;
}

// ─── Main export ──────────────────────────────────────────────────────────────

type TemplateType = 'definition' | 'fill-blank' | 'factual';

function pickTemplate(p: ParsedSentence, diff: Exclude<Difficulty, 'mixed'>, i: number): TemplateType {
  if (diff === 'easy') return p.hasDefinitionPattern ? 'definition' : 'factual';
  if (diff === 'hard') return i % 2 === 0 ? 'fill-blank' : 'factual';
  const cycle: TemplateType[] = ['definition', 'factual', 'fill-blank'];
  if (p.hasDefinitionPattern) return 'definition';
  return cycle[i % cycle.length];
}

function resolveDiff(diff: Difficulty, i: number): Exclude<Difficulty, 'mixed'> {
  if (diff !== 'mixed') return diff as Exclude<Difficulty, 'mixed'>;
  const cycle: Array<Exclude<Difficulty, 'mixed'>> = ['easy', 'medium', 'hard'];
  return cycle[i % cycle.length];
}

export function generateQuiz(text: string, config: GeneratorConfig): GeneratorResult {
  const sentences = extractSentences(text);
  const detectedTopics = detectTopics(text);
  const wordCount = tokenise(text).length;

  // Score, sort, deduplicate
  const scored = sentences
    .map(s => ({ s, score: scoreSentence(s) }))
    .sort((a, b) => b.score - a.score);

  const selected: string[] = [];
  const seen = new Set<string>();
  for (const { s } of scored) {
    const key = s.slice(0, 50).toLowerCase().trim();
    if (!seen.has(key)) {
      seen.add(key);
      selected.push(s);
    }
    if (selected.length >= config.count * 3) break;
  }

  // If text had very few sentences, use all of them
  if (selected.length === 0) {
    sentences.forEach(s => selected.push(s));
  }

  const questions: GeneratedQuestion[] = [];

  for (let i = 0; i < selected.length && questions.length < config.count; i++) {
    const sentence = selected[i];
    const parsed = parseSentence(sentence);
    const diff = resolveDiff(config.difficulty, i);
    const template = pickTemplate(parsed, diff, i);
    const topic = pickTopic(sentence, detectedTopics);

    let q: GeneratedQuestion;
    if (template === 'definition') {
      q = makeDefinitionQuestion(parsed, topic, diff);
    } else if (template === 'fill-blank') {
      q = makeFillBlankQuestion(parsed, topic, diff);
    } else {
      q = makeFactualQuestion(parsed, topic, diff);
    }

    // Only skip if options are truly non-unique (very rare now)
    const uniqueOpts = new Set(q.options.map(o => o.toLowerCase().trim()));
    if (uniqueOpts.size < 3) continue;

    questions.push(q);
  }

  return { questions, detectedTopics, wordCount };
}
