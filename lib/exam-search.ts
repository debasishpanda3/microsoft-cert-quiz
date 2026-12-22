/**
 * lib/exam-search.ts
 *
 * Lightweight, client-safe search over exam metadata in the registry (code, title, category,
 * level, topics, description). Question banks are NOT imported, so this adds no bundle weight.
 * Codes match regardless of punctuation/spacing: "az104", "az 104" and "AZ-104" all find AZ-104.
 */
import { ALL_EXAMS, type ExamMeta } from './exam-registry';

export interface ExamSearchResult {
  exam: ExamMeta;
  score: number;
}

/** Lowercase and strip everything except letters and digits. */
function squash(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function tokenise(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 0);
}

/**
 * Returns exams matching `query`, best match first. Every query token must appear somewhere in the
 * exam's searchable text, so adding words narrows the results ("aws architect" -> SAA-C03).
 */
export function searchExams(query: string, limit = 12, exams: ExamMeta[] = ALL_EXAMS): ExamSearchResult[] {
  const tokens = tokenise(query);
  const squashedQuery = squash(query);
  if (tokens.length === 0 || squashedQuery.length < 2) return [];

  const results: ExamSearchResult[] = [];

  for (const exam of exams) {
    const code = exam.code.toLowerCase();
    const title = exam.title.toLowerCase();
    const category = exam.category.toLowerCase();
    const level = exam.level.toLowerCase();
    const topics = exam.topics.join(' ').toLowerCase();
    const description = exam.description.toLowerCase();
    const idKey = squash(exam.id);
    const codeKey = squash(exam.code);

    const haystack = `${code} ${exam.id} ${title} ${category} ${level} ${topics} ${description}`;
    const haystackKey = squash(haystack);

    // Every token must match, either as a word fragment or inside the punctuation-free text.
    const allMatch = tokens.every((t) => haystack.includes(t) || haystackKey.includes(t));
    // Also accept "az 104" style queries that only match the code once spaces are removed.
    const codeMatch = codeKey.includes(squashedQuery) || idKey.includes(squashedQuery);
    if (!allMatch && !codeMatch) continue;

    let score = 0;
    if (codeKey === squashedQuery || idKey === squashedQuery) score += 100;
    else if (codeKey.startsWith(squashedQuery)) score += 60;
    else if (codeMatch) score += 40;

    for (const t of tokens) {
      if (code.includes(t)) score += 10;
      if (title.includes(t)) score += 6;
      if (category.includes(t)) score += 4;
      if (topics.includes(t)) score += 4;
      if (level.includes(t)) score += 2;
      if (description.includes(t)) score += 1;
    }

    results.push({ exam, score });
  }

  return results.sort((a, b) => b.score - a.score || a.exam.code.localeCompare(b.exam.code)).slice(0, limit);
}
