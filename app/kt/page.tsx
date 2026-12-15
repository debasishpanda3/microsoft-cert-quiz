'use client';

/**
 * app/kt/page.tsx
 *
 * Developer knowledge-transfer page (/kt). Hero banner with quick metrics, a 5-tab navigation
 * (Overview, Problem Statement, Solution Architecture, V2 Plans, Developer Onboarding)
 * and a bottom call-to-action.
 */
import React, { useState } from 'react';
import Link from 'next/link';
import {
  BookOpen, Terminal, Sparkles, Layers, ShieldCheck, Zap,
  CheckCircle2, ArrowRight, Code2, Server, Database, Brain,
  Compass, Cpu, FileText, GitBranch, Lightbulb, Rocket,
  Target, AlertTriangle, Users, Key, MonitorSmartphone, HelpCircle
} from 'lucide-react';

export default function KnowledgeTransferPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'problem' | 'solution' | 'v2' | 'onboarding'>('overview');

  return (
    <div className="min-h-screen bg-nf-black text-slate-200">
      {/* Top Banner / Hero */}
      <section className="relative overflow-hidden border-b border-slate-800/80 bg-gradient-to-b from-nf-surface via-nf-bg to-nf-black py-14 px-4 sm:px-6">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-64 w-[700px] bg-blue-600/10 blur-[120px] pointer-events-none rounded-full" />
        <div className="absolute top-1/4 right-10 h-44 w-44 bg-cyan-500/10 blur-[90px] pointer-events-none rounded-full" />

        <div className="mx-auto max-w-6xl relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400">
              <Terminal className="h-3.5 w-3.5" />
              <span>Engineering Knowledge Transfer (KT) & Architecture Blueprint</span>
            </div>
            <span className="text-xs text-slate-500 font-mono">v1.2.0 • Production Ready</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4 leading-tight">
            Next-Gen Multi-Cloud & AI <br />
            <span className="bg-gradient-to-r from-blue-400 via-sky-300 to-cyan-400 bg-clip-text text-transparent">
              Certification Platform Architecture
            </span>
          </h1>
          <p className="max-w-3xl text-sm sm:text-base text-slate-300 leading-relaxed mb-6">
            A comprehensive architectural knowledge transfer for new engineers and maintainers. This document details the thought process, user problem statements, architectural design decisions, modular state layers, AI Copilot RAG, and the strategic V2 roadmap.
          </p>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="rounded-xl border border-slate-800 bg-nf-surface/80 p-3">
              <span className="text-xs text-slate-400">Exams Indexed</span>
              <p className="text-xl font-bold text-blue-400">38 Certs</p>
              <span className="text-[11px] text-slate-500">Anthropic, Azure AI & Google</span>
            </div>
            <div className="rounded-xl border border-slate-800 bg-nf-surface/80 p-3">
              <span className="text-xs text-slate-400">Curated Questions</span>
              <p className="text-xl font-bold text-sky-400">400+ Questions</p>
              <span className="text-[11px] text-slate-500">Zero duplicate IDs, deep rationale</span>
            </div>
            <div className="rounded-xl border border-slate-800 bg-nf-surface/80 p-3">
              <span className="text-xs text-slate-400">AI Search Latency</span>
              <p className="text-xl font-bold text-cyan-400">&lt; 15ms</p>
              <span className="text-[11px] text-slate-500">Client-side Token RAG</span>
            </div>
            <div className="rounded-xl border border-slate-800 bg-nf-surface/80 p-3">
              <span className="text-xs text-slate-400">Architecture</span>
              <p className="text-xl font-bold text-emerald-400">Clean & Modular</p>
              <span className="text-[11px] text-slate-500">Separation of UI, Domain & DB</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Tabs Navigation */}
      <div className="sticky top-16 z-30 border-b border-slate-800/90 bg-nf-bg/95 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <nav className="flex space-x-1 sm:space-x-3 overflow-x-auto py-2.5 no-scrollbar">
            {[
              { id: 'overview', label: '1. Executive Overview', icon: Compass },
              { id: 'problem', label: '2. Problem Statement', icon: Target },
              { id: 'solution', label: '3. Solution & Architecture', icon: Layers },
              { id: 'v2', label: '4. V2 Roadmap & Plans', icon: Rocket },
              { id: 'onboarding', label: '5. Dev Onboarding & Map', icon: Code2 },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-10">

        {/* ─── TAB 1: EXECUTIVE OVERVIEW ─────────────────────────────────────────── */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Thought Process & Philosophy */}
            <div className="rounded-2xl border border-slate-800 bg-nf-surface p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400">
                  <Lightbulb className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Thought Process & Guiding Philosophy</h2>
                  <p className="text-xs text-slate-400">Why this platform was engineered this way</p>
                </div>
              </div>

              <div className="prose prose-invert max-w-none text-sm text-slate-300 leading-relaxed space-y-4">
                <p>
                  As AI technology advanced exponentially with LLM tooling (Model Context Protocol, Claude Code CLI, Prompt Engineering, Agentic Workflows) and hyperscale cloud services (Azure AI Studio, Azure OpenAI Service, Microsoft Fabric, Google Cloud Vertex AI), standard legacy exam dump websites failed to serve modern engineers.
                </p>
                <p>
                  Our goal was to build a <strong>supercharged, lightning-fast certification prep engine</strong> that couples <strong>active recall exam simulations</strong> with <strong>instant AI semantic search</strong>, <strong>interactive conceptual tutoring</strong>, and <strong>hierarchical question bank modularity</strong>.
                </p>
              </div>

              {/* Core Pillars */}
              <div className="grid sm:grid-cols-3 gap-4 mt-6">
                <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-4">
                  <div className="flex items-center gap-2 text-blue-400 font-semibold text-sm mb-2">
                    <Zap className="h-4 w-4" />
                    <span>Zero-Latency Performance</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Zero unnecessary re-renders via strict <code>useMemo</code>, <code>useCallback</code>, and <code>React.memo</code>. Question search executes locally in under 15ms without server roundtrips.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-4">
                  <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm mb-2">
                    <Brain className="h-4 w-4" />
                    <span>Active Tutoring AI Copilot</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Integrated intelligent agent capable of explaining complex questions, generating customized mock quizzes on the fly, and referencing official Microsoft & Anthropic documentation.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-4">
                  <div className="flex items-center gap-2 text-sky-400 font-semibold text-sm mb-2">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Clean Architecture & Strict Types</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Strict separation between presentation components, domain engines (`lib/ai-agent-engine.ts`, `lib/exam-registry.ts`), and in-browser reactive database (`lib/db/database.ts`).
                  </p>
                </div>
              </div>
            </div>

            {/* Tech Stack Matrix */}
            <div className="rounded-2xl border border-slate-800 bg-nf-surface p-6 sm:p-8">
              <h3 className="text-lg font-bold text-white mb-4">Core Technology Stack</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                  <span className="text-[11px] font-mono uppercase text-blue-400">Framework</span>
                  <h4 className="font-semibold text-white text-sm mt-1">Next.js 16 (App Router)</h4>
                  <p className="text-xs text-slate-400 mt-1">Turbopack, SSR, Static Generation, Dynamic Route Segments (`/exam/[examId]`).</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                  <span className="text-[11px] font-mono uppercase text-sky-400">Language</span>
                  <h4 className="font-semibold text-white text-sm mt-1">TypeScript 5 Strict</h4>
                  <p className="text-xs text-slate-400 mt-1">Full static typing across all question banks, score models, and state repositories.</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                  <span className="text-[11px] font-mono uppercase text-cyan-400">Design System</span>
                  <h4 className="font-semibold text-white text-sm mt-1">Tailwind CSS + Lucide</h4>
                  <p className="text-xs text-slate-400 mt-1">Netflix black and red (`#0b0b0b`, `#e50914`) with IBM blue (`#0f62fe`) accents, dark mode first. All colours live in `app/globals.css`.</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                  <span className="text-[11px] font-mono uppercase text-emerald-400">Persistence</span>
                  <h4 className="font-semibold text-white text-sm mt-1">Reactive DB Repo</h4>
                  <p className="text-xs text-slate-400 mt-1">In-memory reactive repository with `localStorage` hydration and event listeners.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB 2: PROBLEM STATEMENT ────────────────────────────────────────── */}
        {activeTab === 'problem' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="rounded-2xl border border-slate-800 bg-nf-surface p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">The Industry Problem Statement</h2>
                  <p className="text-xs text-slate-400">Why existing certification prep tools fail engineers</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Problem 1 */}
                <div className="rounded-xl border border-rose-900/30 bg-rose-950/10 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-rose-400 font-semibold text-sm">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-500/20 text-xs">1</span>
                    <span>Multi-Cloud & AI Ecosystem Fragmentation</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Engineers today must master cutting-edge Anthropic LLM tools (Claude API, MCP, Prompt Engineering, Claude Code CLI) alongside Microsoft Azure AI (AI-102, AI-900, DP-600, AI-3000 series) and Google Cloud AI. No single unified, clean learning tool existed to prepare for all modern tracks.
                  </p>
                </div>

                {/* Problem 2 */}
                <div className="rounded-xl border border-rose-900/30 bg-rose-950/10 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-rose-400 font-semibold text-sm">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-500/20 text-xs">2</span>
                    <span>Passive Reading vs. Active Recall & Exam Simulation</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Reading static docs on Microsoft Learn or Anthropic docs produces poor retention. Developers need timed practice exams, instant answer verification, detailed technical explanations, and weak-topic analysis.
                  </p>
                </div>

                {/* Problem 3 */}
                <div className="rounded-xl border border-rose-900/30 bg-rose-950/10 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-rose-400 font-semibold text-sm">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-500/20 text-xs">3</span>
                    <span>Bloated, Ad-Ridden, Slow Exam Portals</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Existing exam preparation websites are slow, riddled with disruptive popups, demand full credit cards before trying a single test, and suffer from 2-second page transition latencies.
                  </p>
                </div>

                {/* Problem 4 */}
                <div className="rounded-xl border border-rose-900/30 bg-rose-950/10 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-rose-400 font-semibold text-sm">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-500/20 text-xs">4</span>
                    <span>Lack of Contextual AI Tutoring</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    When a learner gets a complex question wrong (e.g., Anthropic MCP stdio vs SSE transport, or Azure OpenAI semantic caching vs vector search), they are left stranded without an intelligent tutor to clarify the underlying concept.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB 3: SOLUTION ARCHITECTURE ─────────────────────────────────────── */}
        {activeTab === 'solution' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Architecture Overview */}
            <div className="rounded-2xl border border-slate-800 bg-nf-surface p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Solution Architecture & Layering</h2>
                  <p className="text-xs text-slate-400">Clean Architecture pattern separating UI, Domain, AI and Data layers</p>
                </div>
              </div>

              {/* Layer Diagram */}
              <div className="space-y-4">
                <div className="rounded-xl border border-blue-500/30 bg-blue-950/20 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold text-blue-400 uppercase">1. Presentation Layer (Next.js 16 + React)</span>
                    <span className="text-[11px] text-slate-400">`app/*`, `components/*`</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Atomic UI components (<code className="text-blue-300">components/ui</code>), feature widgets (<code className="text-blue-300">components/search</code>, <code className="text-blue-300">components/ai-chatbot</code>), and unified shells (<code className="text-blue-300">&lt;DashboardShell /&gt;</code>, <code className="text-blue-300">&lt;QuizShell /&gt;</code>).
                  </p>
                </div>

                <div className="rounded-xl border border-sky-500/30 bg-sky-950/20 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold text-sky-400 uppercase">2. Domain & Application Logic</span>
                    <span className="text-[11px] text-slate-400">`lib/exam-registry.ts`, `lib/quiz-logic.ts`, `hooks/*`</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Master exam registry indexing 38 certifications, custom hooks (`useAuth`, `useCountdown`, `useLearnModules`), scoring engines, and multi-choice validation.
                  </p>
                </div>

                <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold text-cyan-400 uppercase">3. AI Agent & Search RAG Engine</span>
                    <span className="text-[11px] text-slate-400">`lib/ai-agent-engine.ts`, `components/search/GoogleAISearch.tsx`</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Client-side token indexing, semantic relevance scoring, automated mock exam synthesis, and conversational tutoring with step-by-step explanations.
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono font-bold text-emerald-400 uppercase">4. Data & Persistence Layer</span>
                    <span className="text-[11px] text-slate-400">`data/*`, `lib/db/database.ts`, `lib/user-tracker.ts`</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Hierarchical question banks (<code className="text-emerald-300">data/[vendor]/[level]/[exam-id].ts</code>), reactive in-memory database with local storage sync, XP/level calculation, and skill badges.
                  </p>
                </div>
              </div>
            </div>

            {/* Hierarchical Question Bank Structure */}
            <div className="rounded-2xl border border-slate-800 bg-nf-surface p-6 sm:p-8">
              <h3 className="text-lg font-bold text-white mb-3">Hierarchical Question Banks Structure</h3>
              <p className="text-xs text-slate-400 mb-4">
                Questions are organized cleanly into vendor and level subdirectories, ensuring zero namespace collisions and maintainable scaling:
              </p>

              <pre className="rounded-xl border border-slate-800 bg-nf-black p-4 text-xs font-mono text-cyan-300 overflow-x-auto leading-relaxed">
{`data/
├── anthropic/
│   ├── foundational/
│   │   ├── prompt-engineering.ts   # Anthropic Prompt Engineering (15 Qs)
│   │   ├── claude-api.ts          # Anthropic Claude API & Tool Use (15 Qs)
│   │   └── ai-safety.ts           # Anthropic AI Safety & Constitutional AI (12 Qs)
│   └── professional/
│       ├── mcp-specialist.ts      # Model Context Protocol Specialist (15 Qs)
│       ├── agentic-architecture.ts # Anthropic Agentic Systems Architect (14 Qs)
│       └── claude-code.ts         # Claude Code CLI Specialist (12 Qs)
├── microsoft/
│   ├── foundational/
│   │   ├── az-900.ts, ab-900.ts, ai-900.ts, gh-900.ts
│   └── professional/
│       ├── ai-102.ts, dp-100.ts, dp-600.ts, az-102.ts, az-204.ts
│       └── ai-3002.ts ... ai-3032.ts (20+ specialized Azure AI exams)
├── databricks/
│   ├── foundational/
│   │   └── databricks-data-engineer-assoc.ts # Delta Lake & Unity Catalog (12 Qs)
│   └── professional/
│       └── databricks-genai-engineer.ts      # Mosaic AI & Vector Search (8 Qs)
└── google/
    ├── foundational/
    │   └── gcp-digital-leader.ts
    └── professional/
        ├── gcp-pca.ts, gcp-pde.ts, gcp-pml.ts, gcp-pcn.ts`}
              </pre>
            </div>
          </div>
        )}

        {/* ─── TAB 4: FUTURE PLANS FOR V2 ────────────────────────────────────────── */}
        {activeTab === 'v2' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="rounded-2xl border border-slate-800 bg-nf-surface p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
                  <Rocket className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Future Plans & V2 Roadmap</h2>
                  <p className="text-xs text-slate-400">Strategic feature backlog and planned architectural enhancements</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* V2 Item 1 */}
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-blue-400">V2.1 • Monetization & Subscriptions</span>
                    <span className="rounded bg-blue-500/10 px-2 py-0.5 text-[10px] text-blue-300 font-semibold">Ready to Wire</span>
                  </div>
                  <h3 className="text-sm font-bold text-white">Live Stripe & LemonSqueezy Payment Gateways</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Connect the existing <code>auth-paywall.ts</code> access gate to live Stripe Webhooks. Add Pro monthly/annual subscriptions, team seat licenses, and automated invoice receipts.
                  </p>
                </div>

                {/* V2 Item 2 */}
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-cyan-400">V2.2 • Live LLM Integration</span>
                    <span className="rounded bg-cyan-500/10 px-2 py-0.5 text-[10px] text-cyan-300 font-semibold">Planned</span>
                  </div>
                  <h3 className="text-sm font-bold text-white">Anthropic Claude 3.7 & Azure OpenAI Streaming</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Connect the AI Copilot to live Anthropic Claude API via SSE streaming. Enable voice-driven oral exam simulations and dynamic question generation adapted to a student's weak areas.
                  </p>
                </div>

                {/* V2 Item 3 */}
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-sky-400">V2.3 • Interactive Hands-On Labs</span>
                    <span className="rounded bg-sky-500/10 px-2 py-0.5 text-[10px] text-sky-300 font-semibold">Planned</span>
                  </div>
                  <h3 className="text-sm font-bold text-white">In-Browser WebContainer & Sandbox Terminals</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Embed browser-based VS Code and terminal sandbox to allow learners to practice building real MCP servers, writing Claude Code CLI commands, and deploying Azure AI SDK code in real time.
                  </p>
                </div>

                {/* V2 Item 4 */}
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-emerald-400">V2.4 • Enterprise Team LMS</span>
                    <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-300 font-semibold">Design Stage</span>
                  </div>
                  <h3 className="text-sm font-bold text-white">SSO & Organization Competency Dashboard</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Integrate Microsoft Entra ID (Azure AD), Okta, and GitHub Enterprise SSO. Engineering managers can track team certification pass rates, assign exam tracks, and export compliance reports.
                  </p>
                </div>

                {/* V2 Item 5 */}
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-amber-400">V2.5 • Offline Progressive Web App</span>
                    <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-300 font-semibold">Planned</span>
                  </div>
                  <h3 className="text-sm font-bold text-white">PWA & Offline IndexedDB Sync</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Add Service Workers and manifest for 100% offline study during commutes or flights, with automatic background synchronization upon reconnecting.
                  </p>
                </div>

                {/* V2 Item 6 */}
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-rose-400">V2.6 • Community Question Review</span>
                    <span className="rounded bg-rose-500/10 px-2 py-0.5 text-[10px] text-rose-300 font-semibold">Idea</span>
                  </div>
                  <h3 className="text-sm font-bold text-white">Peer-Reviewed Community Question Bank</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Enable certified professionals to submit new questions with automated schema validation, AI hallucination checks, and upvoting workflows.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB 5: DEVELOPER ONBOARDING & CODE MAP ───────────────────────────── */}
        {activeTab === 'onboarding' && (
          <div className="space-y-8 animate-in fade-in duration-200">
            <div className="rounded-2xl border border-slate-800 bg-nf-surface p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                  <Code2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Developer Onboarding & Quickstart</h2>
                  <p className="text-xs text-slate-400">How to get up to speed in under 5 minutes</p>
                </div>
              </div>

              {/* Step by Step */}
              <div className="space-y-6">
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-slate-200">1. Running the Local Environment</h3>
                  <pre className="rounded-xl border border-slate-800 bg-nf-black p-3 text-xs font-mono text-emerald-400">
{`# Install dependencies
npm install

# Run development server
npm run dev

# Run full production build & TypeScript type check
npm run build`}
                  </pre>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-slate-200">2. Adding a New Exam in 3 Steps</h3>
                  <ol className="list-decimal list-inside space-y-2 text-xs text-slate-300">
                    <li>
                      <strong>Create Question Bank:</strong> Add a file in <code>data/{'{vendor}'}/{'{level}'}/{'{exam-id}'}.ts</code> returning <code>Question[]</code>.
                    </li>
                    <li>
                      <strong>Register in Master Registry:</strong> Add the metadata entry in <code>lib/exam-registry.ts</code> with title, icon, tags, and duration.
                    </li>
                    <li>
                      <strong>Load Question Bank:</strong> Add the loader function in <code>lib/exam-registry.ts</code> in <code>getQuestionsForExam()</code>. Dynamic routing at <code>/exam/[examId]</code> handles the rest automatically!
                    </li>
                  </ol>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-slate-200">3. Key Files & Responsibilities</h3>
                  <div className="rounded-xl border border-slate-800 overflow-hidden text-xs">
                    <table className="w-full text-left">
                      <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
                        <tr>
                          <th className="py-2.5 px-4 font-semibold">File / Directory</th>
                          <th className="py-2.5 px-4 font-semibold">Purpose & Description</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                        <tr>
                          <td className="py-2 px-4 text-blue-400">lib/exam-registry.ts</td>
                          <td className="py-2 px-4 text-slate-300 font-sans">Single source of truth for all 38 certifications and question bank loaders.</td>
                        </tr>
                        <tr>
                          <td className="py-2 px-4 text-cyan-400">lib/ai-agent-engine.ts</td>
                          <td className="py-2 px-4 text-slate-300 font-sans">Semantic AI question search, interactive tutor, concept explanation generator.</td>
                        </tr>
                        <tr>
                          <td className="py-2 px-4 text-sky-400">lib/db/database.ts</td>
                          <td className="py-2 px-4 text-slate-300 font-sans">Reactive database repository for user progress, bookmarks, and activity logs.</td>
                        </tr>
                        <tr>
                          <td className="py-2 px-4 text-emerald-400">lib/user-tracker.ts</td>
                          <td className="py-2 px-4 text-slate-300 font-sans">XP gamification, streak calculator, skill verification badges, weak topics.</td>
                        </tr>
                        <tr>
                          <td className="py-2 px-4 text-purple-400">hooks/use-auth.ts</td>
                          <td className="py-2 px-4 text-slate-300 font-sans">Paywall & auth hook handling 5-question guest limits and pro access.</td>
                        </tr>
                        <tr>
                          <td className="py-2 px-4 text-amber-400">components/quiz/QuizShell.tsx</td>
                          <td className="py-2 px-4 text-slate-300 font-sans">Quiz runner with countdown timer, bookmarking, and instant explanation reveal.</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom CTA / Action */}
        <div className="mt-12 rounded-2xl border border-blue-500/20 bg-gradient-to-r from-blue-950/30 to-cyan-950/30 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-lg font-bold text-white mb-1">Ready to explore the platform?</h3>
            <p className="text-xs text-slate-400">Take a practice quiz or interact with the AI Copilot Tutor now.</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-colors"
            >
              Explore 38 Exams
            </Link>
            <Link
              href="/chat"
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 transition-colors shadow-md shadow-blue-500/20"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Launch AI Tutor</span>
            </Link>
          </div>
        </div>

      </main>
    </div>
  );
}
