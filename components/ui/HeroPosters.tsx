'use client';

import React from 'react';
import Image from 'next/image';
import { Sparkles, Zap, Shield, Cpu, Terminal, Layers } from 'lucide-react';
import { AnthropicLogo, AzureLogo, GoogleCloudLogo, GitHubLogo, ClaudeLogo } from './VendorLogos';
import { CDN_ASSETS } from '@/lib/cdn-assets';

/**
 * High-Tech Hero Dashboard & Neural Cloud Poster
 */
export function HeroTechBanner({ className = 'w-full max-w-5xl' }: { className?: string }) {
  return (
    <div className={`relative mx-auto overflow-hidden rounded-2xl border border-blue-500/30 bg-gradient-to-b from-[#0c1327]/90 via-[#080d1c]/95 to-[#050811] p-6 sm:p-8 shadow-2xl shadow-blue-950/60 ${className}`}>
      {/* CDN Photo Backdrop with Blended Gradient Overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-10 mix-blend-screen pointer-events-none"
        style={{
          backgroundImage: `url(${CDN_ASSETS.posters.heroNeuralNetwork})`,
        }}
      />

      {/* Background ambient auroras */}
      <div className="absolute -top-20 left-1/4 h-56 w-56 rounded-full bg-blue-600/20 blur-3xl pointer-events-none animate-pulse-glow" />
      <div className="absolute top-1/2 -right-20 h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-indigo-600/20 blur-3xl pointer-events-none" />

      {/* Decorative Grid Pattern */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(rgba(56, 189, 248, 0.8) 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />

      <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
        {/* Left Column: Visual Telemetry Card */}
        <div className="flex-1 space-y-4 text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold text-sky-300">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            <span>AI-Driven Active Recall Engine Active</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Master 38 Certifications with Real-Time AI Overviews
          </h3>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-lg">
            Train against authentic scenario-based questions from Anthropic, Microsoft Azure AI, and Google Cloud with instant step-by-step reasoning and memory cheatsheets.
          </p>

          {/* Feature Micro-Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2">
            <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#090e1c]/90 px-2.5 py-1.5 text-xs text-slate-300">
              <AnthropicLogo className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span className="truncate">Anthropic MCP</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#090e1c]/90 px-2.5 py-1.5 text-xs text-slate-300">
              <AzureLogo className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Azure AI-102</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#090e1c]/90 px-2.5 py-1.5 text-xs text-slate-300">
              <GoogleCloudLogo className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Google Vertex</span>
            </div>
          </div>
        </div>

        {/* Right Column: High-Tech Interactive Poster Illustration */}
        <div className="w-full max-w-xs sm:max-w-sm shrink-0">
          <div className="relative rounded-xl border border-blue-500/40 bg-[#070c18] p-4 shadow-xl shadow-blue-950/80">
            {/* Window Top Bar */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-3">
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                <div className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
                <div className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
              </div>
              <span className="text-[10px] font-mono text-slate-400">cloudcert-telemetry-v1.2</span>
              <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> ONLINE
              </div>
            </div>

            {/* Neural Matrix Graphic */}
            <div className="space-y-2.5">
              <div className="rounded-lg bg-blue-950/30 border border-blue-500/20 p-2.5">
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-semibold text-sky-300 flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-cyan-400" />
                    AI Overview Synthesizer
                  </span>
                  <span className="font-mono text-emerald-400 text-[10px]">99.4% Acc</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 w-[94%]" />
                </div>
              </div>

              {/* Active Nodes */}
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div className="rounded-lg border border-slate-800/80 bg-slate-900/60 p-2">
                  <span className="text-slate-400 block mb-0.5">Anthropic LLM</span>
                  <span className="font-bold text-amber-300">Claude 3.7 Sonnet</span>
                </div>
                <div className="rounded-lg border border-slate-800/80 bg-slate-900/60 p-2">
                  <span className="text-slate-400 block mb-0.5">Azure Vector RAG</span>
                  <span className="font-bold text-sky-300">AI Search + CoT</span>
                </div>
              </div>

              {/* Simulation Status */}
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-950/20 p-2 text-[11px] flex items-center justify-between text-emerald-300">
                <span className="flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-emerald-400" />
                  38 Question Banks Verified
                </span>
                <span className="text-[10px] font-mono text-emerald-400">READY</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Anthropic Claude & MCP Track Poster
 */
export function AnthropicTrackPoster({ className = '' }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-br from-[#1c1208] via-[#120c05] to-[#090e1c] p-6 shadow-xl ${className}`}>
      <div className="absolute -top-12 -right-12 h-36 w-36 rounded-full bg-amber-500/15 blur-2xl pointer-events-none" />
      <div className="flex items-center gap-3 mb-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
          <ClaudeLogo className="h-6 w-6" />
        </div>
        <div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">Anthropic Track</span>
          <h4 className="text-base font-bold text-white">Claude & Model Context Protocol</h4>
        </div>
      </div>
      <p className="text-xs text-slate-300 leading-relaxed mb-4">
        Master prompt caching, XML structure, tool use, stdio/SSE transports, and autonomous agent loops.
      </p>
      <div className="flex flex-wrap gap-1.5 text-[10px]">
        {['Prompt Eng', 'Claude API', 'MCP Specialist', 'Claude Code CLI', 'AI Safety'].map((tag) => (
          <span key={tag} className="rounded-md border border-amber-500/20 bg-amber-950/30 px-2 py-0.5 text-amber-300 font-medium">
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Azure AI & OpenAI Track Poster
 */
export function AzureAITrackPoster({ className = '' }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border border-blue-500/30 bg-gradient-to-br from-[#081329] via-[#060c1d] to-[#090e1c] p-6 shadow-xl ${className}`}>
      <div className="absolute -top-12 -right-12 h-36 w-36 rounded-full bg-blue-500/15 blur-2xl pointer-events-none" />
      <div className="flex items-center gap-3 mb-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400">
          <AzureLogo className="h-6 w-6" />
        </div>
        <div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-sky-400 font-bold">Microsoft Track</span>
          <h4 className="text-base font-bold text-white">Azure AI & OpenAI Solutions</h4>
        </div>
      </div>
      <p className="text-xs text-slate-300 leading-relaxed mb-4">
        Prepare for AI-102, AI-900, DP-100, DP-600 Fabric, and 20+ specialized Azure AI micro-credentials.
      </p>
      <div className="flex flex-wrap gap-1.5 text-[10px]">
        {['AI-102 Engineer', 'AI-900 Fundamentals', 'DP-100 Data Science', 'DP-600 Fabric', 'Azure OpenAI'].map((tag) => (
          <span key={tag} className="rounded-md border border-blue-500/20 bg-blue-950/30 px-2 py-0.5 text-sky-300 font-medium">
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Exam Victory & Celebration Poster Illustration
 */
export function ExamCelebrationPoster({
  score,
  totalQuestions,
  passed,
  certTitle,
}: {
  score: number;
  totalQuestions: number;
  passed: boolean;
  certTitle: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-blue-500/40 bg-gradient-to-b from-[#0e172e] via-[#090e1c] to-[#050811] p-6 text-center shadow-2xl">
      <div className="absolute inset-0 bg-blue-500/5 blur-2xl pointer-events-none" />

      {/* Trophy Badge */}
      <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-500/10 border border-blue-500/30 shadow-lg shadow-blue-500/20 animate-bounce" style={{ animationDuration: '2s' }}>
        <span className="text-4xl">{passed ? '🏆' : '📚'}</span>
      </div>

      <div className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider mb-2 bg-blue-500/10 text-sky-400 border border-blue-500/30">
        <Sparkles className="h-3.5 w-3.5" />
        {passed ? 'Certification Assessment Passed' : 'Assessment Completed — Keep Studying'}
      </div>

      <h3 className="text-2xl font-black text-white mb-1">{certTitle}</h3>
      <p className="text-xs text-slate-400 max-w-md mx-auto mb-6">
        {passed
          ? 'Congratulations! You demonstrated strong mastery over the official domain competencies.'
          : 'Great effort! Review the detailed answer explanations and study notes below to strengthen weak areas.'}
      </p>

      {/* Score Cards */}
      <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto">
        <div className="rounded-xl border border-slate-800 bg-[#060913] p-3">
          <span className="text-[11px] text-slate-400 block">Overall Score</span>
          <span className={`text-2xl font-black ${passed ? 'text-emerald-400' : 'text-amber-400'}`}>
            {score}%
          </span>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#060913] p-3">
          <span className="text-[11px] text-slate-400 block">Passing Benchmark</span>
          <span className="text-2xl font-black text-sky-400">70%</span>
        </div>
      </div>
    </div>
  );
}
