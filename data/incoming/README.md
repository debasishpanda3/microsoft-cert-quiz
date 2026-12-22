# Incoming questions

Drop new questions here as `<examId>.json` (for example `az-104.json`). Every Monday the
**Weekly question intake** workflow merges them into the exam's bank under `data/<vendor>/<level>/`
and opens a pull request. Run it yourself any time with `npm run dataset:ingest`.

```json
[
  {
    "question": "Which feature prevents accidental deletion of a resource?",
    "type": "single-choice",
    "options": ["Resource lock (CanNotDelete)", "Tag", "Budget", "Diagnostic setting"],
    "correctAnswer": 0,
    "explanation": "A CanNotDelete lock blocks deletion.",
    "topic": "Identity & Governance"
  }
]
```

- The file is an array of questions, or `{ "questions": [...] }`.
- `id` is optional and continues the bank's numbering. `source` defaults to `static`.
- `type: "multiple-choice"` also needs `correctAnswers`: 2 or more unique option indices.
- Questions whose text already exists in the bank are skipped.
- If any question in a file is invalid, nothing from that file is merged and the file stays here.
- `<examId>` must match an exam in `lib/exam-registry.ts` that already has a bank. To add a brand-new exam, see README, "Add a new exam".

Check a batch without changing anything: `npm run dataset:ingest -- --dry-run`.
