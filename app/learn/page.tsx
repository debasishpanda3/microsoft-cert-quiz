'use client';

/**
 * app/learn/page.tsx
 *
 * Cheatsheets page (/learn). Header, vendor tab selector, in-sheet search, overview banner,
 * then the active cheatsheet's sections rendered as cards. Sheet data is defined in this file.
 */
import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  BookOpen, Zap, Database, Shield, Cloud, Bot, Layers,
  Code2, Terminal, ArrowRight, Search, Sparkles, Server, CheckCircle2
} from 'lucide-react';
import {
  AnthropicLogo,
  AzureLogo,
  DatabricksLogo,
  SAPLogo,
  SalesforceLogo,
  ServiceNowLogo,
  GitHubLogo
} from '@/components/ui/VendorLogos';

interface CheatsheetTopic {
  title: string;
  items: Array<{ term: string; definition: string }>;
}

interface CheatsheetData {
  id: string;
  code: string;
  title: string;
  provider: string;
  vendorLogo: React.ReactNode;
  quizHref: string;
  summary: string;
  topics: CheatsheetTopic[];
}

const CHEATSHEETS: CheatsheetData[] = [
  // ─── ANTHROPIC CLAUDE & MCP ───────────────────────────────────────────────
  {
    id: 'anthropic-mcp',
    code: 'Anthropic Claude & MCP',
    title: 'Model Context Protocol & Prompt Engineering',
    provider: 'Anthropic',
    vendorLogo: <AnthropicLogo className="h-4 w-4 text-amber-400" />,
    quizHref: '/exam/anthropic-mcp-spec',
    summary: 'Standardized client-server protocol and XML structured prompt techniques for Claude.',
    topics: [
      {
        title: 'Model Context Protocol (MCP) Core',
        items: [
          { term: 'JSON-RPC 2.0', definition: 'The underlying protocol standard used for all MCP client/server request, response, and notification messages.' },
          { term: 'Transports', definition: 'stdio (for local process subprocess communication via stdin/stdout) and SSE (Server-Sent Events over HTTP for remote servers).' },
          { term: 'MCP Primitives', definition: 'Resources (readable file/data context), Prompts (parameterized templates), Tools (callable executable functions with JSON Schema), and Sampling (server-initiated LLM calls).' },
          { term: 'Security Roots', definition: 'Defines filesystem directory boundaries exposing only approved file paths to prevent unauthorized directory traversal.' },
        ],
      },
      {
        title: 'Claude Prompt Engineering',
        items: [
          { term: 'XML Tagging', definition: 'Use structured tags (<context>, <instructions>, <documents>) to separate instructions and prevent injection.' },
          { term: 'Chain-of-Thought (<thinking>)', definition: 'Instructs Claude to write explicit reasoning inside <thinking> tags before producing final output.' },
          { term: 'Prompt Caching', definition: 'Cache reusable static prefixes (system instructions, tool definitions, large docs) with a 5-minute TTL for 90% cost savings.' },
          { term: 'Response Prefilling', definition: 'Prefill the Assistant turn (e.g. "```json" or "<answer>") to enforce exact output format without extra tokens.' },
        ],
      },
    ],
  },

  // ─── AZURE AI & OPENAI ───────────────────────────────────────────────────
  {
    id: 'azure-ai-102',
    code: 'Azure AI-102',
    title: 'Azure AI Engineer & Azure OpenAI',
    provider: 'Microsoft',
    vendorLogo: <AzureLogo className="h-4 w-4" />,
    quizHref: '/exam/ai-102',
    summary: 'Building enterprise generative AI, computer vision, NLP, and vector search on Azure.',
    topics: [
      {
        title: 'Azure OpenAI & Generative AI',
        items: [
          { term: 'Provisioned Throughput Units (PTU)', definition: 'Reserved model inference capacity providing predictable latency and guaranteed throughput without per-token rate limits.' },
          { term: 'Content Safety Filters', definition: 'Built-in real-time content filtering detecting Hate, Sexual, Violence, Self-harm, and Prompt Injection with configurable severity thresholds.' },
          { term: 'Semantic Caching', definition: 'Caches responses to semantically similar queries using vector distance to reduce model API latency and costs.' },
          { term: 'Semantic Kernel SDK', definition: 'Lightweight orchestration SDK for blending LLM plugins, native code functions, and vector memory into AI agents.' },
        ],
      },
      {
        title: 'Azure AI Search & Hybrid RAG',
        items: [
          { term: 'Hybrid Search + Semantic Reranker', definition: 'Combines BM25 keyword matching with vector similarity search (HNSW), followed by deep semantic ranker scoring.' },
          { term: 'text-embedding-3', definition: 'High-performance embedding models (Small: 1536d, Large: 3072d) supporting dimension shortening with minimal accuracy loss.' },
        ],
      },
    ],
  },

  // ─── DATABRICKS LAKEHOUSE ─────────────────────────────────────────────────
  {
    id: 'databricks-lakehouse',
    code: 'Databricks DE & GenAI',
    title: 'Lakehouse Architecture, Delta Lake & Mosaic AI',
    provider: 'Databricks',
    vendorLogo: <DatabricksLogo className="h-4 w-4" />,
    quizHref: '/exam/databricks-data-engineer-assoc',
    summary: 'Unified ACID data lakehouse, Delta Live Tables (DLT), and Mosaic AI vector indexing.',
    topics: [
      {
        title: 'Lakehouse & Delta Lake Essentials',
        items: [
          { term: 'Delta Transaction Log (_delta_log)', definition: 'Write-ahead log containing JSON commits and checkpoint Parquet files providing full ACID transactions.' },
          { term: 'Medallion Architecture', definition: 'Bronze (raw ingestion), Silver (cleaned/filtered/enriched with schema validation), Gold (business aggregated BI tables).' },
          { term: 'Auto Loader (cloudFiles)', definition: 'Scalable file notification streaming ingestion using cloud queues (SQS/Event Grid) without polling.' },
          { term: 'Unity Catalog 3-Level Namespace', definition: 'catalog.schema.table structure with centralized ANSI SQL access controls and data lineage.' },
        ],
      },
      {
        title: 'Mosaic AI & Vector Search',
        items: [
          { term: 'Vector Search Delta Sync', definition: 'Pipelines that automatically compute embeddings from Delta Change Data Feed (CDF) in near real-time.' },
          { term: 'MLflow 2.x Evaluate', definition: 'Automated LLM-as-a-judge benchmarking for toxicity, faithfulness, and answer relevance in RAG.' },
        ],
      },
    ],
  },

  // ─── SAP ENTERPRISE ERP ───────────────────────────────────────────────────
  {
    id: 'sap-s4hana',
    code: 'SAP S/4HANA & BTP',
    title: 'S/4HANA In-Memory ERP & Clean Core',
    provider: 'SAP',
    vendorLogo: <SAPLogo className="h-4 w-4" />,
    quizHref: '/exam/sap-s4hana-fund',
    summary: 'Modern SAP ERP in-memory architecture, Universal Journal, and Clean Core extensions on SAP BTP.',
    topics: [
      {
        title: 'S/4HANA Architecture & Clean Core',
        items: [
          { term: 'Universal Journal (ACDOCA)', definition: 'Single financial line-item table unifying General Ledger (FI), Controlling (CO), Asset Accounting, and Material Ledger.' },
          { term: 'Clean Core Strategy', definition: 'Zero modifications to the core ERP; all custom business logic is decoupled and built on SAP BTP via released APIs.' },
          { term: 'SAP Fiori UX', definition: 'Role-based, responsive frontend built with SAPUI5 and OData REST services.' },
        ],
      },
      {
        title: 'SAP BTP & Generative AI Hub',
        items: [
          { term: 'Cloud Application Programming (CAP)', definition: 'Declarative framework using Core Data Services (.cds) for building enterprise microservices.' },
          { term: 'SAP Generative AI Hub & Joule', definition: 'Managed AI gateway connecting foundation models with enterprise grounding and SAP data privacy.' },
        ],
      },
    ],
  },

  // ─── SALESFORCE CRM & AI ──────────────────────────────────────────────────
  {
    id: 'salesforce-ai',
    code: 'Salesforce AI & Agentforce',
    title: 'Einstein 1 Platform & Autonomous Agents',
    provider: 'Salesforce',
    vendorLogo: <SalesforceLogo className="h-4 w-4" />,
    quizHref: '/exam/salesforce-ai-spec',
    summary: 'Agentforce autonomous agents, Atlas Reasoning Engine, and Einstein Trust Layer.',
    topics: [
      {
        title: 'Einstein 1 & Agentforce',
        items: [
          { term: 'Einstein Trust Layer', definition: 'Enforces zero-data retention with third-party LLMs, dynamic PII masking, and toxicity guardrails.' },
          { term: 'Atlas Reasoning Engine', definition: 'Autonomous brain evaluating user intent, selecting Flow/Apex tools dynamically, and executing multi-step goals.' },
          { term: 'Data Cloud Grounding', definition: 'Unifies multi-source enterprise data streams into Customer 360 to ground generative prompt templates.' },
          { term: '@InvocableMethod', definition: 'Apex annotation that exposes custom business logic as callable tools to Agentforce and Flow Builder.' },
        ],
      },
    ],
  },

  // ─── SERVICENOW ───────────────────────────────────────────────────────────
  {
    id: 'servicenow-csa',
    code: 'ServiceNow CSA & Now Assist',
    title: 'Now Platform & Generative AI Architecture',
    provider: 'ServiceNow',
    vendorLogo: <ServiceNowLogo className="h-4 w-4" />,
    quizHref: '/exam/servicenow-csa',
    summary: 'Core ServiceNow administration, scoped application architecture, and Now Assist generative AI.',
    topics: [
      {
        title: 'ServiceNow Platform Core',
        items: [
          { term: 'CMDB (cmdb_ci)', definition: 'Base table from which all Configuration Items (servers, hardware, software) inherit relationships.' },
          { term: 'Client Scripts vs Business Rules', definition: 'Client Scripts execute in the browser UI (onLoad/onChange); Business Rules run server-side before/after database commits.' },
          { term: 'Scoped Applications', definition: 'Encapsulates custom apps with namespace isolation (x_company_app) to protect instance stability.' },
        ],
      },
      {
        title: 'Now Assist & GenAI Controller',
        items: [
          { term: 'GenAI Controller', definition: 'Central engine coordinating LLM routing, prompt formatting, PII redaction, and response evaluation.' },
          { term: 'Now Assist for ITSM', definition: 'Automatic incident summarization, live chat synthesis, and resolution notes authoring.' },
        ],
      },
    ],
  },
];

export default function LearnPage() {
  const [activeTab, setActiveTab] = useState<string>('anthropic-mcp');
  const [searchQuery, setSearchQuery] = useState('');

  const activeCheatsheet = useMemo(() => {
    return CHEATSHEETS.find((c) => c.id === activeTab) || CHEATSHEETS[0];
  }, [activeTab]);

  const filteredTopics = useMemo(() => {
    if (!searchQuery.trim()) return activeCheatsheet.topics;
    const q = searchQuery.toLowerCase();
    return activeCheatsheet.topics
      .map((section) => ({
        ...section,
        items: section.items.filter(
          (item) => item.term.toLowerCase().includes(q) || item.definition.toLowerCase().includes(q)
        ),
      }))
      .filter((section) => section.items.length > 0);
  }, [activeCheatsheet, searchQuery]);

  return (
    <div className="min-h-screen bg-nf-black text-slate-100 py-10 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-sky-400 mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            <span>High-Yield Revision Cheatsheets</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight mb-2">
            Exam Knowledge Cheatsheets
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Concise, high-yield concept breakdowns and architecture summaries for rapid certification revision.
          </p>
        </div>

        {/* Tab Selector Buttons */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
          {CHEATSHEETS.map((sheet) => (
            <button
              key={sheet.id}
              onClick={() => {
                setActiveTab(sheet.id);
                setSearchQuery('');
              }}
              className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                activeTab === sheet.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'border border-slate-800 bg-nf-surface text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {sheet.vendorLogo}
              <span>{sheet.code}</span>
            </button>
          ))}
        </div>

        {/* Search within active cheatsheet */}
        <div className="relative mb-6">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search within ${activeCheatsheet.code} concepts...`}
            className="w-full rounded-xl border border-slate-800 bg-nf-surface py-2 pl-10 pr-4 text-xs text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        {/* Cheatsheet Overview Banner */}
        <div className="rounded-2xl border border-blue-500/20 bg-gradient-to-r from-nf-surface to-nf-elevated p-5 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              {activeCheatsheet.vendorLogo}
              <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">
                {activeCheatsheet.provider} Track
              </span>
            </div>
            <h2 className="text-lg font-bold text-white">{activeCheatsheet.title}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{activeCheatsheet.summary}</p>
          </div>

          <Link
            href={activeCheatsheet.quizHref}
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 text-xs font-semibold transition-all shadow-md shadow-blue-600/20 shrink-0"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Practice {activeCheatsheet.code} Exam</span>
          </Link>
        </div>

        {/* Cheatsheet Sections & Cards */}
        <div className="space-y-6">
          {filteredTopics.map((topic) => (
            <div key={topic.title} className="rounded-2xl border border-slate-800 bg-nf-bg p-5 sm:p-6 shadow-xl">
              <h3 className="text-sm font-bold text-white mb-4 pb-2 border-b border-slate-800 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-400" />
                <span>{topic.title}</span>
              </h3>

              <div className="grid gap-3 sm:grid-cols-2">
                {topic.items.map((item) => (
                  <div
                    key={item.term}
                    className="rounded-xl border border-slate-800/80 bg-nf-surface p-3.5 hover:border-slate-700 transition-colors"
                  >
                    <div className="font-mono text-xs font-bold text-sky-300 mb-1">
                      {item.term}
                    </div>
                    <div className="text-xs text-slate-300 leading-relaxed font-sans">
                      {item.definition}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {filteredTopics.length === 0 && (
            <div className="rounded-2xl border border-slate-800 bg-nf-surface p-8 text-center text-xs text-slate-400">
              No matching concepts found for &ldquo;{searchQuery}&rdquo;. Try another term.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
