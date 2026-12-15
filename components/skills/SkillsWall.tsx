'use client';

/**
 * components/skills/SkillsWall.tsx
 *
 * Skills wall with two views, switched by a Skills / People toggle at the top:
 *   Skills  - header with stats bar, category tabs plus search input, then a grid of skill
 *             cards (progress bar, description, competency chips, footer actions).
 *             Skill data is defined here.
 *   People  - searchable directory of employees by skill, experience and availability
 *             with Slack contact (components/skills/PeopleDirectory.tsx, dummy data).
 */
import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { PeopleDirectory } from './PeopleDirectory';
import {
  Sparkles, Award, CheckCircle, Zap, Shield, BookOpen,
  ArrowRight, Search, Layers, Bot, Cpu, Terminal, Database,
  GitBranch, Lock, Server, BarChart3, Code2, Users
} from 'lucide-react';

export interface SkillItem {
  id: string;
  name: string;
  category: 'Anthropic & MCP' | 'Azure AI & GenAI' | 'Databricks & Lakehouse' | 'Cloud Architecture' | 'GitHub & Security' | 'Data & Fabric';
  proficiency: number; // 0 - 100
  level: 'Expert' | 'Advanced' | 'Proficient';
  icon: string;
  description: string;
  competencies: string[];
  certAlignment: string;
  quizHref: string;
  learnHref: string;
}

export const SKILLS_LIST: SkillItem[] = [
  // ─── ANTHROPIC & MCP ────────────────────────────────────────────────────────
  {
    id: 'anthropic-prompt-eng',
    name: 'Claude Prompt Engineering',
    category: 'Anthropic & MCP',
    proficiency: 98,
    level: 'Expert',
    icon: '⚡',
    description: 'XML structural tagging, Chain-of-Thought (<thinking> tags), response prefilling, few-shot demonstration design, and prompt caching.',
    competencies: ['XML Prompt Structuring', 'Response Prefilling', 'Chain-of-Thought (CoT)', 'Prompt Caching (-90% cost)', 'Few-Shot Optimization'],
    certAlignment: 'Anthropic Certified Prompt Engineer',
    quizHref: '/exam/anthropic-prompt-eng',
    learnHref: '/learn?tab=anthropic-prompt-eng',
  },
  {
    id: 'anthropic-mcp',
    name: 'Model Context Protocol (MCP)',
    category: 'Anthropic & MCP',
    proficiency: 96,
    level: 'Expert',
    icon: '🔌',
    description: 'Building custom MCP servers/clients, JSON-RPC 2.0 protocol, stdio & SSE transports, resources, tools, prompts, sampling, and root scopes.',
    competencies: ['JSON-RPC 2.0 Spec', 'stdio & SSE Transports', 'Tools & JSON Schema', 'Resources & Prompts', 'Sampling & Security Roots'],
    certAlignment: 'Anthropic MCP Specialist',
    quizHref: '/exam/anthropic-mcp-spec',
    learnHref: '/learn?tab=anthropic-mcp-spec',
  },
  {
    id: 'anthropic-claude-api',
    name: 'Claude Messages API & Tool Use',
    category: 'Anthropic & MCP',
    proficiency: 95,
    level: 'Expert',
    icon: '🛠️',
    description: 'Implementing function calling / tool use, multimodal vision analysis, Server-Sent Events (SSE) streaming, and ephemeral cache control.',
    competencies: ['Messages API Endpoints', 'Tool Calling & Error Handling', 'Multimodal Vision API', 'SSE Stream Handling', 'Extended Thinking Budget'],
    certAlignment: 'Claude API & Tool Use Developer',
    quizHref: '/exam/anthropic-claude-api',
    learnHref: '/learn?tab=anthropic-claude-api',
  },
  {
    id: 'anthropic-agentic-arch',
    name: 'Agentic Workflows & Multi-Agent Systems',
    category: 'Anthropic & MCP',
    proficiency: 94,
    level: 'Expert',
    icon: '🤖',
    description: 'Architecting Orchestrator-Workers, Evaluator-Optimizer loops, dynamic routing, parallel execution, context window pruning, and HITL.',
    competencies: ['Orchestrator-Workers Pattern', 'Evaluator-Optimizer Loops', 'Context Window Pruning', 'Routing & Parallelization', 'Human-in-the-Loop Guards'],
    certAlignment: 'Claude Agentic Architecture',
    quizHref: '/exam/anthropic-agentic-arch',
    learnHref: '/learn?tab=anthropic-agentic-arch',
  },
  {
    id: 'anthropic-ai-safety',
    name: 'Constitutional AI & Safety Governance',
    category: 'Anthropic & MCP',
    proficiency: 92,
    level: 'Advanced',
    icon: '🛡️',
    description: 'Constitutional AI (CAI), RLAIF self-critique, Responsible Scaling Policy (RSP/ASL tiers), prompt injection defenses, and mechanistic interpretability.',
    competencies: ['Constitutional AI & RLAIF', 'Responsible Scaling Policy (ASL)', 'Indirect Prompt Injection Defense', 'Red Teaming & Safety Benchmarks', 'Mechanistic Interpretability'],
    certAlignment: 'Anthropic AI Safety Specialist',
    quizHref: '/exam/anthropic-ai-safety',
    learnHref: '/learn?tab=anthropic-ai-safety',
  },
  {
    id: 'anthropic-claude-code',
    name: 'Claude Code CLI & Terminal Automation',
    category: 'Anthropic & MCP',
    proficiency: 95,
    level: 'Expert',
    icon: '💻',
    description: 'Terminal workflows, CLAUDE.md project memory configuration, headless automation, slash commands, MCP server integration, and permission models.',
    competencies: ['CLAUDE.md Memory Architecture', 'Headless CI/CD Automation', 'Slash Commands (/compact, /init)', 'CLI Permission Security', 'MCP Server Binding'],
    certAlignment: 'Claude Code CLI Specialist',
    quizHref: '/exam/anthropic-claude-code',
    learnHref: '/learn?tab=anthropic-claude-code',
  },

  // ─── AZURE AI & GENAI ───────────────────────────────────────────────────────
  {
    id: 'azure-openai',
    name: 'Azure OpenAI & GPT-4o Deployment',
    category: 'Azure AI & GenAI',
    proficiency: 96,
    level: 'Expert',
    icon: '✨',
    description: 'Enterprise GPT-4o deployments, Private Endpoints, Token bucket rate limiting (APIM Gateway), fine-tuning, and content safety filtering.',
    competencies: ['GPT-4o & Multimodal Inference', 'Azure APIM AI Gateway', 'Enterprise Private Networking', 'Token Quota Management (TPM)', 'Fine-Tuning & Custom LoRA'],
    certAlignment: 'AI-050 / AI-3002',
    quizHref: '/exam/ai-050',
    learnHref: '/learn?tab=ai-050',
  },
  {
    id: 'azure-ai-search-rag',
    name: 'Azure AI Search & Advanced RAG',
    category: 'Azure AI & GenAI',
    proficiency: 97,
    level: 'Expert',
    icon: '🔍',
    description: 'Hybrid search (BM25 + text-embedding-3), Semantic Ranker (Turing models), custom chunking skillsets, HNSW vector indexing, and GraphRAG.',
    competencies: ['Hybrid Search (Keyword + Vector)', 'Semantic Ranker Re-scoring', 'Text SplitSkill & Chunking', 'Cosmos DB Vector Search', 'GraphRAG Knowledge Graphs'],
    certAlignment: 'AI-3019 / AI-102',
    quizHref: '/exam/ai-3019',
    learnHref: '/learn?tab=ai-3019',
  },
  {
    id: 'semantic-kernel',
    name: 'Semantic Kernel & Copilot Engineering',
    category: 'Azure AI & GenAI',
    proficiency: 93,
    level: 'Advanced',
    icon: '🧩',
    description: 'Building AI applications with Semantic Kernel SDK, native plugins, prompt functions, planners, vector memory, and Copilot Studio connectors.',
    competencies: ['Semantic Kernel Plugins', 'Prompts-as-Code', 'Planners & Dynamic Execution', 'Vector Memory Stores', 'Azure AI Foundry Connectors'],
    certAlignment: 'AI-3018 / AI-3016',
    quizHref: '/exam/ai-3018',
    learnHref: '/learn?tab=ai-3018',
  },
  {
    id: 'azure-ai-content-safety',
    name: 'Azure AI Content Safety & Prompt Shields',
    category: 'Azure AI & GenAI',
    proficiency: 94,
    level: 'Expert',
    icon: '🔒',
    description: 'Protecting generative applications using Prompt Shields (jailbreak detection, indirect injection defense), protected material detection, and groundedness.',
    competencies: ['Prompt Shields Defense', 'Jailbreak & Attack Detection', 'Groundedness Verification', 'Severity Threshold Filtering', 'Responsible AI Metrics'],
    certAlignment: 'AI-3017 / AI-3025',
    quizHref: '/exam/ai-3017',
    learnHref: '/learn?tab=ai-3017',
  },
  {
    id: 'azure-ai-services',
    name: 'Azure AI Cognitive Services Suite',
    category: 'Azure AI & GenAI',
    proficiency: 95,
    level: 'Expert',
    icon: '👁️',
    description: 'Azure AI Document Intelligence (prebuilt invoices/receipts/layout), Computer Vision & OCR, Real-time Speech Translation, and AI Language.',
    competencies: ['Document Intelligence Layout/OCR', 'Custom Vision & Image Analysis', 'Real-Time Speech-to-Text & TTS', 'Conversational Language Understanding', 'PII Redaction & Sentiment'],
    certAlignment: 'AI-102 / AI-900',
    quizHref: '/exam/ai-102',
    learnHref: '/learn?tab=ai-102',
  },
  {
    id: 'azure-ml-mlops',
    name: 'Azure Machine Learning & LLMOps',
    category: 'Azure AI & GenAI',
    proficiency: 91,
    level: 'Advanced',
    icon: '📈',
    description: 'MLflow experiment tracking, Automated ML (AutoML), Sweep hyperparameter jobs, Managed Online Endpoints, and automated CI/CD evaluation pipelines.',
    competencies: ['MLflow Experiment Tracking', 'AutoML & Azure ML Pipelines', 'Managed Online Endpoints', 'Data & Concept Drift Monitors', 'Responsible AI Dashboard (SHAP)'],
    certAlignment: 'DP-100 / AI-3021',
    quizHref: '/exam/dp-100',
    learnHref: '/learn?tab=dp-100',
  },

  // ─── DATA & FABRIC ──────────────────────────────────────────────────────────
  {
    id: 'microsoft-fabric',
    name: 'Microsoft Fabric & OneLake',
    category: 'Data & Fabric',
    proficiency: 94,
    level: 'Expert',
    icon: '📊',
    description: 'OneLake Delta Lake (Delta-Parquet), Direct Lake mode for sub-second Power BI queries, Lakehouse vs Warehouse, and Fabric Copilot AI.',
    competencies: ['OneLake & Zero-Copy Shortcuts', 'Delta-Parquet & V-Order Optimization', 'Direct Lake Semantic Models', 'Medallion Architecture (Bronze/Silver/Gold)', 'Fabric Copilot Data Engineering'],
    certAlignment: 'DP-600',
    quizHref: '/exam/dp-600',
    learnHref: '/learn?tab=dp-600',
  },

  // ─── DATABRICKS & LAKEHOUSE ─────────────────────────────────────────────────
  {
    id: 'databricks-lakehouse-unity',
    name: 'Databricks Lakehouse & Unity Catalog',
    category: 'Databricks & Lakehouse',
    proficiency: 96,
    level: 'Expert',
    icon: '🧱',
    description: 'Delta Lake ACID transaction log, Delta Live Tables (DLT) declarative ETL, Unity Catalog 3-level governance, and Auto Loader cloud notification ingestion.',
    competencies: ['Delta Lake ACID & Time Travel', 'Delta Live Tables (DLT)', 'Unity Catalog 3-Level Governance', 'Auto Loader (cloudFiles)', 'Z-Order Optimization'],
    certAlignment: 'Databricks Certified Data Engineer Associate',
    quizHref: '/exam/databricks-data-engineer-assoc',
    learnHref: '/learn?tab=databricks-data-engineer-assoc',
  },
  {
    id: 'databricks-mosaic-genai',
    name: 'Databricks Mosaic AI & Vector Search',
    category: 'Databricks & Lakehouse',
    proficiency: 95,
    level: 'Expert',
    icon: '🧠',
    description: 'Mosaic AI Agent Framework, Vector Search Delta Sync Indexes, MLflow 2.x LLM-as-a-judge evaluation, and Serverless Foundation Model Serving.',
    competencies: ['Vector Search Delta Sync', 'MLflow 2.x LLM Evaluation', 'Mosaic AI Agent Framework', 'Foundation Model APIs', 'Fine-Tuning PEFT/LoRA'],
    certAlignment: 'Databricks Certified Generative AI Engineer',
    quizHref: '/exam/databricks-genai-engineer',
    learnHref: '/learn?tab=databricks-genai-engineer',
  },

  // ─── CLOUD ARCHITECTURE ─────────────────────────────────────────────────────
  {
    id: 'azure-cloud-core',
    name: 'Azure Cloud Architecture & Networking',
    category: 'Cloud Architecture',
    proficiency: 96,
    level: 'Expert',
    icon: '☁️',
    description: 'Virtual Networks (VNets), Private Endpoints, Azure Functions (Serverless), Cosmos DB partitioning, App Service, and Entra ID Managed Identities.',
    competencies: ['Private Link & VNet Peering', 'Azure Functions & Durable Patterns', 'Cosmos DB Partitioning & RU/s', 'Entra ID RBAC & Managed Identity', 'Well-Architected Framework'],
    certAlignment: 'AZ-900 / AZ-102 / AZ-204',
    quizHref: '/quiz',
    learnHref: '/learn?tab=az-900',
  },

  // ─── GITHUB & SECURITY ──────────────────────────────────────────────────────
  {
    id: 'github-advanced-security',
    name: 'GitHub Advanced Security & Copilot',
    category: 'GitHub & Security',
    proficiency: 95,
    level: 'Expert',
    icon: '🐙',
    description: 'CodeQL semantic code scanning, secret scanning with push protection, Dependabot alerts, GitHub Actions CI/CD workflows, and GitHub Copilot.',
    competencies: ['CodeQL Semantic Scanning', 'Secret Scanning & Push Protection', 'Dependabot Automated Updates', 'GitHub Actions Secure Workflows', 'GitHub Copilot Enterprise'],
    certAlignment: 'GH-300 / GH-600 / GH-900',
    quizHref: '/exam/gh-600',
    learnHref: '/learn?tab=gh-600',
  },
];

export function SkillsWall() {
  const [view, setView] = useState<'skills' | 'people'>('skills');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['All', 'Anthropic & MCP', 'Azure AI & GenAI', 'Databricks & Lakehouse', 'Cloud Architecture', 'Data & Fabric', 'GitHub & Security'];

  const filteredSkills = useMemo(() => {
    return SKILLS_LIST.filter((skill) => {
      const matchCat = activeCategory === 'All' || skill.category === activeCategory;
      const matchSearch =
        searchQuery.trim().length === 0 ||
        skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        skill.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        skill.competencies.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCat && matchSearch;
    });
  }, [activeCategory, searchQuery]);

  return (
    <div className="w-full">
      {/* ── View toggle: Skills grid / People directory ── */}
      <div className="mb-4 inline-flex rounded-lg border border-nf-line bg-nf-bg p-1" role="tablist" aria-label="Skills wall view">
        {([['skills', 'Skills', Sparkles], ['people', 'People', Users]] as const).map(([id, label, Icon]) => (
          <button
            key={id}
            role="tab"
            aria-selected={view === id}
            onClick={() => setView(id)}
            className={`flex items-center gap-1.5 rounded-md px-4 py-1.5 text-xs font-bold transition-colors ${
              view === id ? 'bg-ibm text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      {view === 'people' ? (
        <PeopleDirectory />
      ) : (
      <>
      {/* ── Skills Wall Header & Stats Bar ── */}
      <div className="mb-6 rounded-2xl border border-blue-500/25 bg-nf-surface p-6 shadow-xl shadow-blue-950/30">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-400 mb-1">
              <Sparkles className="h-4 w-4" /> Verified Competency Matrix
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">
              AI & Cloud Engineering Skills Wall
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Demonstrated proficiencies aligned with official Anthropic and Microsoft Learn certification standards.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex flex-wrap items-center gap-4 text-center">
            <div className="rounded-xl border border-slate-800 bg-nf-bg px-4 py-2">
              <div className="text-xl font-black text-blue-400">15+</div>
              <div className="text-[11px] text-slate-400">Core Skills</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-nf-bg px-4 py-2">
              <div className="text-xl font-black text-sky-400">95%</div>
              <div className="text-[11px] text-slate-400">Avg Mastery</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-nf-bg px-4 py-2">
              <div className="text-xl font-black text-emerald-400">38</div>
              <div className="text-[11px] text-slate-400">Exams Covered</div>
            </div>
          </div>
        </div>

        {/* ── Search and Filter Controls ── */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
          {/* Category Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  activeCategory === cat
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'border border-slate-800 bg-nf-bg text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search skills, tools, specs..."
              className="w-full rounded-lg border border-slate-800 bg-nf-bg py-1.5 pl-8 pr-3 text-xs text-slate-200 placeholder:text-slate-500 outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* ── Skills Grid ── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredSkills.map((skill) => (
          <div
            key={skill.id}
            className="group relative flex flex-col justify-between rounded-xl border border-slate-800/90 bg-nf-surface p-5 transition-all duration-200 hover:border-blue-500/50 hover:bg-nf-elevated hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-950/40"
          >
            {/* Top Bar Line */}
            <div className="absolute left-0 right-0 top-0 h-[2px] rounded-t-xl bg-gradient-to-r from-blue-500/60 via-sky-400/40 to-transparent" />

            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{skill.icon}</span>
                  <div>
                    <h3 className="text-sm font-bold text-white group-hover:text-sky-300 transition-colors">
                      {skill.name}
                    </h3>
                    <span className="text-[11px] text-slate-400">{skill.category}</span>
                  </div>
                </div>

                <span className="rounded-full bg-blue-500/10 border border-blue-500/30 px-2 py-0.5 text-[10px] font-bold text-sky-400">
                  {skill.level} ({skill.proficiency}%)
                </span>
              </div>

              {/* Progress Bar */}
              <div className="mb-3">
                <div className="h-1.5 w-full rounded-full bg-slate-900 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400 transition-all duration-500"
                    style={{ width: `${skill.proficiency}%` }}
                  />
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                {skill.description}
              </p>

              {/* Competency Chips */}
              <div className="mb-4 flex flex-wrap gap-1.5">
                {skill.competencies.map((comp) => (
                  <span
                    key={comp}
                    className="rounded-md border border-slate-800 bg-nf-bg px-2 py-0.5 text-[10px] font-medium text-slate-400"
                  >
                    {comp}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer with Cert alignment & Actions */}
            <div className="border-t border-slate-800/80 pt-3">
              <div className="text-[11px] text-slate-400 mb-3 flex items-center gap-1">
                <Award className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                <span className="truncate">{skill.certAlignment}</span>
              </div>

              <div className="flex gap-2">
                <Link
                  href={skill.quizHref}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white py-1.5 text-xs font-bold transition-colors"
                >
                  <Zap className="h-3 w-3" /> Practice
                </Link>
                <Link
                  href={skill.learnHref}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/40 text-slate-300 hover:text-white hover:border-slate-600 py-1.5 text-xs font-semibold transition-colors"
                >
                  <BookOpen className="h-3 w-3" /> Notes
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
      </>
      )}
    </div>
  );
}
