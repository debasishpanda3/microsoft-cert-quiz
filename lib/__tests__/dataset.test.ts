import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { ALL_EXAMS } from '../exam-registry';
import { QUESTION_BANKS } from '../exam-question-banks';
import { loadExamQuestions } from '../exam-question-loaders';
import { validateQuestion } from '../../scripts/validate-question.mjs';

const dataDir = path.resolve(__dirname, '../../data');

function bankFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'incoming' ? [] : bankFiles(p);
    return p.endsWith('-questions.json') ? [p] : [];
  });
}

describe('question dataset', () => {
  it('has a valid JSON bank file for every registered exam', () => {
    const onDisk = new Set(bankFiles(dataDir).map((f) => path.basename(f).replace(/-questions\.json$/, '')));
    const missing = ALL_EXAMS.map((e) => e.id).filter((id) => !onDisk.has(id));
    expect(missing).toEqual([]);
  });

  it('every registered exam is served by both the server map and the client loader', async () => {
    for (const exam of ALL_EXAMS) {
      expect(QUESTION_BANKS[exam.id]?.length, `${exam.id} missing from QUESTION_BANKS`).toBeGreaterThan(0);
      const loaded = await loadExamQuestions(exam.id);
      expect(loaded.length, `${exam.id} loader`).toBe(QUESTION_BANKS[exam.id].length);
    }
  });

  it('QUESTION_BANKS has no ids the registry does not know', () => {
    const known = new Set(ALL_EXAMS.map((e) => e.id));
    expect(Object.keys(QUESTION_BANKS).filter((id) => !known.has(id))).toEqual([]);
  });

  it('every question in every bank is valid, with unique ids per bank', () => {
    const problems: string[] = [];
    for (const file of bankFiles(dataDir)) {
      const bank = JSON.parse(fs.readFileSync(file, 'utf8'));
      const name = path.basename(file);
      const ids = new Set<string>();
      for (const q of bank.questions) {
        for (const p of validateQuestion(q)) problems.push(`${name} ${q?.id}: ${p}`);
        if (ids.has(q.id)) problems.push(`${name}: duplicate id ${q.id}`);
        ids.add(q.id);
      }
    }
    expect(problems).toEqual([]);
  });
});
