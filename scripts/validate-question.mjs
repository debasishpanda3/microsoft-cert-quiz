// Shared question validation for scripts/dataset.mjs and lib/__tests__/dataset.test.ts.
// Returns a list of human-readable problems; an empty list means the question is valid.

const TYPES = ['single-choice', 'multiple-choice'];
const SOURCES = ['static', 'dump'];

const isText = (v) => typeof v === 'string' && v.trim().length > 0;
const isIndex = (v, len) => Number.isInteger(v) && v >= 0 && v < len;

export function validateQuestion(q) {
  const problems = [];
  if (!q || typeof q !== 'object') return ['not an object'];

  if (!isText(q.id)) problems.push('missing id');
  if (!isText(q.question)) problems.push('missing question text');
  if (!isText(q.explanation)) problems.push('missing explanation');
  if (!isText(q.topic)) problems.push('missing topic');
  if (!TYPES.includes(q.type)) problems.push(`type must be one of ${TYPES.join(', ')}`);
  if (q.source !== undefined && !SOURCES.includes(q.source)) problems.push(`source must be one of ${SOURCES.join(', ')}`);

  const opts = q.options;
  if (!Array.isArray(opts) || opts.length < 2 || !opts.every(isText)) {
    problems.push('options must be an array of at least 2 non-empty strings');
    return problems;
  }
  if (new Set(opts.map((o) => o.trim().toLowerCase())).size !== opts.length) problems.push('duplicate options');

  if (!isIndex(q.correctAnswer, opts.length)) problems.push('correctAnswer is not a valid option index');

  if (q.type === 'multiple-choice') {
    const a = q.correctAnswers;
    if (!Array.isArray(a) || a.length < 2 || !a.every((i) => isIndex(i, opts.length)) || new Set(a).size !== a.length) {
      problems.push('multiple-choice needs correctAnswers: 2+ unique valid option indices');
    }
  }
  return problems;
}

/** Normalised text used to detect duplicate questions. */
export function questionKey(q) {
  return String(q.question).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}
