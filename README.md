# CertQuiz.ai — Cloud & AI Certification Practice Platform

> A browser-based practice platform for **52 certification exams** across Anthropic, Microsoft (Azure AI, Azure Core, Power Platform, GitHub), AWS, Google Cloud, CompTIA, Databricks, SAP, Salesforce and ServiceNow. A compact category browse page, timed quizzes, cheatsheets, a results dashboard, XP / badges, search, an AI tutor chat and a custom quiz generator. Progress is stored in the browser (`localStorage`) today; an optional Postgres + AI backend for Vercel is included and documented in [section 14](#14-backend--database).

---

## Table of Contents

1. [Features](#1-features)
2. [Tech Stack](#2-tech-stack)
3. [Quick Start](#3-quick-start)
4. [Routes](#4-routes)
5. [Project Structure](#5-project-structure)
6. [UI Overview](#6-ui-overview)
7. [Data & State Model](#7-data--state-model)
8. [Architecture](#8-architecture)
9. [Design System](#9-design-system)
10. [Extending the Project](#10-extending-the-project)
11. [Testing & Validation](#11-testing--validation)
12. [Deployment](#12-deployment)
13. [Known Limitations](#13-known-limitations)
14. [Backend & Database](#14-backend--database)

---

## 1. Features

| Area | What it does |
|---|---|
| **Exam catalogue** | 52 exams in one registry ([`lib/exam-registry.ts`](lib/exam-registry.ts)), grouped into 12 categories |
| **Homepage** | Compact hero, one card grid per category (code, title, question count, duration, level, Practice / Notes), "Request an exam" form, AI search, skills wall, progress dashboard |
| **Quizzes** | One generic route `/exam/[examId]` for every exam; 15-second sprint mode (draining timer, speed-bonus points, streaks), single- and multiple-choice, scenario text, explanations with live MS Learn links |
| **Guest limit** | Guests see the first 5 questions, then a sign-in wall (client-side auth, see [Known Limitations](#13-known-limitations)) |
| **Results** | Dashboard with per-exam stats, sparkline, topic breakdown, attempt history, and a per-question review |
| **Profile** | XP, levels, streaks, badges, certifications in progress, weak topics, editable avatar |
| **Cheatsheets** | `/learn` — per-vendor tabs with searchable concept cards |
| **Search** | `/search?q=` over the knowledge base and all question banks, merged with live MS Learn modules |
| **AI tutor** | `/chat` full page and a floating widget on every page; answers from the exam registry and question banks |
| **Inspire** | `/inspire` - Instagram-reels-style snap feed of founder quotes (each with a source), IBM history, achievements and recent acquisitions (Confluent, HRL Laboratories, HashiCorp, Red Hat), live AI/tech headlines from Hacker News, and downloadable phone/desktop wallpapers generated as SVG/PNG; double-tap to like, save, share, daily streak |
| **People directory** | Skills Wall > People tab: 1,222 dummy employees at IBM Bhubaneswar (70% SAP, 30% Microsoft, Salesforce, SAP SuccessFactors, ServiceNow, Power Platform AI) with skills, experience, availability and a Slack contact. Data is generated in `lib/talent-data.ts`; set `NEXT_PUBLIC_SLACK_TEAM_ID` to enable the "Message on Slack" deep link |
| **Mind map** | `/mindmap` — SVG radial map of topics and their questions |
| **Custom quiz** | `/custom-quiz` — paste text and get a generated, scored quiz (heuristic, not LLM) |
| **Dev KT** | `/kt` — in-app developer onboarding and architecture notes |
| **Study planner** | `/plan/[examId]` (the "Plan" link on every exam card) — set an exam date and weekly hours to get a live countdown and a roadmap that spreads the exam's topics over the weeks left; saved per exam in `localStorage` |

Exam categories: Anthropic Claude & MCP (6), Azure AI & GenAI (25), Azure Core & Developer (3), Power Platform (1), GitHub & Security (3), Databricks & Lakehouse (2), SAP Enterprise ERP (2), Salesforce CRM & AI (3), ServiceNow Cloud Platform (3).

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.2.7 (App Router) |
| UI | React 19.2.4, Tailwind CSS 4, Lucide icons |
| Language | TypeScript 5 (strict) |
| Fonts | Inter, Plus Jakarta Sans, JetBrains Mono (`next/font`) |
| Persistence | Browser `localStorage` today; Neon Postgres + pgvector backend built, not yet wired to the UI |
| Backend | Route Handlers, `@neondatabase/serverless`, zod; optional Anthropic / OpenAI over `fetch` |
| Testing | Vitest 4 + Testing Library (jsdom); PGlite for database tests |
| Lint | ESLint 9 + `eslint-config-next` |

> This Next.js version has breaking changes from older releases. Read the relevant guide in `node_modules/next/dist/docs/` before changing framework-level code (see [`AGENTS.md`](AGENTS.md)).

---

## 3. Quick Start

```bash
npm install
npm run dev            # http://localhost:3000

npm run build          # production build
npm start              # serve the production build

npm run lint           # ESLint
npm test               # Vitest, single run
npm run test:watch     # Vitest, watch mode
npm run test:coverage  # coverage for lib/ and components/
npx tsc --noEmit       # type-check
```

### Environment variables

Copy [`.env.example`](.env.example) to `.env.local`. Nothing is required to run the front end; the backend variables are optional:

| Variable | Purpose |
|---|---|
| `MS_LEARN_API_KEY` | Optional. The MS Learn Catalog API is public today |
| `NEXT_PUBLIC_APP_URL` | Optional. Absolute URLs for OG tags |
| `NEXT_PUBLIC_V1_URL` | Optional. URL of the frozen v1 deployment (git tag `v1`). When set, the header and footer show a "v1 UI" link; when empty the link is hidden |
| `NEXT_PUBLIC_SLACK_TEAM_ID` | Optional. Slack workspace ID; enables the "Message on Slack" link in the People directory |
| `NEXT_PUBLIC_SITE_URL` | Optional. Public origin (e.g. `https://certquiz.ai`) used for canonical URLs, Open Graph, `sitemap.xml` and `robots.txt`. Defaults to `http://localhost:3000`; set it in production |
| `DATABASE_URL` | Optional. Postgres connection string (Neon). Without it the `/api/*` data routes return 503; the rest of the app is unaffected |
| `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` | Optional. Generated answers in `/api/ai/chat` (falls back to the best-matching question) |
| `OPENAI_API_KEY` | Optional. Embeddings for semantic search |
| `CRON_SECRET` | Required for `/api/cron/maintenance` (Vercel Cron sends it as a bearer token) |

---

## 4. Routes

| Route | File | Purpose |
|---|---|---|
| `/` | `app/page.tsx` | Homepage (Server Component) |
| `/exam/[examId]` | `app/exam/[examId]/page.tsx` | Quiz for any exam in the registry |
| `/plan/[examId]` | `app/plan/[examId]/page.tsx` | Study planner: exam date, weekly hours, countdown, week-by-week roadmap |
| `/quiz` | `app/quiz/page.tsx` | AZ-900 quiz (direct JSON import) |
| `/learn` | `app/learn/page.tsx` | Cheatsheets |
| `/search` | `app/search/page.tsx` | Search (wrapped in `Suspense`) |
| `/results`, `/results/[resultId]` | `app/results/...` | Dashboard and result detail |
| `/profile` | `app/profile/page.tsx` | XP, badges, certifications, weak topics |
| `/chat` | `app/chat/page.tsx` | AI tutor |
| `/inspire` | `app/inspire/page.tsx` | Inspire feed: quotes, IBM facts, tech news |
| `/mindmap` | `app/mindmap/page.tsx` | Topic mind map |
| `/custom-quiz` | `app/custom-quiz/page.tsx` | Generate a quiz from pasted text |
| `/kt` | `app/kt/page.tsx` | Developer knowledge transfer |
| `GET /api/ms-learn[?cert=]` | `app/api/ms-learn/route.ts` | Server-side MS Learn module lookup, cached 24 h |
| `GET /api/news` | `app/api/news/route.ts` | Latest AI/tech headlines (Hacker News via Algolia), cached 15 min; empty list on error |
| `/api/health`, `me`, `attempts`, `bookmarks`, `plans`, `exam-requests`, `analytics`, `ai/chat`, `cron/maintenance` | `app/api/*/route.ts` | Database-backed backend; see [section 14](#14-backend--database) |

Old per-exam URLs (`/gh-300-quiz`, `/gh-600-quiz`, `/gh-900-quiz`, `/ab-900-quiz`, `/az-102-quiz`, `/az-204-quiz`) permanently redirect to `/exam/<id>` (see [`next.config.ts`](next.config.ts)).

---

## 5. Project Structure

```
microsoft-cert-quiz/
├── app/                        # Next.js App Router
│   ├── layout.tsx              # Root layout: ThemeProvider, Header, Footer, chatbot widget
│   ├── globals.css             # Design tokens, utilities, animations
│   ├── page.tsx                # Homepage
│   ├── api/                    # ms-learn, news + backend routes (health, me, attempts, bookmarks, plans, exam-requests, analytics, ai/chat, cron)
│   ├── inspire/                # Inspire feed page
│   ├── exam/[examId]/          # Generic quiz route
│   ├── plan/[examId]/          # Study planner route
│   ├── quiz/  learn/  search/  # AZ-900 quiz, cheatsheets, search
│   ├── results/  profile/      # Results dashboard + detail, profile
│   └── chat/  mindmap/  custom-quiz/  kt/
│
├── components/                 # React UI, grouped by feature
│   ├── layout/                 # header, footer, theme-provider (app chrome)
│   ├── home/                   # TaglineHero, ContentRow, ExamBrowser (search bar), RequestExam, home-data
│   ├── quiz/QuizShell.tsx      # Shared quiz-taking UI (15 s sprint mode)
│   ├── inspire/                # InspireFeed (snap feed + filters), InspireCard
│   ├── shared/                 # DashboardShell (progress dashboard)
│   ├── search/                 # GoogleAISearch
│   ├── ai-chatbot/             # Floating AI tutor widget
│   ├── auth/                   # LoginModal
│   ├── skills/                 # SkillsWall
│   └── ui/                     # Button, VendorLogos, HeroPosters
│
├── hooks/                      # use-auth, use-question-timer, use-inspire-state, use-learn-modules, use-countdown (unused)
│
├── lib/                        # Framework-agnostic logic
│   ├── exam-registry.ts        # All 52 exams: metadata (questions live in data/)
│   ├── quiz-logic.ts           # Scoring and answer helpers
│   ├── storage.ts              # localStorage CRUD for quiz results
│   ├── exam-plan.ts            # Study planner: countdown and week-by-week roadmap
│   ├── search.ts               # Search engine + MS Learn module matching
│   ├── knowledge-base.ts       # KB articles for search
│   ├── quiz-generator.ts       # Text → quiz generator
│   ├── ai-agent-engine.ts      # AI tutor engine
│   ├── auth-paywall.ts         # Auth state, guest limit, paywall rules
│   ├── user-tracker.ts         # XP, levels, streaks, badges
│   ├── ms-learn-client.ts      # MS Learn Catalog API client
│   ├── cdn-assets.ts           # Logo / imagery URLs
│   ├── utils.ts                # cn(), formatTime(), generateId(), shuffleArray()
│   ├── db/                     # database.ts (local repository), databricks-client.ts
│   ├── server/                 # Backend: Postgres client, API logic, AI retrieval (+ __tests__)
│   └── __tests__/              # Vitest unit tests
│
├── data/                       # Question banks: data/{vendor}/{level}/{exam-id}
│   ├── microsoft/  anthropic/  google/                    # *-questions.json
│   └── databricks/  ibm/  salesforce/  sap/  servicenow/  # *.ts exports
│       (each vendor has foundational/ and professional/)
│
├── types/                      # Question, QuizResult, etc.
├── scripts/                    # generate-exam-data.js, reorganize-data-folders.js
├── db/migrations/              # Postgres schema (001_init.sql)
├── docs/                       # database-requirements.md, Optimization.md, mslearn-realtime-data-plan.md
├── public/                     # Static assets
├── next.config.ts              # Image hosts + legacy URL redirects
├── vitest.config.ts            # Test config (jsdom, "@" alias)
└── eslint.config.mjs
```

Path alias: `@/` maps to the project root (for example `@/hooks/use-auth`, `@/components/quiz/QuizShell`).

---

## 6. UI Overview

Every page renders inside the root layout:

```
ThemeProvider
 ├─ Header            sticky top bar
 ├─ <main>{page}</main>
 ├─ Footer
 └─ AIChatbotWidget   floating button, bottom-right
```

### Header (`components/layout/header.tsx`)
Black gradient bar with a red logo mark. Left to right: logo, then either the search form or the nav (Exams dropdown, Cheatsheets, AI Tutor, Skills Wall, Dev KT, search icon, Sign In / account). Links collapse at smaller breakpoints. Mounts the global `LoginModal`.

### Homepage (`app/page.tsx`)
`TaglineHero` (headline and CTAs) → `ContentRow` (one card grid per category; each card always shows code, title, question count, duration and level, with Practice and Notes links) → `RequestExam` ("Can't find your exam?" form; requests are saved in `localStorage` by `lib/exam-requests.ts`) → AI search → `SkillsWall` → `DashboardShell`. The category sections are the `ROWS` constant at the top of the file. The exam search used here and by the AI search box is `lib/exam-search.ts`: codes match regardless of punctuation ("az104" finds AZ-104), and extra words narrow the results.

### Quiz (`components/quiz/QuizShell.tsx`)
1. Thin red progress bar under the header (answered / total)
2. Billboard banner: artwork, exam badge, title, "Question n of N", draining 15 s timer bar (green, amber, red)
3. Main grid: the question card on the left (scenario, question, options, reveal with explanation, Next / See Results) or the guest login wall; `SprintSidebar` (score, streak, result dots) on the right
4. Global `LoginModal`

Each question has 15 seconds (`QUESTION_SECONDS` in this file). Clicking an answer locks it; multiple-choice needs **Lock in**. When time runs out the question counts as wrong. A correct answer scores 100 + 5 per second left + a streak bonus (max 50). There is no going back. Keys A-Z / 1-9 pick an option.

### Other screens
- **Results / result detail:** summary cards, pass-rate bar, per-exam breakdown, attempt list; detail adds a score billboard, weak-topics panel and answer review.
- **Profile:** banner plus four tabs (Overview, My Certifications, Skills Wall, Weak Topics) and an Edit Profile screen.
- **Learn, Search, Chat, Mind map, Custom quiz, KT:** each file starts with a header comment describing its layout.

Section-level comments in the JSX mark each visual block.

---

## 7. Data & State Model

### Question banks

The JSON files under `data/{vendor}/{level}/{examId}-questions.json` are the **single source of truth** for every quiz. Nothing else holds question text: the quiz page (`lib/exam-question-loaders.ts`), the homepage counts and the AI engine (`lib/exam-question-banks.ts`) all read these files. Every bank has this shape:

```json
{
  "certificationId": "az-900",
  "title": "Optional title",
  "questions": [
    {
      "id": "az900-001",
      "question": "What is Microsoft Azure?",
      "type": "single-choice",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": 0,
      "explanation": "Why this is correct.",
      "topic": "Azure Fundamentals",
      "source": "static"
    }
  ]
}
```

`type: "multiple-choice"` questions also carry `correctAnswers` (2+ unique option indices).

**Keeping the dataset healthy.** `npm run dataset:validate` checks every bank (required fields, valid answer indices, no duplicate options or ids). The same rules run in the test suite (`lib/__tests__/dataset.test.ts`), which also fails if a registered exam has no bank, or if the registry, `lib/exam-question-banks.ts` and `lib/exam-question-loaders.ts` disagree.

**Weekly additions.** Put new questions in `data/incoming/<examId>.json` (format in [`data/incoming/README.md`](data/incoming/README.md)). The **Weekly question intake** workflow ([`.github/workflows/weekly-questions.yml`](.github/workflows/weekly-questions.yml)) runs every Monday 06:00 UTC, merges them with `npm run dataset:ingest` (validates, skips duplicate questions, continues the id numbering), runs the tests and opens a pull request. It does nothing when `data/incoming/` is empty. Run it manually from the Actions tab, or locally with `npm run dataset:ingest -- --dry-run` to preview. The repo needs Settings → Actions → General → "Allow GitHub Actions to create and approve pull requests".

### Types ([`types/`](types))

```typescript
interface Question {
  id: string;
  question: string;
  type: 'single-choice' | 'multiple-choice';
  options: string[];
  correctAnswer: number;          // single-choice: index of the correct option
  correctAnswers?: number[];      // multiple-choice: sorted correct indices
  explanation: string;
  topic: string;
  scenario?: string;              // optional case-study text
  source?: 'static' | 'dump';
}

interface QuizResult {
  id: string;
  certificationId: string;
  score: number;                  // percentage 0–100
  correctCount: number;
  totalQuestions: number;
  timeTaken: number;              // seconds
  completedAt: string;            // ISO 8601
  answers: QuestionAnswer[];      // denormalised so detail pages need no re-join
}
```

### Exam registry

`ExamMeta` (id, code, category, level, title, description, topics, duration, passing score, accent colour, `quizHref`, `learnHref`, `docUrl`, `questions`) is the single source of truth. Helpers: `ALL_EXAMS`, `getExamById()`, `getExamsByCategory()`.

### Server-side data

The Postgres schema ([`db/migrations/001_init.sql`](db/migrations/001_init.sql)) mirrors these client models: attempts and per-question answers replace `quiz-results`, `bookmarks` and `study_plans` replace the bookmark and plan keys, `exam_requests` replaces `certquiz-exam-requests`, and XP / level / streak are derived rather than stored. See [section 14](#14-backend--database).

### localStorage keys

| Key | Owner | Content |
|---|---|---|
| `quiz-results` | `lib/storage.ts` | `QuizResult[]` |
| `certquiz_user_profile` | `lib/db/database.ts` | Profile, XP, certification status |
| `certquiz_bookmarks` | `lib/db/database.ts` | Bookmarked questions |
| `certquiz_activity_log` | `lib/db/database.ts` | Activity events |
| `theme` | `theme-provider.tsx` | `light` or `dark` |
| `certquiz-exam-requests` | `lib/exam-requests.ts` | Exams requested through the home-page form |
| `certquiz-exam-plans` | `lib/exam-plan.ts` | Study plan per exam (exam date, hours per week) |

---

## 8. Architecture

### Rendering model

| Piece | Mode |
|---|---|
| `/` homepage, `footer.tsx` | Server Component |
| Quiz, learn, search, results, profile, chat, mindmap, custom-quiz, kt | Client Components (`'use client'`) |
| `/search` | Client Component inside `<Suspense>` (`useSearchParams`) |
| `/api/ms-learn` | Route Handler (server) |

### Taking a quiz

```
/exam/[examId]  →  getExamById() → shuffleArray(questions)
      │
      ▼
<QuizShell>  answers kept in useState (Map<questionId, index>)
      │  last question -> See Results
      ▼
calculateQuizResult()        lib/quiz-logic.ts
saveQuizResult()             lib/storage.ts
db.updateCertStatus()        lib/db/database.ts
syncUserStatsOnQuizCompletion()   lib/user-tracker.ts   (XP, streak, badges)
      │
      ▼
router.push('/results/<id>')
```

`useLearnModules(certId)` fetches `/api/ms-learn?cert=` once per quiz and `findBestModule()` picks the "Learn more" link for the current topic. The quiz works without it.

### Auth and guest limit

`hooks/use-auth.ts` wraps `lib/auth-paywall.ts`. Plans are `guest`, `free` and `lifetime`. Guests are limited to 5 questions per quiz (`QuizShell` shows the login wall). State is stored in the browser.

### Search

`search(query)` in `lib/search.ts` scores knowledge-base articles and question banks, and `mergeLearnResults()` blends in live MS Learn modules. Results split into articles and questions for rendering.

### SEO

`lib/seo.ts` holds the site URL and the metadata and JSON-LD builders. The root `app/layout.tsx` sets the title template (`%s | CertQuiz.ai`), description, Open Graph, Twitter card and a `WebSite` JSON-LD block. Client-component pages get their metadata from a small server `layout.tsx` next to them (`learn`, `search`, `chat`, `custom-quiz`, `quiz`, `mindmap`, `kt`, `results`, `profile`). `/exam/[examId]` and `/plan/[examId]` use `generateMetadata` from the exam registry; exam pages also emit `Course` JSON-LD, and unknown ids are `noindex`. `app/sitemap.ts` lists the main pages plus every exam, and `app/robots.ts` blocks `/api/`, `/results`, `/profile` and `/plan/`. Icon-only and ambiguous controls carry `title` and `aria-label` tooltips.

### Theme

`ThemeProvider` reads `localStorage.theme` (or the OS preference) and toggles the `dark` class on `<html>`. Colours are CSS variables in `app/globals.css`.

---

## 9. Design System

Netflix black and red with a touch of IBM blue. The whole theme is defined in one block at the top of [`app/globals.css`](app/globals.css):

- **Tokens** (`:root`): `--background`, `--surface`, `--border`, `--brand` (`#e50914`), `--ibm-blue` (`#0f62fe`) and so on.
- **Tailwind names** (`@theme`): `bg-brand`, `text-ibm`, `bg-nf-surface`, `border-nf-line` and others.
- **Palette remap**: Tailwind's `blue`, `sky`, `cyan` and `slate` ramps are redefined as IBM Carbon blues and neutral Netflix blacks, so every existing `bg-blue-600` or `text-slate-400` follows the theme.

To re-skin the app, edit that block only; avoid hard-coded hex values in components. Each exam still carries its own `accentHex` in the registry.

| Variable | Dark value | Use |
|---|---|---|
| `--background` | `#050811` | Page background |
| `--surface` | `#0a0f1d` | Cards, panels |
| `--border` | `#1e293b` | Borders |
| `--muted` | `#94a3b8` | Secondary text |
| `--accent` | `#3b82f6` | Interactive accent |
| `--accent-cyan` | `#38bdf8` | Highlights |

Utilities and animations in `app/globals.css`: `.display-heading`, `.gradient-text`, `.glow-blue`, `.card-lift`, `.border-shimmer`, `.section-line`, `.no-scrollbar`, `.nf-card`, `.animate-ken-burns`, `.animate-fade-up`. Reduced-motion users get these animations disabled.

Shared primitives: [`components/ui/Button.tsx`](components/ui/Button.tsx) (primary / secondary / outline / ghost / danger; sm / md / lg), [`VendorLogos.tsx`](components/ui/VendorLogos.tsx), [`HeroPosters.tsx`](components/ui/HeroPosters.tsx).

---

## 10. Extending the Project

### Add a new exam

1. **Create the question bank** in `data/{vendor}/{foundational|professional}/`: `xx-000-questions.json` with `{ "certificationId": "xx-000", "questions": [...] }`. The file name prefix and `certificationId` must both equal the exam id.
2. **Register it** in three places: an entry in `EXAMS_REGISTRY` in `lib/exam-registry.ts` (`quizHref: '/exam/xx-000'`; extend `ExamCategory` and `EXAM_CATEGORIES` for a new category), an import and map entry in `lib/exam-question-banks.ts`, and a loader in `lib/exam-question-loaders.ts`. `npm test` fails if any of the three is missing.
3. **Done for the quiz.** `/exam/[examId]` serves it automatically. Homepage rows pick it up by category; to add a new row, edit `ROWS` in `app/page.tsx`.
4. Optional:
   - Seconds per question: `QUESTION_SECONDS` in `components/quiz/QuizShell.tsx` (default 15)
   - Inspire content: `lib/inspire-content.ts` (every entry needs a `source`)
   - Header dropdown: `examsMenu` in `components/layout/header.tsx`
   - Poster image: `components/home/home-data.ts`
   - Cheatsheet: a tab in `app/learn/page.tsx`
   - Search articles: entries in `lib/knowledge-base.ts`

### Generating question banks

`node scripts/generate-exam-data.js` writes the Anthropic and Azure AI JSON banks into `data/{vendor}/{level}/`.

### Adding a backend

The backend now exists: see [section 14](#14-backend--database). To connect the UI, replace the internals of `lib/storage.ts` and `lib/db/database.ts` with calls to the `/api/*` routes; callers stay unchanged. `lib/db/databricks-client.ts` contains a Databricks / Unity Catalog analytics client for streaming attempts to Delta Lake.

---

## 11. Testing & Validation

```bash
npm test                # 15 test files, 155 tests
npx tsc --noEmit        # type-check
npm run lint
```

Front-end tests in `lib/__tests__` cover `quiz-logic`, `search`, `storage`, `utils`, the dataset, exam plans / requests / search and vendors. Backend tests in `lib/server/__tests__` run the real migration and SQL against an in-process Postgres with pgvector ([PGlite](https://pglite.dev)), so no database or network is needed. They cover gamification rules, request validation, attempt grading and idempotency, rate limiting, content sync, hybrid retrieval and every route handler. Vitest picks up `**/__tests__/**/*.test.{ts,tsx}`.

---

## 12. Deployment

### Vercel

```bash
npx vercel            # preview
npx vercel --prod     # production
```

### CI/CD (GitHub Actions)

[`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml) verifies and deploys every push:

| Trigger | What runs |
| --- | --- |
| Push to any branch (e.g. `v2`) | typecheck, lint, tests, build, then a **preview** deploy |
| Push to `master` | the same checks, then a **production** deploy to your Vercel production domain |
| Manual run (Actions tab) | pick `preview` or `production` |

The workflow deploys with the Vercel CLI, so it doesn't need the Vercel GitHub app. Set these once under **Settings > Secrets and variables > Actions**:

| Secret | Value |
| --- | --- |
| `VERCEL_TOKEN` | Token from https://vercel.com/account/tokens |
| `VERCEL_ORG_ID` | `orgId` in `.vercel/project.json` |
| `VERCEL_PROJECT_ID` | `projectId` in `.vercel/project.json` |

To require a human approval before each production deploy, add **Required reviewers** to the `production` environment (Settings > Environments). Lint is non-blocking until the few existing lint errors are fixed.

Merging to `master` replaces production. To keep v1 live, deploy the `v1` git tag to its own Vercel project first and point `NEXT_PUBLIC_V1_URL` at it.

For the backend, add a Neon database in Vercel (Storage), set `CRON_SECRET` (and optionally `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`), then run `npm run db:setup` once. [`vercel.json`](vercel.json) registers the daily maintenance cron.

### Self-hosted

```bash
npm run build
npm start
```

For a container, enable `output: 'standalone'` in `next.config.ts` and copy `.next/standalone` and `.next/static` into a Node 20 image. The app uses a Route Handler (`/api/ms-learn`), so `output: 'export'` (fully static) is not suitable unless that route is removed.

---

## 13. Known Limitations

| Limitation | Impact |
|---|---|
| The UI is not yet wired to the backend | The `/api/*` routes and Postgres schema exist and are tested, but pages still read and write `localStorage`; see [section 14](#14-backend--database) |
| Progress and auth live in `localStorage` | Data is per browser and is lost if storage is cleared; the sign-in and paywall are client-side only and are not real security |
| Backend identity is an anonymous cookie | Per browser, not per person; fine for study progress, not for payments or a server-enforced paywall |
| Two result keys exist (`quiz-results` in `storage.ts`, `quiz_results` in `database.ts`) | Worth consolidating when a backend is added |
| Some UI copy still says "38 certifications" while the registry holds 52 | Cosmetic; found in `app/exam/[examId]/page.tsx`, `lib/auth-paywall.ts`, `app/kt/page.tsx` |
| Custom quiz generator is heuristic, not LLM-based | Quality depends on the input text structure |
| Knowledge-base search articles cover only AZ-900, AB-900, AZ-102 and AZ-204 | Other vendors are searchable by question text only |
| Test coverage limited to `lib/` | No component or end-to-end tests |
| No accessibility audit | Keyboard and screen-reader behaviour untested |

---

## 14. Backend & Database

A serverless backend for Vercel is implemented alongside the existing front end: Postgres (Neon) for data, pgvector for semantic search, and optional Anthropic / OpenAI calls for AI. It is **built and tested but not yet called by any page**. Full rationale, requirements and data model: [`docs/database-requirements.md`](docs/database-requirements.md).

### Architecture

| Concern | Decision |
|---|---|
| Database | Neon Postgres over HTTP (`@neondatabase/serverless`): one stateless fetch per query, no connection pool to exhaust. No ORM |
| Schema | Forward-only SQL migrations in [`db/migrations/`](db/migrations/001_init.sql), applied by `npm run db:migrate` |
| Content | Git JSON stays the source of truth. `npm run db:seed` upserts exams and questions (hash-based, idempotent); removed questions are deactivated, never deleted |
| Grading | Server-side. The client sends selected options only; score, XP and badges are computed in `lib/server/attempts.ts` |
| Counters | XP, level and streak are derived from the append-only `quiz_attempts` table, so concurrent requests cannot corrupt them |
| Idempotency | `POST /api/attempts` is keyed on `(user, clientId)`; a retry returns the stored result |
| Identity | Anonymous httpOnly `cq_uid` cookie mapped to a `users` row; `users.external_id` is reserved for a future auth provider |
| AI | Hybrid retrieval (Postgres full-text + pgvector, fused with reciprocal-rank fusion). Anthropic / OpenAI are called with `fetch`, no SDKs. Without keys the chat endpoint still answers with the best-matching question |
| Abuse control | DB-backed fixed-window rate limit (20 chat requests / 60 writes per minute per user), shared across serverless instances |

### API

| Endpoint | Purpose | Auth |
|---|---|---|
| `GET /api/health` | Readiness: database reachable, which AI integrations are configured | none |
| `GET /api/me` | Profile: XP, level, streak, badges, per-exam readiness, weak topics, recent attempts | cookie |
| `POST /api/attempts`, `GET /api/attempts?examId=&limit=` | Grade and record a quiz; attempt history | cookie |
| `GET/POST/DELETE /api/bookmarks` | Bookmarked questions | cookie |
| `GET/PUT/DELETE /api/plans` | Study plans | cookie |
| `POST/GET /api/exam-requests` | Request an exam; public demand ranking (no user data) | cookie / none |
| `GET /api/analytics?examId=` | Aggregate-only stats: hardest questions, pass rate per exam | none |
| `POST /api/ai/chat` | Question-bank-grounded assistant with citations; stores the conversation | cookie, rate-limited |
| `GET /api/cron/maintenance` | Daily: purge rate limits, embed new questions | `CRON_SECRET` bearer |

Errors are JSON `{ "error": string }`: 400 validation or malformed JSON, 404, 409, 429 with `Retry-After`, 503 when `DATABASE_URL` is unset.

### Setup

```bash
# 1. Vercel → Storage → create a Neon database and connect it (sets DATABASE_URL),
#    or paste a connection string into .env.local for local use.
# 2. Apply the schema and load the question banks:
npm run db:setup        # = db:migrate + db:seed (both safe to re-run)
# 3. Restart `npm run dev` (env files are read at startup) and check:
curl http://localhost:3000/api/health
```

| Script | Purpose |
|---|---|
| `npm run db:migrate` | Apply pending `db/migrations/*.sql` |
| `npm run db:seed` | Sync `lib/exam-registry.ts` + `data/**/*-questions.json` into Postgres |
| `npm run db:setup` | Both of the above |

### Server code (`lib/server/`)

| File | Role |
|---|---|
| `db.ts` | Neon client behind a small `Db` interface (`query`, transactional `batch`); `setDb()` swaps in a test database |
| `http.ts` | Route wrappers (`authed`, `open`), error mapping, anonymous identity cookie |
| `validation.ts` | zod request schemas |
| `attempts.ts`, `progress.ts`, `gamification.ts` | Grading, XP / level / streak / badges, profile read model |
| `content-sync.ts`, `migrate.ts` | Seed projection and migration runner |
| `ai.ts`, `rate-limit.ts` | Retrieval, embeddings, Anthropic call; shared rate limiter |

### Next steps

- Wire `QuizShell` to `POST /api/attempts` and `/results`, `/profile` to `GET /api/me`, with a one-time import of existing `localStorage` results.
- Add real authentication (Auth.js / Clerk) and server-enforced paywall; link accounts through `users.external_id`.
- On Vercel Hobby, cron runs once a day and embeds 96 questions per run, so the first embedding backfill takes about 8 days; call the cron route manually with the secret to speed it up.

---

## License

Educational project for certification preparation. Not affiliated with Microsoft, Anthropic, Databricks, SAP, Salesforce, ServiceNow or any other vendor named here.

Questions are written for study purposes. Always verify content against each vendor's official documentation before sitting an exam.
