/**
 * lib/server/content-sync.ts
 *
 * Projects the git-managed content (lib/exam-registry.ts + data/**\/*-questions.json) into Postgres.
 * Idempotent: unchanged questions are skipped via content_hash, questions removed from the JSON are
 * soft-deactivated (is_active = false) so past attempts that reference them stay readable.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Db } from './db';
import { ALL_EXAMS } from '../exam-registry';
import type { Question } from '@/types';

export interface SyncReport {
  exams: number;
  questions: number;
  changed: number;
  deactivated: number;
  /** Exams in the registry with no question bank, and banks with no registry entry. */
  missingBanks: string[];
  orphanBanks: string[];
}

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}

/** examId -> questions, read straight from data/ (excluding data/incoming). */
export function readQuestionBanks(root: string = process.cwd()): Map<string, Question[]> {
  const dataDir = path.join(root, 'data');
  const incoming = path.join(dataDir, 'incoming');
  const banks = new Map<string, Question[]>();
  for (const file of walk(dataDir)) {
    if (!file.endsWith('-questions.json') || file.startsWith(incoming)) continue;
    const examId = path.basename(file).replace(/-questions\.json$/, '');
    const bank = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')) as { questions: Question[] };
    banks.set(examId, bank.questions);
  }
  return banks;
}

export function correctAnswersOf(q: Question): number[] {
  const list = q.type === 'multiple-choice' && q.correctAnswers?.length ? q.correctAnswers : [q.correctAnswer];
  return [...new Set(list)].sort((a, b) => a - b);
}

export function contentHash(q: Question): string {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify([q.question, q.type, q.options, correctAnswersOf(q), q.explanation, q.topic, q.scenario ?? null]))
    .digest('hex');
}

export async function syncContent(db: Db, root: string = process.cwd()): Promise<SyncReport> {
  const banks = readQuestionBanks(root);
  const report: SyncReport = {
    exams: 0,
    questions: 0,
    changed: 0,
    deactivated: 0,
    missingBanks: [],
    orphanBanks: [...banks.keys()].filter((id) => !ALL_EXAMS.some((e) => e.id === id)),
  };

  for (const exam of ALL_EXAMS) {
    const questions = banks.get(exam.id);
    if (!questions) {
      report.missingBanks.push(exam.id);
      continue;
    }

    await db.query(
      `INSERT INTO exams (id, code, title, category, level, description, topics, duration_minutes, passing_score, doc_url, question_count, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7::text[], $8, $9, $10, $11, now())
       ON CONFLICT (id) DO UPDATE SET code = EXCLUDED.code, title = EXCLUDED.title, category = EXCLUDED.category,
         level = EXCLUDED.level, description = EXCLUDED.description, topics = EXCLUDED.topics,
         duration_minutes = EXCLUDED.duration_minutes, passing_score = EXCLUDED.passing_score,
         doc_url = EXCLUDED.doc_url, question_count = EXCLUDED.question_count, updated_at = now()`,
      [exam.id, exam.code, exam.title, exam.category, exam.level, exam.description, exam.topics, exam.durationMinutes, exam.passingScore, exam.docUrl, questions.length]
    );
    report.exams += 1;
    report.questions += questions.length;

    const payload = questions.map((q) => ({
      id: q.id,
      body: q.question,
      type: q.type,
      options: q.options,
      correct: correctAnswersOf(q),
      explanation: q.explanation,
      topic: q.topic,
      scenario: q.scenario ?? null,
      source: q.source ?? 'static',
      hash: contentHash(q),
    }));

    const changed = await db.query<{ n: number }>(
      `WITH incoming AS (SELECT * FROM jsonb_to_recordset($2::jsonb) AS r(id text, body text, type text, options jsonb,
                          correct jsonb, explanation text, topic text, scenario text, source text, hash text)),
            up AS (
              INSERT INTO questions (id, exam_id, body, type, options, correct_answers, explanation, topic, scenario, source, content_hash, is_active, updated_at)
              SELECT i.id, $1, i.body, i.type, i.options,
                     ARRAY(SELECT jsonb_array_elements_text(i.correct)::smallint),
                     i.explanation, i.topic, i.scenario, i.source, i.hash, true, now()
                FROM incoming i
              ON CONFLICT (id) DO UPDATE SET exam_id = EXCLUDED.exam_id, body = EXCLUDED.body, type = EXCLUDED.type,
                options = EXCLUDED.options, correct_answers = EXCLUDED.correct_answers, explanation = EXCLUDED.explanation,
                topic = EXCLUDED.topic, scenario = EXCLUDED.scenario, source = EXCLUDED.source,
                content_hash = EXCLUDED.content_hash, is_active = true, updated_at = now()
              WHERE questions.content_hash <> EXCLUDED.content_hash OR NOT questions.is_active OR questions.exam_id <> EXCLUDED.exam_id
              RETURNING 1)
       SELECT count(*)::int AS n FROM up`,
      [exam.id, JSON.stringify(payload)]
    );
    report.changed += changed[0]?.n ?? 0;

    const off = await db.query<{ n: number }>(
      `WITH d AS (UPDATE questions SET is_active = false, updated_at = now()
                   WHERE exam_id = $1 AND is_active AND NOT (id = ANY($2::text[])) RETURNING 1)
       SELECT count(*)::int AS n FROM d`,
      [exam.id, questions.map((q) => q.id)]
    );
    report.deactivated += off[0]?.n ?? 0;
  }
  return report;
}
