// Dataset maintenance. The JSON files under data/<vendor>/<level>/<examId>-questions.json are the
// single source of truth for every quiz.
//
//   node scripts/dataset.mjs validate            check every bank (CI runs this via the vitest suite too)
//   node scripts/dataset.mjs ingest [--dry-run]  merge data/incoming/<examId>.json into that exam's bank
//
// An incoming file is either an array of questions or { "questions": [...] }. `id` is optional
// (assigned as <prefix>-<next number>); `source` defaults to "static". Duplicate questions (same
// normalised text) are skipped. A file with any invalid question is rejected whole and left in place.
import fs from 'node:fs';
import path from 'node:path';
import { validateQuestion, questionKey } from './validate-question.mjs';

const root = process.cwd();
const dataDir = path.join(root, 'data');
const incomingDir = path.join(dataDir, 'incoming');

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]
  );
}

const rel = (f) => path.relative(root, f).replaceAll('\\', '/');
const bankFiles = () => walk(dataDir).filter((f) => f.endsWith('-questions.json') && !f.startsWith(incomingDir));
// Strip a UTF-8 BOM (Windows editors add one) so such files still parse.
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));

function validateBank(file) {
  const errors = [];
  const bank = readJson(file);
  const examId = path.basename(file).replace(/-questions\.json$/, '');
  if (bank.certificationId !== examId) errors.push(`certificationId "${bank.certificationId}" should be "${examId}"`);
  if (!Array.isArray(bank.questions) || bank.questions.length === 0) return [...errors, 'no questions'];

  const ids = new Set();
  for (const q of bank.questions) {
    for (const p of validateQuestion(q)) errors.push(`${q?.id ?? '?'}: ${p}`);
    if (q?.id) {
      if (ids.has(q.id)) errors.push(`${q.id}: duplicate id`);
      ids.add(q.id);
    }
  }
  return errors;
}

function validate() {
  let bad = 0;
  const files = bankFiles();
  for (const f of files) {
    const errors = validateBank(f);
    if (errors.length) {
      bad++;
      console.error(`FAIL ${rel(f)}\n  ${errors.join('\n  ')}`);
    }
  }
  console.log(`${files.length - bad}/${files.length} banks valid`);
  return bad === 0;
}

function nextIdFactory(existing) {
  const m = existing.map((q) => /^(.*?)(\d+)$/.exec(q.id)).find(Boolean);
  const prefix = m ? m[1] : `${existing[0]?.id ?? 'q'}-`;
  const width = m ? m[2].length : 3;
  let n = Math.max(0, ...existing.map((q) => Number(/(\d+)$/.exec(q.id)?.[1] ?? 0)));
  return () => `${prefix}${String(++n).padStart(width, '0')}`;
}

function ingest(dryRun) {
  const incoming = walk(incomingDir).filter((f) => f.endsWith('.json'));
  if (incoming.length === 0) {
    console.log('Nothing in data/incoming/');
    return true;
  }
  const banks = new Map(bankFiles().map((f) => [path.basename(f).replace(/-questions\.json$/, ''), f]));
  let ok = true;
  let added = 0;

  for (const file of incoming) {
    const examId = path.basename(file, '.json');
    const bankFile = banks.get(examId);
    if (!bankFile) {
      console.error(`FAIL ${rel(file)}: no bank for exam "${examId}"`);
      ok = false;
      continue;
    }

    const raw = readJson(file);
    const list = Array.isArray(raw) ? raw : raw.questions;
    if (!Array.isArray(list)) {
      console.error(`FAIL ${rel(file)}: expected an array or { "questions": [...] }`);
      ok = false;
      continue;
    }

    const bank = readJson(bankFile);
    const seen = new Set(bank.questions.map(questionKey));
    const ids = new Set(bank.questions.map((q) => q.id));
    const nextId = nextIdFactory(bank.questions);
    const accepted = [];
    const errors = [];
    let skipped = 0;

    list.forEach((q, i) => {
      const candidate = { source: 'static', ...q, id: q?.id ?? nextId() };
      const problems = validateQuestion(candidate);
      if (ids.has(candidate.id)) problems.push(`id ${candidate.id} already exists`);
      if (problems.length) return errors.push(`#${i + 1}: ${problems.join('; ')}`);
      const key = questionKey(candidate);
      if (seen.has(key)) return void skipped++;
      seen.add(key);
      ids.add(candidate.id);
      accepted.push(candidate);
    });

    if (errors.length) {
      console.error(`FAIL ${rel(file)} (nothing merged)\n  ${errors.join('\n  ')}`);
      ok = false;
      continue;
    }

    console.log(`${examId}: +${accepted.length} added, ${skipped} duplicate(s) skipped${dryRun ? ' (dry run)' : ''}`);
    added += accepted.length;
    if (dryRun) continue;
    bank.questions.push(...accepted);
    fs.writeFileSync(bankFile, JSON.stringify(bank, null, 2) + '\n');
    fs.unlinkSync(file);
  }

  console.log(`Total added: ${added}`);
  return ok;
}

const [cmd, ...flags] = process.argv.slice(2);
if (cmd === 'validate') process.exit(validate() ? 0 : 1);
else if (cmd === 'ingest') process.exit(ingest(flags.includes('--dry-run')) && validate() ? 0 : 1);
else {
  console.error('Usage: node scripts/dataset.mjs validate | ingest [--dry-run]');
  process.exit(2);
}
