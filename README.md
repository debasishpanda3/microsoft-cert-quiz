# CertQuiz — Microsoft Certification Practice Platform

> A fully client-side, zero-backend web application for practising Microsoft Azure and Power Platform certification exams. Features curated quizzes, interactive cheatsheets, a results dashboard, full-text search, and an AI-free custom quiz generator that turns any pasted text into a scored quiz.

---

## Table of Contents

1. [Project Goal](#1-project-goal)
2. [What Was Achieved](#2-what-was-achieved)
3. [Tech Stack](#3-tech-stack)
4. [Quick Start](#4-quick-start)
5. [Feature Guide](#5-feature-guide)
6. [Project Structure](#6-project-structure)
7. [Data & State Model](#7-data--state-model)
8. [Architecture & KT](#8-architecture--kt)
9. [Design System](#9-design-system)
10. [Best Practices & Code Review](#10-best-practices--code-review)
11. [Extending the Project](#11-extending-the-project)
12. [Deployment](#12-deployment)
13. [Known Limitations](#13-known-limitations)

---

## 1. Project Goal

CertQuiz started as a minimal AZ-900 quiz app and evolved into a full study platform. The core goals are:

| Goal | Status |
|---|---|
| Provide free, browser-only practice quizzes for Microsoft certs | ✅ |
| Cover AZ-900, AB-900, AZ-102, AZ-204 with 20–40 questions each | ✅ |
| Provide per-topic cheatsheets linked to official MS Learn | ✅ |
| Track quiz history with score trends and per-topic accuracy | ✅ |
| Let users search across all questions and concepts | ✅ |
| Let users generate quizzes from any pasted text | ✅ |
| Run with zero backend — no server, no database, no API keys | ✅ |
| Support light/dark mode respecting system preference | ✅ |

---

## 2. What Was Achieved

### Quizzes (4 certifications)

| Exam | Title | Questions | Theme |
|---|---|---|---|
| AZ-900 | Microsoft Azure Fundamentals | 20 | Blue |
| AB-900 | Microsoft Power Platform Fundamentals | 40 | Purple |
| AZ-102 | Microsoft Azure Administrator | 20 | Teal |
| AZ-204 | Developing Solutions for Microsoft Azure | 20 | Orange |

Each quiz features: topic badge, A/B/C/D letter options, progress bar, question overview grid with answered/unanswered legend, and breadcrumb to the related cheatsheet.

### Learn (Cheatsheets)

A single `/learn` page with 4 tabs. Each tab contains:
- Exam metadata card (passing score, duration, question count, price)
- Domain weight breakdown
- Thematic section cards (6–8 sections per cert) with term → definition rows
- Direct MS Learn module links per section

### Results Dashboard

- Per-certification stat cards with best score, attempt count, last attempt date
- SVG sparkline showing score progression across attempts
- Per-topic accuracy bars colour-coded green/amber/red
- Full attempt history table with pass/fail badge
- Expandable per-answer detail view with collapsible "Study Hint" per wrong answer

### Search

Full-text keyword search across all 100 quiz questions and 35 knowledge-base articles. Instant results as you type (220 ms debounce). Article cards show expandable detail + MS Learn link + quiz CTA. Question cards show "Reveal answer" toggle with highlighted correct option + explanation.

### Custom Quiz Generator

Four-step flow — Configure → Generating → Quiz → Results:
- Paste any text (article, notes, docs) — min 150 characters
- Choose 5 / 10 / 15 / 20 questions
- Choose Easy / Medium / Hard / Mixed difficulty
- Generator analyses sentences, detects up to 4 topic categories, and produces three question templates: Definition (`What is X?`), Fill-blank (`Complete: _____`), Factual (`Which is TRUE?`)
- Results screen with SVG score ring, per-topic accuracy bars, per-question review with source sentence reveal

---

## 3. Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | Next.js (App Router) | 16.2.7 |
| Language | TypeScript | 5.x |
| Styling | Tailwind CSS | 4.x |
| UI Icons | Lucide React | 1.17.0 |
| Class merging | clsx + tailwind-merge | latest |
| Runtime | React | 19.2.4 |
| Persistence | Browser localStorage | — |
| Fonts | Geist Sans + Geist Mono (via `next/font`) | — |

**Zero runtime dependencies** beyond the above. No database, no API, no auth service.

---

## 4. Quick Start

```bash
# Clone / navigate to project
cd microsoft-cert-quiz

# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm run dev

# Type-check (zero errors expected)
npx tsc --noEmit

# Production build
npm run build

# Serve production build
npm start

# Lint
npm run lint
```

---

## 5. Feature Guide

### Taking a Certification Quiz

1. Open the header **Quizzes** dropdown → pick a cert (AZ-900, AB-900, AZ-102, AZ-204)
2. Answer questions by clicking an option — A/B/C/D letter badges turn purple on selection
3. Use **Previous / Next** or click any number in the question grid to jump
4. The **Submit Quiz** button activates only when every question is answered
5. Results are saved to `localStorage` automatically

### Using the Learn Page

1. Navigate to `/learn` (or click a cert in the **Learn** dropdown)
2. Switch tabs with the pill selector — the URL query `?tab=az-900` deep-links to a specific exam
3. Each section card has an **MS Learn** link to the official module
4. The **Study Tip** banner at the bottom links back to the quiz

### Reading Your Results

- `/results` — dashboard with per-cert cards and full history
- Click any row → `/results/[id]` — detail page with:
  - Score ring (animated SVG)
  - Weak topics panel
  - All / Wrong-only toggle
  - Per-question collapsible Study Hints

### Searching

- Click the 🔍 icon in the header → type query → press Enter or click Search
- Navigates to `/search?q=your+query`
- Click suggested topic chips to pre-populate the search
- Results split into **Concepts & Articles** and **Practice Questions** sections

### Custom Quiz Generator

1. Navigate to `/custom-quiz` (header → Quizzes → Custom Quiz)
2. Paste study material (min 150 characters, any language)
3. Set question count (5 / 10 / 15 / 20) and difficulty (Easy / Medium / Hard / Mixed)
4. Click **Generate** — questions appear in under a second
5. Take the quiz, then review wrong answers with the source sentence shown

---

## 6. Project Structure

```
microsoft-cert-quiz/
│
├── app/                            # Next.js App Router pages
│   ├── layout.tsx                  # Root layout — ThemeProvider, Header, Footer
│   ├── globals.css                 # Design tokens + global utilities
│   ├── page.tsx                    # Homepage (Server Component)
│   │
│   ├── quiz/page.tsx               # AZ-900 quiz
│   ├── ab-900-quiz/page.tsx        # AB-900 quiz (40 questions)
│   ├── az-102-quiz/page.tsx        # AZ-102 quiz
│   ├── az-204-quiz/page.tsx        # AZ-204 quiz
│   │
│   ├── learn/page.tsx              # 4-tab cheatsheet page
│   ├── custom-quiz/page.tsx        # Custom quiz generator (4-step flow)
│   ├── search/page.tsx             # Search page (Suspense-wrapped)
│   │
│   └── results/
│       ├── page.tsx                # Results dashboard
│       └── [resultId]/page.tsx     # Per-result detail page
│
├── components/
│   ├── layout/
│   │   ├── header.tsx              # Sticky nav — dropdowns, search bar, theme toggle
│   │   └── footer.tsx              # 4-column footer (Server Component)
│   └── theme-provider.tsx          # Context: theme state + toggleTheme()
│
├── data/                           # Static JSON question banks (imported at build time)
│   ├── az-900-questions.json       # 20 questions — certificationId: "az-900"
│   ├── ab-900-questions.json       # 40 questions — certificationId: "ab-900"
│   ├── az-102-questions.json       # 20 questions — certificationId: "az-102"
│   └── az-204-questions.json       # 20 questions — certificationId: "az-204"
│
├── lib/                            # Pure TypeScript modules
│   ├── utils.ts                    # cn(), formatTime(), generateId(), shuffleArray()
│   ├── storage.ts                  # localStorage CRUD for QuizResult[]
│   ├── quiz-logic.ts               # calculateQuizResult(), areAllQuestionsAnswered()
│   ├── knowledge-base.ts           # 35 KBEntry records + kbCerts const
│   ├── search.ts                   # Keyword search engine (KB + questions)
│   └── quiz-generator.ts           # Text → quiz generation engine
│
├── types/
│   ├── question.ts                 # Question, QuestionType, QuestionBank
│   ├── quiz.ts                     # QuizSession, QuizResult, QuestionAnswer
│   └── index.ts                    # Re-exports all types
│
├── public/                         # Static assets
├── next.config.ts                  # Next.js config (minimal)
├── tsconfig.json                   # TypeScript config (strict mode)
├── eslint.config.mjs               # ESLint — next/core-web-vitals + typescript
└── package.json
```

---

## 7. Data & State Model

### Question JSON shape (`data/*.json`)

```json
{
  "certificationId": "az-900",
  "questions": [
    {
      "id": "az900-001",
      "question": "What is Microsoft Azure?",
      "type": "single-choice",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Detailed explanation here.",
      "topic": "Azure Fundamentals"
    }
  ]
}
```

### TypeScript types

```typescript
// types/question.ts
interface Question {
  id: string;
  question: string;
  type: 'single-choice' | 'multiple-choice';
  options: string[];
  correctAnswer: number;  // index into options[]
  explanation: string;
  topic: string;
}

// types/quiz.ts
interface QuizResult {
  id: string;             // generateId() → "timestamp-randomhex"
  certificationId: string;
  score: number;          // 0–100 percentage
  correctCount: number;
  totalQuestions: number;
  timeTaken: number;      // seconds
  completedAt: string;    // ISO 8601
  answers: QuestionAnswer[];
}

interface QuestionAnswer {
  questionId: string;
  selectedAnswer: number;
  correctAnswer: number;
  isCorrect: boolean;
  question: string;       // denormalised for display
  explanation: string;    // denormalised for display
  options: string[];      // denormalised for display
  topic: string;          // denormalised for display
}
```

### localStorage schema

Key: `"quiz-results"` → `JSON.stringify(QuizResult[])`

All reads/writes go through `lib/storage.ts`. Results are never deleted automatically — only via the "Clear history" button on the results dashboard.

### KBEntry shape (`lib/knowledge-base.ts`)

```typescript
interface KBEntry {
  id: string;       // e.g. "az900-cloud-computing"
  title: string;    // e.g. "What is Cloud Computing?"
  cert: string;     // "AZ-900" | "AB-900" | "AZ-102" | "AZ-204"
  topic: string;    // e.g. "Cloud Concepts"
  summary: string;  // 1–2 sentence answer
  detail: string;   // full explanation shown on expand
  learnUrl: string; // canonical MS Learn URL
  quizHref: string; // internal route e.g. "/quiz"
  tags: string[];   // extra search keywords
}
```

---

## 8. Architecture & KT

### Rendering model

| Route | Mode | Why |
|---|---|---|
| `/` (homepage) | Server Component | Pure display, no client state |
| `/quiz`, `/ab-900-quiz`, `/az-102-quiz`, `/az-204-quiz` | Client Component (`'use client'`) | Needs `useState` for answers/navigation |
| `/learn` | Client Component | Tab state |
| `/custom-quiz` | Client Component | Multi-step form + generator |
| `/search` | Client Component (wrapped in `<Suspense>`) | `useSearchParams()` requires Suspense boundary |
| `/results` | Client Component | Reads `localStorage` on mount |
| `/results/[resultId]` | Client Component | Reads `localStorage` by dynamic ID |
| `components/layout/header.tsx` | Client Component | Dropdown state, search bar state, `useRouter` |
| `components/layout/footer.tsx` | **Server Component** | Pure markup, no interactivity |
| `components/theme-provider.tsx` | Client Component | Theme context with `localStorage` |

### Data flow — taking a quiz

```
User visits /quiz
    │
    ▼
page.tsx mounts → useEffect reads questionsData (JSON import, static)
    │
    ▼
User selects answers → Map<questionId, optionIndex> stored in useState
    │
    ▼
User clicks Submit → calculateQuizResult() in lib/quiz-logic.ts
    │                  builds QuizResult with denormalised QuestionAnswer[]
    ▼
saveQuizResult() in lib/storage.ts → appends to localStorage array
    │
    ▼
router.push(`/results/${result.id}`)
    │
    ▼
/results/[resultId]/page.tsx → useEffect reads localStorage by ID → renders
```

### Data flow — search

```
User types in /search
    │
    ▼ (220ms debounce)
search(query) in lib/search.ts
    │
    ├── scores each KBEntry (35 entries) against queryTokens
    │     weightings: title×3, tags×2, topic×2, summary×1.5, detail×1
    │
    └── scores each Question (100 questions across 4 banks)
          weightings: question×3, topic×2, explanation×1
    │
    ▼
Returns SearchResult[] sorted by score desc, capped at 20
    │
    ▼
Split into ArticleResult[] and QuestionResult[] for separate rendering
```

### Data flow — custom quiz generation

```
User pastes text + picks config
    │
    ▼
generateQuiz(text, config) in lib/quiz-generator.ts
    │
    ├─ extractSentences() — null-byte split (no lookbehind, works all browsers)
    │
    ├─ detectTopics() — keyword density across 10 domain vocabularies
    │
    ├─ scoreSentence() — ranks by is/are pattern, length, proper nouns
    │
    ├─ deduplicate → select best N*3 candidates
    │
    └─ for each sentence:
         parseSentence() → subject + predicate + hasDefinitionPattern
         pickTemplate()  → 'definition' | 'fill-blank' | 'factual'
         make*Question() → builds question + correct answer
         buildDistractors() → 8 mutation strategies + generic fallback pool
         makeOptions()   → shuffles all 4 options, tracks correctAnswer index
    │
    ▼
GeneratorResult { questions[], detectedTopics[], wordCount }
```

### Theme system

`ThemeProvider` wraps the entire app inside `<body>`. On mount it reads `localStorage.theme` or `window.matchMedia('prefers-color-scheme: dark')` and toggles the `.dark` class on `<html>`. All colours are CSS custom properties defined in `globals.css`:

```
:root             → light values
.dark             → dark values (applied to <html>)
@media prefers-dark + :root:not(.light) → system dark fallback
```

Components use `var(--background)`, `var(--surface)`, `var(--foreground)`, `var(--border)`, `var(--muted)`, `var(--accent)`, `var(--accent-alt)` inline — never hardcoded `dark:` Tailwind variants except in legacy parts of the results pages.

---

## 9. Design System

### CSS custom properties

| Variable | Light | Dark | Usage |
|---|---|---|---|
| `--background` | `#f8f9fc` | `#0d0f14` | Page background |
| `--surface` | `#ffffff` | `#161a24` | Cards, panels |
| `--foreground` | `#0f1117` | `#f1f3f9` | Primary text |
| `--border` | `#e2e6ef` | `#1e2535` | Borders, dividers |
| `--muted` | `#64748b` | `#8892a4` | Secondary text |
| `--accent` | `#2563eb` | `#3b82f6` | Blue — AZ-900 / interactive |
| `--accent-alt` | `#7c3aed` | `#8b5cf6` | Purple — AB-900 / custom quiz |

### Cert colour identity

| Cert | Colour | Hex |
|---|---|---|
| AZ-900 | Blue | `#3b82f6` |
| AB-900 | Purple | `#8b5cf6` |
| AZ-102 | Teal | `#14b8a6` |
| AZ-204 | Orange | `#f97316` |

### Utility classes (`globals.css`)

| Class | Purpose |
|---|---|
| `.display-heading` | 900-weight, tight tracking — hero headings |
| `.gradient-text` | Blue→Purple→Cyan linear gradient text fill |
| `.hero-bg` | Radial gradient background for hero section |
| `.card-lift` | `translateY(-4px)` on hover |
| `.border-shimmer` | Gradient border via `::before` pseudo-element |
| `.section-line` | Fade-in/out horizontal rule |

---

## 10. Best Practices & Code Review

### What the codebase does well

- **Strict TypeScript throughout** — `strict: true` in tsconfig, zero `any` (except one legacy cast in footer `(rest as any).external`)
- **Zero hardcoded secrets** — no API keys, no env vars needed
- **CSS custom properties over Tailwind dark variants** — most newer pages use `var(--*)` inline styles for dark mode, avoiding class explosion
- **`Suspense` boundary on `useSearchParams`** — correctly follows Next.js 16 App Router requirement
- **Denormalised `QuestionAnswer`** — stores `question`, `explanation`, `options`, `topic` directly in the result so the detail page never needs to re-join against question JSON
- **`generateId()` is collision-resistant** — `Date.now() + random hex` is sufficient for localStorage keys
- **Server Components where possible** — homepage and footer are Server Components, reducing client JS bundle

### Recommended improvements

#### 1. Fix the one `any` cast in `footer.tsx`
```typescript
// ❌ Current
const isExternal = (rest as any).external;

// ✅ Better — extend the link type
interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}
```

#### 2. Extract the repeated `CERT_META` lookup into a shared constant
`/results/page.tsx`, `/results/[resultId]/page.tsx`, `lib/search.ts`, and `components/layout/header.tsx` all define their own cert→colour/href mapping. Extract to `lib/cert-config.ts`:
```typescript
export const CERT_CONFIG = {
  'az-900': { label: 'AZ-900', color: '#3b82f6', quizHref: '/quiz', learnHref: '/learn?tab=az-900' },
  // ...
} as const;
```

#### 3. Add `suppressHydrationWarning` to `<html>`
The `ThemeProvider` toggles the `.dark` class client-side. Without this, React warns about a hydration mismatch when system preference is dark:
```tsx
<html lang="en" suppressHydrationWarning className={`...`}>
```

#### 4. Improve `layout.tsx` metadata
```typescript
// ❌ Current — stale from MVP
title: "Microsoft Cert Quiz - Practice for Azure Certifications",
description: "Practice quiz application for Microsoft Azure certifications including AZ-900",

// ✅ Better
export const metadata: Metadata = {
  title: { default: 'CertQuiz', template: '%s | CertQuiz' },
  description: 'Free practice quizzes and cheatsheets for AZ-900, AB-900, AZ-102, and AZ-204 Microsoft certifications.',
  keywords: ['AZ-900', 'Azure', 'Power Platform', 'Microsoft certification', 'practice quiz'],
};
```

#### 5. Add per-page `metadata` exports
Each quiz/learn page should export its own metadata for SEO:
```typescript
// app/ab-900-quiz/page.tsx
export const metadata = { title: 'AB-900 Practice Quiz' };
```

#### 6. Hoist repeated inline-style objects
Some components compute the same style object on every render:
```typescript
// ❌ New object every render
style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}

// ✅ Define once outside the component
const CARD_STYLE = { borderColor: 'var(--border)', background: 'var(--surface)' } as const;
```

#### 7. `storage.ts` — guard against non-browser environments
```typescript
// ✅ Add SSR safety
function isClient() { return typeof window !== 'undefined'; }

export function getQuizResults(): QuizResult[] {
  if (!isClient()) return [];
  // ...
}
```

#### 8. Quiz pages share ~95% identical code — consider a shared component
`/quiz`, `/ab-900-quiz`, `/az-102-quiz`, `/az-204-quiz` are almost identical. A single `<QuizShell certId="az-900" questionsData={data} accentColor="blue" />` component would reduce ~800 lines to ~200.

#### 9. `quiz-generator.ts` — deterministic ID generation
`generateId()` uses `Date.now()` + random, which is fine. But inside a tight loop, two questions generated in the same millisecond could theoretically collide. Use a counter instead:
```typescript
let _seq = 0;
function genQuestionId() { return `cq-${Date.now()}-${_seq++}`; }
```

#### 10. Add a `.env.example` and `next.config.ts` hardening
Even with no secrets today, document the pattern for future contributors:
```bash
# .env.example
# No environment variables required for the base app.
# Add future API keys here (never commit .env.local)
```

---

## 11. Extending the Project

### Adding a new certification quiz

1. **Create the question bank** — `data/xx-000-questions.json`:
   ```json
   { "certificationId": "xx-000", "questions": [ ... ] }
   ```

2. **Create the quiz page** — `app/xx-000-quiz/page.tsx`:
   Copy any existing quiz page, change `certificationId`, accent colour, and data import.

3. **Add the cheatsheet** — in `app/learn/page.tsx`, add:
   - A new `ExamMeta` constant
   - A `CheatsheetSection[]` array
   - An entry in `tabConfig` and `TABS`

4. **Add KB entries** — in `lib/knowledge-base.ts`, append `KBEntry` objects with `cert: 'XX-000'`

5. **Wire navigation** — add to `quizzesMenu` and `learnMenu` in `components/layout/header.tsx`, and to `footerLinks` in `components/layout/footer.tsx`

6. **Homepage card** — add an entry to the `certifications` array in `app/page.tsx`

### Adding a timed exam mode

Add `timerSeconds` to `QuizConfig`, use `useInterval` to decrement, auto-submit on zero, and surface `timeTaken` differently in results.

### Adding question randomisation

Wrap `setQuestions(questionsData.questions as Question[])` with `shuffleArray()` from `lib/utils.ts` — it already exists.

### Adding a backend / user accounts

The storage layer is fully isolated in `lib/storage.ts`. Replace its implementations with `fetch('/api/results', ...)` calls — the rest of the app needs no changes.

---

## 12. Deployment

### Vercel (recommended — zero config)

```bash
npx vercel
# or for production
npx vercel --prod
```

### Static export (GitHub Pages / S3)

Add to `next.config.ts`:
```typescript
const nextConfig: NextConfig = { output: 'export' };
```
Then `npm run build` → upload the `out/` directory.
> Note: the dynamic route `/results/[resultId]` requires `generateStaticParams` or `output: 'export'` with `dynamicParams: false`.

### Docker

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
```

---

## 13. Known Limitations

| Limitation | Impact | Suggested fix |
|---|---|---|
| `localStorage` only — no user accounts | Results are device-specific, lost on browser clear | Add optional backend / export-to-JSON button |
| Questions not randomised by default | Same order every time, reduces practice value | Call `shuffleArray()` on load |
| Custom quiz generator is heuristic, not LLM | Quality varies with text structure | Integrate OpenAI / Azure OpenAI API as optional enhancement |
| No accessibility audit | Screen reader / keyboard navigation untested | Run `axe-core` or Lighthouse accessibility audit |
| `CERT_META` duplicated in 4+ files | Maintenance burden when adding new certs | Extract to `lib/cert-config.ts` (see Best Practices §2) |
| `app/layout.tsx` metadata is stale | Poor SEO — still says "AZ-900 only" | Update as described in Best Practices §4 |
| No test suite | Regressions in generator/storage hard to catch | Add Vitest unit tests for `lib/` modules |

---

## License

Educational project for Microsoft certification preparation. Not affiliated with Microsoft Corporation.

Questions are written for study purposes. Always verify content against the official [Microsoft Learn](https://learn.microsoft.com) documentation before your exam.
