'use client';

/**
 * app/chat/page.tsx
 *
 * AI Tutor page (/chat). Full-page chat UI: page header, quick-starter prompt bar,
 * scrolling message stream (with suggested-action chips) and a bottom input row.
 */
import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Bot, Send, Sparkles, Zap, BookOpen, RotateCcw,
  Layers, Shield, ArrowRight, CheckCircle, HelpCircle,
  Clock, ExternalLink, ChevronRight
} from 'lucide-react';
import { processUserMessage, ChatMessage, ChatSessionState } from '@/lib/ai-agent-engine';
import { ALL_EXAMS } from '@/lib/exam-registry';

const QUICK_STARTERS = [
  { label: '⚡ Practice Claude Prompt Eng', query: 'quiz me on Claude Prompt Eng' },
  { label: '🧠 Practice Azure AI-102', query: 'quiz me on AI-102' },
  { label: '🔍 Explain Model Context Protocol', query: 'What is Model Context Protocol in Anthropic?' },
  { label: '🛡️ Explain Constitutional AI', query: 'Explain Constitutional AI in Anthropic' },
  { label: '📊 OneLake & Delta in Fabric (DP-600)', query: 'What is OneLake and Delta format in Microsoft Fabric?' },
  { label: '🚀 Azure OpenAI GPT-4o Deployment', query: 'How to deploy Azure OpenAI GPT-4o?' },
];

export default function AIChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-page-msg',
      sender: 'assistant',
      text: `👋 **Welcome to the AI Certification Copilot!**\n\nI have complete knowledge of **all 38 Anthropic and Microsoft Learn / Azure AI certifications**.\n\nYou can:\n1. 📝 Ask me to **quiz you** on any exam (e.g. *"Quiz me on Claude API"* or *"Quiz me on AI-102"*)\n2. 💡 **Ask any technical question or concept** across Anthropic or Azure\n3. 📖 Request **cheatsheet summaries**\n4. 🔍 Look up official explanations for tricky questions`,
      timestamp: Date.now(),
      suggestedActions: [
        { label: '🎯 Start Claude Prompt Eng Quiz', action: 'quiz me on Claude Prompt Eng' },
        { label: '⚡ Start Azure AI-102 Quiz', action: 'quiz me on AI-102' },
        { label: '💡 What is Model Context Protocol?', action: 'What is Model Context Protocol in Anthropic?' },
        { label: '🛡️ Constitutional AI Safety', action: 'Explain Constitutional AI in Anthropic' },
      ],
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [sessionState, setSessionState] = useState<ChatSessionState>({});
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function handleSend(textToSend?: string) {
    const text = (textToSend ?? inputText).trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      const { reply, updatedState } = processUserMessage(text, sessionState);
      setSessionState(updatedState);
      setMessages((prev) => [...prev, reply]);
      setIsTyping(false);
    }, 350);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  }

  function handleReset() {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'assistant',
        text: 'Session reset! What would you like to practice or learn next?',
        timestamp: Date.now(),
        suggestedActions: [
          { label: '🎯 Quiz me on Claude API', action: 'quiz me on Claude API' },
          { label: '⚡ Quiz me on AI-900', action: 'quiz me on AI-900' },
          { label: '🔍 Explain Semantic Ranker', action: 'What is Semantic Ranker in Azure AI Search?' },
        ],
      },
    ]);
    setSessionState({});
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] py-6 px-4">
      <div className="mx-auto max-w-4xl">
        {/* ── Page Header ── */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
              <Bot className="h-6 w-6 text-sky-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                AI Certification Tutor
                <span className="rounded-full bg-blue-500/15 border border-blue-500/30 px-2 py-0.5 text-[11px] font-semibold text-blue-400">
                  38 Exams Covered
                </span>
              </h1>
              <p className="text-xs text-slate-400">
                Trained on official Anthropic, Microsoft Learn, Azure AI, GitHub, and Power Platform question banks.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-nf-surface px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-700 hover:text-white transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Clear Chat
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 px-3 py-1.5 text-xs font-bold text-white transition-colors"
            >
              <Layers className="h-3.5 w-3.5" /> All Exams
            </Link>
          </div>
        </div>

        {/* ── Quick Starters Bar ── */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {QUICK_STARTERS.map((s) => (
            <button
              key={s.label}
              onClick={() => handleSend(s.query)}
              className="rounded-lg border border-slate-800/80 bg-nf-surface px-2.5 py-1 text-xs text-slate-300 hover:border-blue-500/40 hover:text-blue-300 hover:bg-blue-950/20 transition-all"
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* ── Chat Container ── */}
        <div className="flex flex-col h-[650px] rounded-2xl border border-blue-500/30 bg-nf-bg shadow-2xl shadow-blue-950/30 overflow-hidden">
          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 leading-relaxed whitespace-pre-wrap text-sm ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none shadow-md shadow-blue-600/30'
                      : 'bg-nf-surface text-slate-200 border border-slate-800/80 rounded-bl-none shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>

                {/* Suggested Action Chips */}
                {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {msg.suggestedActions.map((act) => (
                      <button
                        key={act.action}
                        onClick={() => handleSend(act.action)}
                        className="rounded-full border border-blue-500/30 bg-blue-950/40 px-3 py-1 text-xs font-semibold text-blue-300 hover:bg-blue-600 hover:text-white hover:border-blue-500 transition-all"
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-slate-400 text-xs px-3 py-2">
                <Sparkles className="h-4 w-4 animate-spin text-sky-400" />
                <span>AI Tutor analyzing question bank...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Row */}
          <div className="p-3.5 border-t border-slate-800 bg-nf-surface">
            <div className="flex items-center gap-2 rounded-xl border border-slate-700/80 bg-nf-black px-4 py-2.5 focus-within:border-blue-500 transition-colors">
              <input
                ref={inputRef}
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask any certification question, enter A/B/C/D to answer, or type 'Quiz me on [Exam]'..."
                className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-500 outline-none"
              />
              <button
                onClick={() => handleSend()}
                disabled={!inputText.trim()}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:hover:bg-blue-600 text-white text-xs font-bold transition-all shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
