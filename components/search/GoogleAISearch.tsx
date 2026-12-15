'use client';

/**
 * components/search/GoogleAISearch.tsx
 *
 * AI search box (home page). Main search input, category pills and suggestion chips,
 * then an AI Overview panel showing the answer, a matched question card, action chips
 * and matched exams.
 */
import React, { useState, useMemo, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Search, Sparkles, ArrowRight, BookOpen, Layers,
  CheckCircle, Zap, Shield, HelpCircle, X, ChevronRight,
  ExternalLink, Bot
} from 'lucide-react';
import { ALL_EXAMS, ExamMeta, ExamCategory } from '@/lib/exam-registry';
import { processUserMessage } from '@/lib/ai-agent-engine';

interface GoogleAISearchProps {
  onOpenAIChat?: (initialPrompt?: string) => void;
  compact?: boolean;
}

const POPULAR_QUERIES = [
  'What is XML tags in Claude?',
  'What is Model Context Protocol (MCP)?',
  'Constitutional AI principles',
  'AI-102 RAG Architecture',
  'Prompt Caching in Anthropic',
  'OneLake Delta format in Microsoft Fabric',
  'Responsible AI Fairness principle',
];

export function GoogleAISearch({ onOpenAIChat, compact = false }: GoogleAISearchProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter exams by category
  const filteredExams = useMemo(() => {
    if (selectedCategory === 'All') return ALL_EXAMS;
    return ALL_EXAMS.filter((e) => e.category === selectedCategory);
  }, [selectedCategory]);

  // AI response generation for active query
  const aiResponse = useMemo(() => {
    if (!query || query.trim().length < 2) return null;
    return processUserMessage(query.trim());
  }, [query]);

  // Keyword-matched exams
  const matchedExams = useMemo(() => {
    if (!query || query.trim().length < 2) return [];
    const qLower = query.toLowerCase();
    return ALL_EXAMS.filter(
      (e) =>
        e.code.toLowerCase().includes(qLower) ||
        e.title.toLowerCase().includes(qLower) ||
        e.description.toLowerCase().includes(qLower) ||
        e.topics.some((t) => t.toLowerCase().includes(qLower))
    ).slice(0, 4);
  }, [query]);

  function handleQuickQuery(q: string) {
    setQuery(q);
    inputRef.current?.focus();
  }

  function handleClear() {
    setQuery('');
    inputRef.current?.focus();
  }

  return (
    <div className={`w-full ${compact ? 'max-w-4xl' : 'max-w-5xl'} mx-auto`}>
      {/* ── Main Google AI Search Box ── */}
      <div className="relative group">
        <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-blue-600/40 via-sky-500/30 to-blue-700/40 opacity-75 blur-md group-hover:opacity-100 transition duration-300 pointer-events-none" />

        <div className="relative flex items-center rounded-xl border border-blue-500/30 bg-nf-surface px-4 py-3 shadow-2xl shadow-blue-950/40">
          <div className="flex items-center gap-2 text-blue-400 mr-2 shrink-0">
            <Sparkles className="h-5 w-5 animate-pulse text-sky-400" />
          </div>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask any question, exam concept, or topic (e.g., 'Model Context Protocol', 'AI-102 RAG', 'Claude XML tags')..."
            className="w-full bg-transparent text-sm md:text-base text-slate-100 placeholder:text-slate-500 outline-none"
          />

          {query && (
            <button
              onClick={handleClear}
              className="p-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 mr-2 transition-colors"
              title="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          <button
            onClick={() => {
              if (onOpenAIChat && query) onOpenAIChat(query);
            }}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white px-3.5 py-1.5 text-xs md:text-sm font-semibold transition-all shadow-md shadow-blue-600/30 shrink-0"
          >
            <Bot className="h-3.5 w-3.5" />
            AI Search
          </button>
        </div>
      </div>

      {/* ── Category Filters & Quick Query Chips ── */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', 'Anthropic Claude & MCP', 'Azure AI & GenAI', 'Azure Core & Developer', 'GitHub & Security'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-full font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-blue-600/25 border border-blue-500/50 text-blue-300'
                  : 'bg-nf-surface/60 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              {cat === 'All' ? '🌐 All Tracks (38)' : cat}
            </button>
          ))}
        </div>

        {/* AI Copilot shortcut */}
        <Link
          href="/chat"
          className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 font-semibold transition-colors"
        >
          <Bot className="h-3.5 w-3.5" /> Open Full AI Copilot <ChevronRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Suggestion Chips when query is empty */}
      {!query && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <span className="font-semibold text-slate-500 uppercase tracking-wider text-[11px] flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-sky-400" /> Popular:
          </span>
          {POPULAR_QUERIES.map((pq) => (
            <button
              key={pq}
              onClick={() => handleQuickQuery(pq)}
              className="px-2.5 py-1 rounded-lg border border-slate-800/80 bg-[#0d1424] text-slate-300 hover:border-blue-500/40 hover:text-blue-300 hover:bg-blue-950/20 transition-all"
            >
              {pq}
            </button>
          ))}
        </div>
      )}

      {/* ── AI Overview Results Panel (Google AI Search Style) ── */}
      {aiResponse && query.trim().length >= 2 && (
        <div className="mt-5 rounded-2xl border border-blue-500/30 bg-nf-surface p-5 shadow-2xl shadow-blue-950/50 relative overflow-hidden animate-in fade-in duration-200">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600/20 text-blue-400">
                <Sparkles className="h-4 w-4 text-sky-400 animate-pulse" />
              </div>
              <span className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
                AI Overview <span className="text-xs font-normal text-slate-400">• Anthropic & Microsoft Learn</span>
              </span>
            </div>
            <button
              onClick={() => {
                if (onOpenAIChat) onOpenAIChat(query);
              }}
              className="text-xs font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1"
            >
              Continue with AI Tutor <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          {/* AI Response Text */}
          <div className="mt-4 text-sm text-slate-200 leading-relaxed whitespace-pre-wrap font-sans">
            {aiResponse.reply.text}
          </div>

          {/* Matched Question Card if available */}
          {aiResponse.reply.matchedQuestion && (
            <div className="mt-4 rounded-xl border border-blue-900/40 bg-nf-elevated p-4 text-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-blue-400 uppercase tracking-wider text-[11px]">
                  📌 Official Exam Source: {aiResponse.reply.matchedQuestion.certCode}
                </span>
                <span className="rounded bg-blue-500/10 px-2 py-0.5 text-blue-300 font-medium">
                  {aiResponse.reply.matchedQuestion.topic}
                </span>
              </div>
              <div className="font-semibold text-slate-100 text-sm mb-2">
                {aiResponse.reply.matchedQuestion.question}
              </div>
              <div className="text-emerald-400 font-semibold mb-2">
                ✔ {aiResponse.reply.matchedQuestion.correctOption}
              </div>
              <div className="text-slate-400 leading-relaxed">
                {aiResponse.reply.matchedQuestion.explanation}
              </div>
              <div className="mt-3 flex gap-2">
                <Link
                  href={aiResponse.reply.matchedQuestion.quizHref}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold transition-colors"
                >
                  <Zap className="h-3 w-3" /> Practice {aiResponse.reply.matchedQuestion.certCode}
                </Link>
                <Link
                  href={`/learn?tab=${aiResponse.reply.matchedQuestion.certCode.toLowerCase()}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800/50 text-slate-300 hover:text-white transition-colors"
                >
                  <BookOpen className="h-3 w-3" /> Study Notes
                </Link>
              </div>
            </div>
          )}

          {/* Action Chips */}
          {aiResponse.reply.suggestedActions && (
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">Next questions:</span>
              {aiResponse.reply.suggestedActions.map((act) => (
                <button
                  key={act.action}
                  onClick={() => handleQuickQuery(act.action)}
                  className="px-2.5 py-1 rounded-md border border-slate-800 bg-nf-surface text-xs text-slate-300 hover:border-blue-500/50 hover:text-blue-300 transition-colors"
                >
                  {act.label}
                </button>
              ))}
            </div>
          )}

          {/* Matched Exams if any */}
          {matchedExams.length > 0 && (
            <div className="mt-4 pt-3 border-t border-slate-800/80">
              <div className="text-xs font-semibold text-slate-400 mb-2">Related Certification Exams:</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {matchedExams.map((exam) => (
                  <Link
                    key={exam.id}
                    href={exam.quizHref}
                    className="flex items-center justify-between p-2.5 rounded-lg border border-slate-800 bg-nf-surface hover:border-blue-500/40 hover:bg-blue-950/20 transition-all group"
                  >
                    <div>
                      <div className="font-bold text-slate-200 text-xs group-hover:text-blue-400 transition-colors">
                        {exam.code} · {exam.title}
                      </div>
                      <div className="text-[11px] text-slate-500">{exam.category}</div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
