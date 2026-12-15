# CertQuiz Optimization & Clean Architecture Specification

This document details the complete architectural revamp, component modularization, custom hooks design, state management, and performance optimizations implemented across the CertQuiz platform.

---

## 1. Clean Architecture & Layer Separation

The codebase follows strict **Clean Architecture** principles, decoupling business domain rules from rendering frameworks and storage mechanisms.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        PRESENTATION LAYER                              │
│  - App Router Pages: app/{page, chat, profile, learn, mindmap, exam}   │
│  - Feature Modules: components/features/{auth, chatbot, search, skills}│
│  - Shared Modules: components/shared/{DashboardShell, ExamCard}        │
│  - UI Primitives: components/ui/{Button, Card, Badge, ProgressBar}     │
├────────────────────────────────────────────────────────────────────────┤
│                       APPLICATION / HOOKS LAYER                        │
│  - Custom Hooks: hooks/{useAuth, useExam, useAITutor, useUserStats}   │
│  - AI Copilot Engine: lib/ai-agent-engine.ts                           │
│  - Exam Logic: lib/quiz-logic.ts, lib/search.ts                        │
├────────────────────────────────────────────────────────────────────────┤
│                          DOMAIN LAYER                                  │
│  - Registry & Entities: lib/exam-registry.ts, types/question.ts        │
│  - User Profile Models: lib/user-tracker.ts                            │
├────────────────────────────────────────────────────────────────────────┤
│                    INFRASTRUCTURE & DATABASE LAYER                     │
│  - Database Repository: lib/db/database.ts                             │
│  - MS Learn Catalog Client: lib/ms-learn-client.ts                     │
│  - Hierarchical Question Banks: data/{anthropic,microsoft,google}      │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Directory & Question Bank Hierarchy

All certification exams and questions are organized into structured provider and level folders:

```
data/
├── anthropic/
│   ├── foundational/
│   │   ├── anthropic-prompt-eng-questions.json
│   │   └── anthropic-claude-api-questions.json
│   └── professional/
│       ├── anthropic-mcp-spec-questions.json
│       ├── anthropic-ai-safety-questions.json
│       ├── anthropic-agentic-arch-questions.json
│       └── anthropic-claude-code-questions.json
├── microsoft/
│   ├── foundational/
│   │   ├── az-900-questions.json
│   │   ├── ai-900-questions.json
│   │   ├── ab-900-questions.json
│   │   └── gh-300-questions.json
│   └── professional/
│       ├── ai-102-questions.json
│       ├── dp-100-questions.json
│       ├── dp-600-questions.json
│       ├── az-102-questions.json
│       ├── az-204-questions.json
│       ├── gh-600-questions.json
│       ├── gh-900-questions.json
│       └── ai-050-questions.json ... ai-3032-questions.json (25 Azure AI exams)
└── google/
    ├── foundational/
    │   └── gcp-digital-leader-questions.json
    └── professional/
        ├── gcp-ml-engineer-questions.json
        └── gcp-cloud-architect-questions.json
```

---

## 3. Modular React Component Design

To eliminate code duplication (DRY), the UI was refactored into three distinct component tiers:

### A. UI Primitives (`components/ui/`)
1. **`Button.tsx`**: Memoized button with variants (`primary`, `secondary`, `outline`, `ghost`, `danger`) and sizing.
2. **`Card.tsx`**: High-tech black & blue card with `shimmer`, `glow`, and `elevated` lift variants.
3. **`Badge.tsx`**: Lightweight status badges with color tokens.
4. **`ProgressBar.tsx`**: Smooth gradient progress bars.

### B. Shared Domain Components (`components/shared/`)
1. **`DashboardShell.tsx`**: Reusable dashboard component integrating user profile, readiness radar, streak counters, weak topics, and quiz history. Can be embedded into any page or modal.
2. **`SkillsWall.tsx`**: Interactive competency matrix displaying technical skills, proficiency levels, and direct quiz links.
3. **`GoogleAISearch.tsx`**: Central search box featuring instant Google AI Overviews and category filter pills.

### C. Feature Modules (`components/features/`)
1. **`components/features/auth/`**:
   - `LoginModal.tsx`: Authentication modal supporting 1-click demo login, email authentication, and feature access.
   - 5-Question Guest Limit & 1-Exam free tier access checks.
2. **`components/features/chatbot/`**:
   - `AIChatbotWidget.tsx`: Floating AI Copilot assistant with interactive quiz drills and concept explanations.

---

## 4. Custom Hooks Architecture

| Custom Hook | File | Responsibility |
| :--- | :--- | :--- |
| **`useAuth`** | `hooks/use-auth.ts` | Manages user session, login modal state, 5-question limit, and 1-exam access checks |
| **`useCountdown`** | `hooks/use-countdown.ts` | Accurate countdown timer with warning thresholds, pause/resume, and expiration callbacks |
| **`useAITutor`** | `hooks/use-ai-tutor.ts` | Chatbot conversation engine, message history, streaming feedback, and question suggestions |
| **`useUserStats`** | `hooks/use-user-stats.ts` | Level, XP points, day streaks, badges, and certification readiness calculations |

---

## 5. Performance Optimizations (`useMemo`, `useCallback`, `React.memo`)

1. **Memoized Question Search & Token Scoring**:
   - Search tokens are pre-compiled and scored using `useMemo` in `GoogleAISearch.tsx` to prevent re-tokenizing on every render.
2. **Callback Stability**:
   - All event handlers (`handleSend`, `handleSaveProfile`, `handleQuickQuery`, `handleSubmit`) are wrapped with `useCallback` to prevent child component re-renders.
3. **Pure Component Memoization**:
   - Critical presentation components (`OptionList`, `ExplanationPanel`, `SidebarNavigator`, `DashboardShell`, `Button`, `Card`) use `React.memo` with shallow prop comparison.
4. **Database State Caching**:
   - User profile and cert status updates are handled via `lib/db/database.ts` with browser-safe localStorage validation.
5. **Zero Layout Shift UI**:
   - Black and electric blue palette tokens (`#050811`, `#090e1c`, `#3b82f6`, `#38bdf8`) provide a crisp, dark-mode-first aesthetic with high contrast and minimal layout shift.
