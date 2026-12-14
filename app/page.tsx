'use client';

import React, { useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import {
  ArrowRight, BookOpen, Award, CheckCircle, Zap,
  ChevronRight, ChevronLeft, Sparkles, Bot, Search, LayoutGrid, SlidersHorizontal
} from 'lucide-react';
import { ALL_EXAMS, ExamMeta } from '@/lib/exam-registry';
import { GoogleAISearch } from '@/components/search/GoogleAISearch';
import { SkillsWall } from '@/components/skills/SkillsWall';
import { DashboardShell } from '@/components/shared/DashboardShell';
import {
  AnthropicLogo,
  AzureLogo,
  GoogleCloudLogo,
  GitHubLogo,
  DatabricksLogo,
  SAPLogo,
  SalesforceLogo,
  ServiceNowLogo,
  ExamVendorIcon
} from '@/components/ui/VendorLogos';
import { HeroTechBanner } from '@/components/ui/HeroPosters';

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'scroll' | 'grid'>('scroll');
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const filteredExams = useMemo(() => {
    return ALL_EXAMS.filter((exam) => {
      const matchCat =
        selectedCategory === 'All' ||
        exam.category === selectedCategory ||
        (selectedCategory === 'Anthropic' && exam.category.includes('Anthropic')) ||
        (selectedCategory === 'Azure AI' && exam.category.includes('Azure AI')) ||
        (selectedCategory === 'Databricks' && exam.category.includes('Databricks')) ||
        (selectedCategory === 'SAP' && exam.category.includes('SAP')) ||
        (selectedCategory === 'Salesforce' && exam.category.includes('Salesforce')) ||
        (selectedCategory === 'ServiceNow' && exam.category.includes('ServiceNow')) ||
        (selectedCategory === 'Core' && (exam.category.includes('Core') || exam.category.includes('GitHub')));

      const matchLevel =
        selectedLevel === 'All' ||
        (selectedLevel === 'Foundational' && (exam.level.toLowerCase().includes('fund') || exam.level.toLowerCase().includes('open') || exam.level.toLowerCase().includes('cert'))) ||
        (selectedLevel === 'Professional' && (exam.level.toLowerCase().includes('associate') || exam.level.toLowerCase().includes('special') || exam.level.toLowerCase().includes('adv') || exam.level.toLowerCase().includes('eng')));

      return matchCat && matchLevel;
    });
  }, [selectedCategory, selectedLevel]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -380 : 380;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#050811] text-slate-100">
      {/* ══════════════════════ HERO SECTION ══════════════════════ */}
      <section className="relative overflow-hidden px-4 pt-10 pb-12 border-b border-slate-800/80 bg-gradient-to-b from-[#090e1c] via-[#060913] to-[#050811]">
        <div className="relative mx-auto max-w-4xl text-center">
          {/* Tagline */}
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-sky-400">
            <Sparkles className="h-3 w-3" />
            <span>Multi-Cloud & AI Practice Platform</span>
          </div>

          {/* Headline */}
          <h1 className="display-heading mb-3 text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Certifications with <span className="gradient-text">Instant AI Reasoning.</span>
          </h1>

          {/* Subtitle */}
          <p className="mx-auto mb-6 max-w-xl text-xs sm:text-sm text-slate-300 leading-relaxed">
            Practice 48+ certification tracks across Anthropic, Azure AI, Databricks, SAP, Salesforce, and ServiceNow with instant explanations.
          </p>

          {/* ── Central Google AI Search Box ── */}
          <div className="mb-8">
            <GoogleAISearch />
          </div>

          {/* Hero Visual Banner */}
          <HeroTechBanner />
        </div>
      </section>

      {/* ══════════════════════ CERTIFICATIONS BROWSER ══════════════════════ */}
      <section className="px-4 sm:px-6 py-10 max-w-6xl mx-auto">
        {/* Filter Controls Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Certification Tracks</h2>
            <p className="text-xs text-slate-400">
              Showing {filteredExams.length} available exams
            </p>
          </div>

          {/* View Toggle & Scroll Buttons */}
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-lg border border-slate-800 bg-[#090e1c] p-0.5 text-xs">
              <button
                onClick={() => setViewMode('scroll')}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors ${
                  viewMode === 'scroll' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
                title="Scroll Carousel"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Carousel</span>
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors ${
                  viewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Grid</span>
              </button>
            </div>

            {viewMode === 'scroll' && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => scroll('left')}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-800 bg-[#090e1c] text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                  aria-label="Scroll Left"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => scroll('right')}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-800 bg-[#090e1c] text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                  aria-label="Scroll Right"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-6 no-scrollbar">
          {[
            { id: 'All', label: 'All Exams' },
            { id: 'Anthropic', label: 'Anthropic (6)' },
            { id: 'Azure AI', label: 'Azure AI (25)' },
            { id: 'Databricks', label: 'Databricks (2)' },
            { id: 'SAP', label: 'SAP (2)' },
            { id: 'Salesforce', label: 'Salesforce (3)' },
            { id: 'ServiceNow', label: 'ServiceNow (3)' },
            { id: 'Core', label: 'Azure Core (7)' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                selectedCategory === cat.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'border border-slate-800 bg-[#090e1c] text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Minimalist Cards: Carousel Track or Grid */}
        {viewMode === 'scroll' ? (
          <div
            ref={scrollContainerRef}
            className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth no-scrollbar"
          >
            {filteredExams.map((exam) => (
              <MinimalExamCard key={exam.id} exam={exam} isCarousel />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredExams.map((exam) => (
              <MinimalExamCard key={exam.id} exam={exam} />
            ))}
          </div>
        )}
      </section>

      {/* ══════════════════════ SKILLS WALL SECTION ══════════════════════ */}
      <section className="px-4 sm:px-6 py-10 border-t border-slate-800/80 bg-[#060913]">
        <div className="mx-auto max-w-6xl">
          <SkillsWall />
        </div>
      </section>

      {/* ══════════════════════ USER DASHBOARD SHORTCUT ══════════════════════ */}
      <section className="px-4 sm:px-6 py-10 border-t border-slate-800/80 bg-[#080d1a]">
        <div className="mx-auto max-w-6xl">
          <DashboardShell />
        </div>
      </section>
    </div>
  );
}

/**
 * Minimalist, High-Contrast Exam Card Component
 */
function MinimalExamCard({ exam, isCarousel = false }: { exam: ExamMeta; isCarousel?: boolean }) {
  return (
    <div
      className={`group relative flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#090e1c] p-4 hover:border-blue-500/50 hover:bg-[#0c1326] transition-all ${
        isCarousel ? 'min-w-[280px] sm:min-w-[320px] max-w-[320px] snap-start shrink-0' : ''
      }`}
    >
      <div>
        {/* Card Header: Vendor Icon & Code */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-800 px-2 py-1 text-[11px] font-semibold text-sky-300">
            <ExamVendorIcon category={exam.category} title={exam.title} className="h-3.5 w-3.5" />
            <span className="truncate">{exam.code}</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">
            {exam.questions.length} Qs • {exam.durationMinutes}m
          </span>
        </div>

        {/* Exam Title */}
        <h3 className="text-sm font-bold text-white group-hover:text-sky-300 transition-colors line-clamp-2 mb-3">
          {exam.title}
        </h3>

        {/* Topic Chips (2 concise tags) */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {exam.topics.slice(0, 2).map((topic) => (
            <span
              key={topic}
              className="rounded-md border border-slate-800/80 bg-[#050811] px-2 py-0.5 text-[10px] font-medium text-slate-400 truncate max-w-[140px]"
            >
              {topic}
            </span>
          ))}
        </div>
      </div>

      {/* Action Row */}
      <div className="flex items-center gap-2 pt-3 border-t border-slate-800/80">
        <Link
          href={exam.quizHref}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white py-1.5 text-xs font-semibold transition-all shadow-md shadow-blue-600/20"
        >
          <Zap className="h-3 w-3" />
          <span>Practice</span>
        </Link>
        <Link
          href={exam.learnHref}
          className="flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors"
          title="Cheatsheet notes"
        >
          <BookOpen className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
