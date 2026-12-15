# MS Learn Realtime Data Integration — Plan

## Top-Level Overview

**Goal:** Fetch live MS Learn module data from the Microsoft Learn Catalog API at runtime
(server-side, cached 24 h via Next.js `fetch` revalidation) and surface it in two places:

1. **`/learn` page** — a new "MS Learn Modules" section appended below the existing
   hardcoded cheatsheet content in each cert tab. Nothing existing is removed.
2. **`/search` page** — live MS Learn module results appear as `ArticleResult` entries
   alongside existing KB articles and quiz questions.
3. **Quiz explanation panels** — after answering a question, a "Learn more on MS Learn →"
   link appears, resolved from the closest matching live module for that question's topic.

**Scope:** All 4 existing certs (AZ-900, AB-900 / PL-900, AZ-102 / AZ-104, AZ-204) plus
the architecture must make it trivial to add further certs later.

**Data source:** [MS Learn Catalog API](https://learn.microsoft.com/api/catalog) — public,
no authentication required. Returns `modules`, `learningPaths`, and `units` in one call,
filterable by `products` and `roles` query params.

**Sync strategy:** Runtime on-demand — a Next.js Route Handler (`app/api/ms-learn/route.ts`)
calls the Catalog API and returns normalized data. Next.js `fetch` with
`{ next: { revalidate: 86400 } }` provides automatic 24-hour server-side caching with no
manual cache invalidation needed.

**Guiding constraint:** The UI surface (`app/learn/page.tsx`, `app/search/page.tsx`, all
quiz pages) changes only where strictly necessary. New logic lives in dedicated modules.

---

## Sub-Tasks

---

### Sub-Task 1 — MS Learn Catalog API Client

**Status:** `[ ] pending`

**Intent:**
Create a server-only module (`lib/ms-learn-client.ts`) that fetches from the MS Learn
Catalog API, filters results to only modules relevant to this app's 4 certs, normalizes
each module into a shape compatible with the existing `KBEntry` interface in
`lib/knowledge-base.ts`, and returns the result. The 24-hour cache is achieved via Next.js
`fetch` revalidation — no extra dependencies or caching library needed.

**Expected Outcomes:**
- `lib/ms-learn-client.ts` exists and exports a single async function
  `fetchLearnModules(certId?: string): Promise<MSLearnModule[]>`.
- `MSLearnModule` is a new interface compatible with `KBEntry` (same fields) plus two extra
  fields: `durationInMinutes` and `type: 'ms-learn-module'`.
- A `CERT_CONFIG` map in the same file maps each internal cert key to the MS Learn
  `products` / `roles` filter strings, making it trivial to add a new cert by adding one
  entry to the map.
- Calling `fetchLearnModules()` (no arg) returns modules for all 4 certs.
- Calling `fetchLearnModules('az-900')` returns only AZ-900 modules.
- The fetch uses `{ next: { revalidate: 86400 } }` so Next.js caches the response for 24 h
  without any manual cache management.

**Todo List:**
1. Create `lib/ms-learn-client.ts`.
2. Define `CERT_CONFIG` — a record mapping `'az-900' | 'ab-900' | 'az-102' | 'az-204'`
   to `{ products: string; roles?: string; certLabel: string; quizHref: string }`.
   - AZ-900 → `products=azure`, `roles=student`
   - AB-900 → `products=power-platform`
   - AZ-102 → `products=azure`, `roles=administrator`
   - AZ-204 → `products=azure`, `roles=developer`
3. Define the `MSLearnModule` interface (fields: `id, title, cert, topic, summary, detail,
   learnUrl, quizHref, tags, durationInMinutes, type`).
4. Write `fetchLearnModules(certId?)` — builds the Catalog API URL with `products`/`roles`
   params, calls `fetch` with `revalidate: 86400`, parses the `modules` array from the
   response, maps each raw module to `MSLearnModule`.
5. Handle graceful degradation: if the fetch fails or returns a non-ok status, log to
   console and return an empty array (never throw to the caller).

**Relevant Context:**
- MS Learn Catalog API endpoint: `https://learn.microsoft.com/api/catalog?products={p}&roles={r}&locale=en-us`
- Raw module shape from API: `{ uid, title, summary, url, products, roles, duration_in_minutes }`
- Existing `KBEntry` interface in `lib/knowledge-base.ts` lines 14–24 — `MSLearnModule`
  must be a structural superset of this so it can be used anywhere a `KBEntry` is used.
- `lib/search.ts` `ArticleResult` interface — the normalized module must map onto this shape.
- This file must never be imported by a Client Component — mark with a comment.

---

### Sub-Task 2 — MS Learn API Route Handler

**Status:** `[ ] pending`

**Intent:**
Create `app/api/ms-learn/route.ts` — a Next.js Route Handler that calls `fetchLearnModules`
from Sub-Task 1 and returns JSON to the browser. This is the only server→browser bridge for
MS Learn data. Both the `/learn` page and `/search` page will call this endpoint from their
client-side `useEffect` hooks.

**Expected Outcomes:**
- `GET /api/ms-learn` returns all modules for all certs as a JSON array of `MSLearnModule`.
- `GET /api/ms-learn?cert=az-900` returns only AZ-900 modules.
- Response includes `Cache-Control: public, s-maxage=86400, stale-while-revalidate=3600`
  header so the edge / CDN layer also caches the response.
- Returns an empty array `[]` (not an error) if the upstream Catalog API is unavailable.

**Todo List:**
1. Create `app/api/ms-learn/route.ts`.
2. Read the `cert` query param (optional).
3. Call `fetchLearnModules(cert)` from `lib/ms-learn-client.ts`.
4. Return `NextResponse.json(modules)` with a `Cache-Control` header.
5. Wrap in try/catch — on error, return `NextResponse.json([])` with status 200 (silent
   degradation — the UI already handles an empty array gracefully).

**Relevant Context:**
- `app/api/` does not currently exist — this will be the first Route Handler in the project.
- Pattern follows the same shape as the `app/api/search/route.ts` discussed previously.
- `next.config.ts` is currently empty — no additional config needed for Route Handlers.

---

### Sub-Task 3 — MS Learn Modules Section on /learn Page

**Status:** `[ ] pending`

**Intent:**
Add a "MS Learn Modules" section to the bottom of each cert tab on `app/learn/page.tsx`.
The section fetches live data from `GET /api/ms-learn?cert={activeTab}` on tab switch, shows
a loading skeleton while fetching, and renders each module as a card with title, summary,
duration badge, and a direct link to MS Learn. The existing hardcoded cheatsheet content is
untouched.

**Expected Outcomes:**
- Switching to any cert tab triggers a fetch to `/api/ms-learn?cert={tab}`.
- A skeleton loader (3 placeholder cards) is shown while the fetch is in-flight.
- Each module card shows: title, summary (truncated to 2 lines), duration badge (e.g. "47 min"),
  and an "Open on MS Learn →" external link.
- If the fetch returns `[]` (API down or no modules), a subtle "No modules available" message
  is shown — not an error state.
- No change to existing cheatsheet section rendering, tab switching, `ExamMeta` card, or
  color map logic.

**Todo List:**
1. Add `MSLearnModule` import from `lib/ms-learn-client.ts` (type-only import — safe in
   Client Component).
2. Add `msLearnModules: MSLearnModule[]` and `modulesLoading: boolean` state to
   `SearchPageInner` (actually to the learn page's main component).
3. Add a `useEffect` on `[activeTab]` that calls `fetch('/api/ms-learn?cert=' + activeTab)`
   and sets state.
4. After the last `CheatsheetSection` render for each tab, add the new "MS Learn Modules"
   section — conditionally showing skeleton, empty state, or module cards.
5. Style the module card using existing Tailwind classes already present in the file
   (border, rounded-xl, p-4, text-sm, etc.) and the existing `colorMap` variable for
   cert-specific accent colors.
6. The `ExternalLink` lucide icon is already imported in the search page — import it here
   too from `lucide-react`.

**Relevant Context:**
- `app/learn/page.tsx` is a Client Component (`'use client'`).
- `colorMap` in the learn page maps `'blue' | 'purple' | 'teal' | 'orange'` to Tailwind
  classes — use it for the MS Learn section header and card accents.
- `tabConfig` in the learn page maps each `Tab` to `{ color, sections, meta, quizPath }` —
  the new section fits after `sections` rendering, before the study tip banner.
- The learn page already imports `ExternalLink` icon from `lucide-react`.

---

### Sub-Task 4 — MS Learn Modules in /search Results

**Status:** `[ ] pending`

**Intent:**
Extend `lib/search.ts` so that when `search(query)` is called, it also scores MS Learn
modules against the query and includes matching ones as `ArticleResult` entries. Because
`MSLearnModule` is structurally compatible with `KBEntry` (Sub-Task 1), the scoring logic
already in `search.ts` can reuse the existing article scoring path with no structural
changes. The search page UI already renders `ArticleResult` cards, so nothing in
`app/search/page.tsx` needs to change.

**Important:** The local `search()` function in `lib/search.ts` is synchronous. MS Learn
data is async (requires a fetch). The solution is a separate async function
`searchWithLearn(query, limit)` that calls `search()` for the synchronous part and then
merges in pre-fetched MS Learn modules (passed as a parameter) — keeping `search()` itself
unchanged for backward compatibility.

**Expected Outcomes:**
- `lib/search.ts` exports a new function `mergeLearnResults(results, modules, queryTokens)`
  that scores modules against the query and merges them into an existing result array.
- `app/search/page.tsx` is updated: its `useEffect` also calls `GET /api/ms-learn` (once,
  on mount) and stores the module list in state. On each search, it calls `mergeLearnResults`
  to combine local search results with matching MS Learn modules.
- MS Learn results appear as `ArticleResult` cards in the "Concepts & Articles" section with
  a distinct "MS Learn" badge distinguishing them from local KB articles.
- The `search()` function itself remains synchronous and unchanged.

**Todo List:**
1. In `lib/search.ts`, add `scoreModules(modules: MSLearnModule[], queryTokens: string[]):
   ArticleResult[]` — reuses the existing `scoreText` helper, same weights as KB articles.
2. Export `mergeLearnResults(base: SearchResult[], modules: MSLearnModule[], query: string):
   SearchResult[]` — calls `tokenise(query)`, calls `scoreModules`, merges into base results,
   re-sorts by score, and caps at limit.
3. In `app/search/page.tsx`:
   a. Add `msLearnModules: MSLearnModule[]` state, initialized to `[]`.
   b. Add a `useEffect(() => { fetch('/api/ms-learn').then(...).then(setMsLearnModules) }, [])`
      — runs once on mount.
   c. In the debounced search effect, wrap with `mergeLearnResults(localResults, msLearnModules, query)`.
4. In `ArticleCard`, detect when `result.id` starts with `'ms-learn-'` (the prefix used in
   Sub-Task 1) and show a small "MS Learn" badge next to the cert badge.

**Relevant Context:**
- `lib/search.ts` exports `search`, `SUGGESTED_TOPICS`, `ArticleResult`, `QuestionResult`,
  `SearchResult`, `ResultKind`.
- `app/search/page.tsx` imports `search, SUGGESTED_TOPICS, SearchResult, ArticleResult,
  QuestionResult` from `@/lib/search`.
- The `ArticleResult` interface already has all fields needed — `MSLearnModule` maps directly
  to it (see Sub-Task 1).
- `scoreText` helper in `lib/search.ts` lines 100–109 — reuse as-is.

---

### Sub-Task 5 — "Learn More" Link in Quiz Explanation Panels

**Status:** `[ ] pending`

**Intent:**
After a user answers a question in any of the 4 quiz pages, the explanation panel should
show a "Learn more on MS Learn →" link pointing to the most relevant MS Learn module for
that question's `topic`. This is resolved by matching the question's `topic` string against
the live module data fetched once on quiz page mount.

**Expected Outcomes:**
- All 4 quiz pages (`app/quiz/page.tsx`, `app/ab-900-quiz/page.tsx`,
  `app/az-102-quiz/page.tsx`, `app/az-204-quiz/page.tsx`) show a "Learn more on MS Learn →"
  link in the explanation section after answering a question.
- The link is resolved by finding the first `MSLearnModule` whose `title` or `tags` best
  matches the current question's `topic` — using the existing `scoreText` helper.
- If no module matches (score = 0), the link is not shown (graceful degradation).
- The link opens in a new tab with `rel="noopener noreferrer"`.

**Todo List:**
1. Add a shared utility function `findBestModule(topic: string, modules: MSLearnModule[]):
   MSLearnModule | null` to `lib/search.ts` (reuses `scoreText`).
2. In each quiz page:
   a. Add `msLearnModules: MSLearnModule[]` state, initialized to `[]`.
   b. Add a `useEffect` on mount that fetches `/api/ms-learn?cert={certId}` and sets state.
   c. In the explanation panel render, call `findBestModule(currentQuestion.topic,
      msLearnModules)` and conditionally render an `<a>` link.
3. The 4 quiz pages share ~95% identical code (noted in README). To avoid repeating the same
   3-line fetch + link in 4 files, extract a small `useLearnModules(certId)` custom hook
   into `lib/hooks/use-learn-modules.ts` that encapsulates the fetch and returns the module
   array. Each quiz page imports and calls this hook.

**Relevant Context:**
- The 4 quiz pages: `app/quiz/page.tsx` (az-900), `app/ab-900-quiz/page.tsx`,
  `app/az-102-quiz/page.tsx`, `app/az-204-quiz/page.tsx`.
- Explanation panels are rendered client-side after the user selects an answer — the module
  data will already be loaded from the on-mount fetch by then.
- `lib/hooks/` directory does not currently exist — this sub-task creates it.
- The `ExternalLink` icon from `lucide-react` is available in the quiz pages.

---

## Architecture Diagram (text)

```
Browser                        Next.js Server              MS Learn
   |                                |                           |
   | GET /api/ms-learn?cert=az-900  |                           |
   |------------------------------->|                           |
   |                                | fetch catalog API         |
   |                                | (revalidate: 86400)       |
   |                                |-------------------------->|
   |                                |<-- modules JSON           |
   |<-- MSLearnModule[] JSON        |                           |
   |                                |                           |
[learn page]  useEffect[activeTab] → fetch /api/ms-learn?cert=X → render module cards
[search page] useEffect[mount]     → fetch /api/ms-learn        → merge into search results
[quiz pages]  useEffect[mount]     → fetch /api/ms-learn?cert=X → link in explanation panel
```

## New Files

| File | Sub-Task |
|---|---|
| `lib/ms-learn-client.ts` | 1 |
| `app/api/ms-learn/route.ts` | 2 |
| `lib/hooks/use-learn-modules.ts` | 5 |

## Modified Files

| File | Sub-Task | Change |
|---|---|---|
| `app/learn/page.tsx` | 3 | Add MS Learn Modules section at bottom of each tab |
| `lib/search.ts` | 4 | Add `scoreModules`, `mergeLearnResults`, `findBestModule` |
| `app/search/page.tsx` | 4 | Fetch modules on mount, merge into search results, badge |
| `app/quiz/page.tsx` | 5 | Hook + "Learn more" link in explanation panel |
| `app/ab-900-quiz/page.tsx` | 5 | Hook + "Learn more" link in explanation panel |
| `app/az-102-quiz/page.tsx` | 5 | Hook + "Learn more" link in explanation panel |
| `app/az-204-quiz/page.tsx` | 5 | Hook + "Learn more" link in explanation panel |
