# Database & Backend — Requirements Analysis

Status: implemented in `db/migrations/001_init.sql`, `lib/server/*`, `app/api/*`.
Verified against the repository as of this change (55 question banks, 715 questions, 52 registry exams).

## 1. Current state (what the analysis is based on)

| Concern | Today | Source |
| --- | --- | --- |
| Questions / exams | Static JSON in `data/**/-questions.json` + `lib/exam-registry.ts`, bundled into the app | `lib/exam-question-loaders.ts` |
| Quiz results | `localStorage` key `quiz_results` | `lib/storage.ts` |
| Profile, XP, streak, badges | `localStorage` `certquiz_user_profile` | `lib/db/database.ts`, `lib/user-tracker.ts` |
| Bookmarks, activity log | `localStorage` | `lib/db/database.ts` |
| Study plans | `localStorage` `certquiz-exam-plans` | `lib/exam-plan.ts` |
| Exam requests | `localStorage` (code comment: "swap for an API call when one exists") | `lib/exam-requests.ts` |
| Auth / paywall | `localStorage` `certquiz_auth_state` (client-trusted) | `lib/auth-paywall.ts` |
| AI chat | Keyword scoring over all questions, in the browser | `lib/ai-agent-engine.ts` |
| Hosting | Vercel (`.vercel/project.json`, CI deploys with the Vercel CLI) | `.github/workflows/ci-cd.yml` |

Consequences: progress is lost per browser/device, there is no cross-user signal (which exams or questions
matter), "request an exam" goes nowhere, scores and the paywall are forgeable from DevTools, and the chatbot
has no semantic understanding. `lib/db/database.ts` is a *facade named db* over localStorage; there is no real
database, and `better-sqlite3` was never used (removed from dependencies).

## 2. Functional requirements

| ID | Requirement | Priority | Delivered by |
| --- | --- | --- | --- |
| F1 | Persist quiz attempts and per-question answers across devices/sessions | Must | `quiz_attempts`, `attempt_answers`, `POST /api/attempts` |
| F2 | Grade on the server so scores/XP cannot be forged | Must | `lib/server/attempts.ts` |
| F3 | XP, level, streak, badges, per-exam readiness, weak topics | Must | derived in `lib/server/progress.ts` |
| F4 | Bookmarks and study plans per user | Should | `bookmarks`, `study_plans`, `/api/bookmarks`, `/api/plans` |
| F5 | Capture "request an exam" and rank demand | Should | `exam_requests`, `/api/exam-requests` |
| F6 | AI study assistant grounded in the question bank, with citations | Should | `/api/ai/chat`, `lib/server/ai.ts` |
| F7 | Semantic (vector) search over questions | Should | `question_embeddings` (pgvector) + cron embedder |
| F8 | Aggregate analytics: hardest questions, pass rate per exam | Could | views `question_stats`, `/api/analytics` |
| F9 | Keep DB content in sync with the git-managed JSON banks | Must | `lib/server/content-sync.ts`, `npm run db:seed` |
| F10 | Accounts / SSO / payments | Later | `users.external_id`, `users.plan` reserved; **not** built |

## 3. Non-functional requirements

| Area | Requirement | Decision |
| --- | --- | --- |
| Platform | Runs on Vercel serverless; no long-lived processes or local files | Neon Postgres over HTTP (`@neondatabase/serverless`); no ORM, no pool |
| Connections | Many short-lived function instances must not exhaust DB connections | HTTP driver = one stateless fetch per query; transactions via `sql.transaction([...])` |
| Cold start | Small server bundle | No SDKs: Anthropic/OpenAI called with `fetch`; `zod` is the only new runtime dep besides the driver |
| Integrity | Concurrent/retried requests must not corrupt state | Append-only attempts, derived counters, `UNIQUE(user_id, client_id)` idempotency, transactional batches |
| Privacy | No PII needed to use the app | Anonymous device identity; email optional; analytics endpoints are aggregate-only |
| Security | Validate all input; no SQL injection; protect cron | zod schemas, parameterised queries only, `CRON_SECRET` bearer check, httpOnly+SameSite cookie |
| Abuse | AI endpoint costs money | DB-backed fixed-window rate limit (20 chat/min, 60 writes/min per user) shared across instances |
| Resilience | AI is optional | Without keys the API still answers (full-text match); upstream failure falls back; embeddings optional |
| Content safety | Question edits must not break history | Soft-deactivate (`is_active=false`) instead of delete; history stores denormalised `topic`, no FK to `questions` |
| Operability | Reproducible schema, testable | Forward-only SQL migrations; tests run the real migration on PGlite |
| Scale | Hundreds of thousands of attempts | Indexed by `(user_id, completed_at)`, `(user_id, exam_id)`; HNSW index for vectors; ~715 questions fit trivially |

## 4. Data model

```mermaid
erDiagram
  users ||--o{ quiz_attempts : takes
  quiz_attempts ||--o{ attempt_answers : contains
  users ||--o{ bookmarks : saves
  users ||--o{ study_plans : plans
  users ||--o{ user_badges : earns
  badges ||--o{ user_badges : awarded_as
  users ||--o{ exam_requests : submits
  users ||--o{ ai_conversations : owns
  ai_conversations ||--o{ ai_messages : has
  exams ||--o{ questions : contains
  questions ||--o| question_embeddings : embedded_as
```

Design decisions that matter:

1. **Content is a projection, not the source of truth.** Git JSON stays authoritative (the existing
   `dataset:validate` / `dataset:ingest` workflow is untouched); `npm run db:seed` upserts it using a
   `content_hash`, so re-running is a no-op and only changed questions are written (and later re-embedded).
2. **No foreign keys from user data to content.** `quiz_attempts.exam_id`, `attempt_answers.question_id`,
   `bookmarks.question_id` are plain text. Renaming/removing a question cannot cascade into or block a
   user's history. `attempt_answers.topic` is denormalised for the same reason.
3. **XP, level and streak are derived**, not stored. `SUM(xp_awarded)` and distinct attempt days are the
   source; two simultaneous requests can never lose an update. Rules mirror `lib/user-tracker.ts`
   (+50, +score, +50 on ≥70%; level N needs N×200 XP; streak counts UTC days).
4. **Single and multiple choice share one shape:** `correct_answers smallint[]` (sorted). Grading is
   set-equality, so option order never matters.
5. **Vectors:** `vector(1536)` for `text-embedding-3-small` with an HNSW cosine index. Retrieval fuses
   Postgres full-text rank and vector rank with reciprocal-rank fusion, so it works with zero embeddings.
6. **Rate limits live in Postgres** (`rate_limits`) because per-instance memory is useless on serverless.

## 5. API surface

| Method & path | Purpose | Auth |
| --- | --- | --- |
| `GET /api/health` | readiness (DB reachable, which AI integrations are configured) | none |
| `GET /api/me` | profile, XP/level/streak/badges, readiness, weak topics, recents | cookie |
| `POST /api/attempts` | grade + record a quiz (idempotent on `clientId`) | cookie |
| `GET /api/attempts?examId=&limit=` | attempt history | cookie |
| `GET/POST/DELETE /api/bookmarks` | bookmarks | cookie |
| `GET/PUT/DELETE /api/plans` | study plans | cookie |
| `POST /api/exam-requests` / `GET` | request an exam / public demand ranking | cookie / none |
| `GET /api/analytics?examId=` | aggregate-only stats | none (CDN cached 5 min) |
| `POST /api/ai/chat` | grounded assistant, stores conversation + citations | cookie, rate-limited |
| `GET /api/cron/maintenance` | purge rate limits, embed new questions | `CRON_SECRET` |

Errors are JSON `{ "error": string }` with 400 (validation / malformed JSON), 404, 409, 429 (+`Retry-After`),
503 (database not configured), never leaking internals on 500.

## 6. Identity model and its limits

An httpOnly `cq_uid` cookie (random UUID, 2 years) maps to a `users` row. This gives cross-session
persistence without sign-up, but it is **per browser**, not per person, and anyone holding the cookie *is*
that user. That is acceptable for study progress; it is **not** sufficient for payments or the paywall.
`users.external_id` and `users.plan` are in place so Auth.js/Clerk can be added later and the anonymous
row merged without a schema change. The existing client-side `lib/auth-paywall.ts` remains untrusted.

## 7. Deployment on Vercel

1. Vercel → Storage → create **Neon** Postgres and connect it (injects `DATABASE_URL`). pgvector is enabled
   by the migration (`CREATE EXTENSION vector`).
2. Set `CRON_SECRET`; optionally `ANTHROPIC_API_KEY` (generated answers) and `OPENAI_API_KEY` (embeddings).
3. Run once from a machine with `DATABASE_URL` in `.env.local`: `npm run db:setup` (migrate + seed). Re-run
   `npm run db:seed` after content changes (safe to automate in CI).
4. `vercel.json` registers the daily maintenance cron (03:00 UTC). Vercel sends the bearer secret itself.

## 8. Not done / follow-ups (deliberately out of scope)

- **The UI still reads localStorage.** The backend is complete and tested but no page calls it yet. Wiring
  `QuizShell` → `POST /api/attempts` and `/results` → `GET /api/me` is the next step, ideally with a
  one-time import of existing localStorage results for returning users.
- Real authentication, payments and a server-enforced paywall (F10).
- Cron on Vercel Hobby is limited to once per day, so a large initial embedding backfill (96 questions per
  run) takes ~8 days there; run the cron route manually with the bearer secret to speed it up.
- Row-level security is not used: all access goes through server routes that scope every query by `user_id`.
- Retention/erasure: `ON DELETE CASCADE` from `users` removes a user's data; no UI/endpoint for it yet.
