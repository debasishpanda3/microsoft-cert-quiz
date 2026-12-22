'use client';

/**
 * components/ai-chatbot/AIChatbotWidget.tsx
 *
 * Floating AI tutor widget mounted in the root layout. A fixed trigger button opens a drawer
 * with header, message list (with suggested-action chips) and an input box.
 */
import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Bot, MessageSquare, X, Send, Sparkles, Zap,
  BookOpen, RotateCcw, ChevronDown, CheckCircle,
  Maximize2, HelpCircle, Layers, ArrowUpRight
} from 'lucide-react';
import type { ChatMessage, ChatSessionState } from '@/lib/ai-agent-engine';

export function AIChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      text: '👋 **Hello! I am your AI Certification Tutor.**\n\nI have complete mastery over all **Anthropic** (Claude, MCP, Prompt Eng) and **Microsoft Learn / Azure AI** certifications.\n\nAsk me any exam question, search for concepts, or ask me to quiz you on any topic!',
      timestamp: Date.now(),
      suggestedActions: [
        { label: '⚡ Quiz me on Claude API', action: 'quiz me on Claude API' },
        { label: '🧠 Quiz me on AI-102', action: 'quiz me on AI-102' },
        { label: '💡 What is Model Context Protocol?', action: 'What is Model Context Protocol in Anthropic?' },
        { label: '🛡️ What is Constitutional AI?', action: 'Explain Constitutional AI in Anthropic' },
      ],
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [sessionState, setSessionState] = useState<ChatSessionState>({});
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      inputRef.current?.focus();
    }
  }, [messages, isOpen]);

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

    // The engine pulls in every question bank, so load it on first use instead of in every page's bundle.
    const delay = new Promise((resolve) => setTimeout(resolve, 350));
    Promise.all([import('@/lib/ai-agent-engine'), delay]).then(([{ processUserMessage }]) => {
      const { reply, updatedState } = processUserMessage(text, sessionState);
      setSessionState(updatedState);
      setMessages((prev) => [...prev, reply]);
      setIsTyping(false);
    });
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
        text: 'Session cleared. Ready for your next question or quiz topic!',
        timestamp: Date.now(),
        suggestedActions: [
          { label: '⚡ Quiz on Claude Prompt Eng', action: 'quiz me on Claude Prompt Eng' },
          { label: '🎯 Quiz on AI-900', action: 'quiz me on AI-900' },
          { label: '🔍 Explain Semantic Ranker', action: 'What is Semantic Ranker in Azure AI Search?' },
        ],
      },
    ]);
    setSessionState({});
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {/* ── Floating AI Trigger Button ── */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center gap-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white px-4 py-3 shadow-2xl shadow-blue-600/50 hover:shadow-blue-500/60 transition-all duration-200 hover:scale-105"
          aria-label="Open AI Assistant"
        >
          <div className="relative">
            <Bot className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-sky-300" />
            </span>
          </div>
          <span className="text-xs font-bold tracking-wide pr-1">AI Tutor</span>
        </button>
      )}

      {/* ── AI Chatbot Drawer Modal ── */}
      {isOpen && (
        <div className="flex flex-col w-[92vw] sm:w-[420px] h-[580px] max-h-[85vh] rounded-2xl border border-blue-500/40 bg-nf-bg shadow-2xl shadow-black/80 overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-200">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-nf-surface">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30">
                <Bot className="h-4 w-4 text-sky-400" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 font-bold text-slate-100 text-xs">
                  CertQuiz AI Agent
                  <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </div>
                <div className="text-[10px] text-slate-400">Anthropic & Microsoft Learn Expert</div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleReset}
                title="Reset conversation"
                className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 rounded-lg transition-colors text-xs flex items-center gap-1"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <Link
                href="/chat"
                title="Open full page"
                className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 rounded-lg transition-colors"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </Link>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 rounded-lg transition-colors"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[90%] rounded-xl px-3.5 py-2.5 leading-relaxed whitespace-pre-wrap ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none shadow-md shadow-blue-600/20'
                      : 'bg-nf-surface text-slate-200 border border-slate-800/80 rounded-bl-none shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>

                {/* Suggested actions / chips */}
                {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.suggestedActions.map((act) => (
                      <button
                        key={act.action}
                        onClick={() => handleSend(act.action)}
                        className="rounded-full border border-blue-500/30 bg-blue-950/30 px-2.5 py-1 text-[11px] font-medium text-blue-300 hover:bg-blue-600 hover:text-white hover:border-blue-500 transition-all duration-150"
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-1.5 text-slate-400 text-xs px-2 py-1">
                <Sparkles className="h-3.5 w-3.5 animate-spin text-sky-400" />
                <span>AI Tutor thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input box */}
          <div className="p-3 border-t border-slate-800 bg-nf-surface">
            <div className="flex items-center gap-2 rounded-xl border border-slate-700/80 bg-nf-black px-3 py-1.5 focus-within:border-blue-500 transition-colors">
              <input
                ref={inputRef}
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask any question, answer A/B/C/D, or say 'Quiz me'..."
                className="w-full bg-transparent text-xs text-slate-100 placeholder:text-slate-500 outline-none"
              />
              <button
                onClick={() => handleSend()}
                disabled={!inputText.trim()}
                className="p-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:hover:bg-blue-600 text-white transition-all shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
