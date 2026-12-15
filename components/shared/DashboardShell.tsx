'use client';

/**
 * components/shared/DashboardShell.tsx
 *
 * Homepage progress dashboard. Sections: profile and gamification header (avatar, level
 * progress, inline edit form), key metrics grid, certification readiness grid with filter pills,
 * and a weak-topics remediation panel.
 */
import React, { useState, useEffect, useMemo, useCallback, memo } from 'react';
import Link from 'next/link';
import {
  User, Award, Flame, Clock, Target, Sparkles,
  Zap, CheckCircle, BookOpen, AlertCircle, Bookmark,
  TrendingUp, BarChart2, Shield, Edit3, ArrowRight,
  RotateCcw, Bot, Layers, ChevronRight, Star
} from 'lucide-react';
import { db, UserProfile } from '@/lib/db/database';
import {
  computeCertReadinessList,
  computeWeakTopicsList,
  calculateUserLevel,
  CertReadiness,
  WeakTopic
} from '@/lib/user-tracker';
import { getQuizResults } from '@/lib/storage';
import { QuizResult } from '@/types';
import { formatTime } from '@/lib/utils';
import { ALL_EXAMS } from '@/lib/exam-registry';

export interface DashboardShellProps {
  onStartQuiz?: (certId: string) => void;
  onOpenAITutor?: (prompt?: string) => void;
  compact?: boolean;
}

export const DashboardShell = memo(function DashboardShell({
  onStartQuiz,
  onOpenAITutor,
  compact = false,
}: DashboardShellProps) {
  const [profile, setProfile] = useState<UserProfile>(db.getUserProfile());
  const [readinessList, setReadinessList] = useState<CertReadiness[]>([]);
  const [weakTopics, setWeakTopics] = useState<WeakTopic[]>([]);
  const [results, setResults] = useState<QuizResult[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('');

  useEffect(() => {
    const prof = db.getUserProfile();
    setProfile(prof);
    setEditName(prof.name);
    setEditRole(prof.role);
    setReadinessList(computeCertReadinessList());
    setWeakTopics(computeWeakTopicsList());
    const r = getQuizResults();
    r.sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
    setResults(r);
  }, []);

  const levelInfo = useMemo(() => {
    return calculateUserLevel(profile.totalXp || 0);
  }, [profile.totalXp]);

  const handleSaveProfile = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const updated = db.updateProfile({
      name: editName,
      role: editRole,
    });
    setProfile(updated);
    setIsEditing(false);
  }, [editName, editRole]);

  const filteredReadiness = useMemo(() => {
    if (categoryFilter === 'All') return readinessList;
    return readinessList.filter((c) => c.category.includes(categoryFilter) || c.certTitle.includes(categoryFilter));
  }, [readinessList, categoryFilter]);

  const readyCount = useMemo(() => readinessList.filter((c) => c.status === 'Ready').length, [readinessList]);
  const inProgressCount = useMemo(() => readinessList.filter((c) => c.status === 'In Progress').length, [readinessList]);

  const totalPassed = useMemo(() => results.filter((r) => r.score >= 70).length, [results]);
  const avgScore = useMemo(() => {
    if (results.length === 0) return 0;
    return Math.round(results.reduce((acc, r) => acc + r.score, 0) / results.length);
  }, [results]);

  return (
    <div className="w-full space-y-6">
      {/* ── Profile & Gamification Header ── */}
      <div className="rounded-2xl border border-blue-500/30 bg-nf-surface p-5 shadow-2xl shadow-blue-950/40 relative overflow-hidden">
        <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-blue-600 via-sky-400 to-indigo-600" />

        <div className="flex flex-wrap items-center justify-between gap-5">
          {/* User Avatar & Identity */}
          <div className="flex items-center gap-4">
            <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/20 border-2 border-blue-500/40 text-2xl shadow-lg shadow-blue-600/20">
              {profile.avatar || '👨‍💻'}
              <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-black text-white border-2 border-nf-surface">
                L{levelInfo.level}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base md:text-lg font-bold text-white tracking-tight">{profile.name}</h2>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="p-1 text-slate-400 hover:text-blue-400 transition-colors"
                  title="Edit profile"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="text-xs text-slate-400">{profile.role}</div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                <span className="flex items-center gap-1 text-amber-400 font-semibold">
                  <Flame className="h-3.5 w-3.5 fill-amber-400" />
                  {profile.streakDays} Day Streak
                </span>
                <span>•</span>
                <span className="text-blue-300 font-semibold">{profile.totalXp} XP</span>
              </div>
            </div>
          </div>

          {/* Level Progress */}
          <div className="flex flex-col sm:items-end w-full sm:w-auto">
            <div className="mb-1 text-xs font-semibold text-slate-300 flex items-center justify-between sm:justify-end gap-2 w-full">
              <span>Level {levelInfo.level} Architect</span>
              <span className="text-blue-400 font-bold">{levelInfo.progress}%</span>
            </div>
            <div className="h-2 w-full sm:w-52 rounded-full bg-slate-900 border border-slate-800 overflow-hidden mb-2">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-400 transition-all duration-500"
                style={{ width: `${levelInfo.progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Inline Edit Form */}
        {isEditing && (
          <form onSubmit={handleSaveProfile} className="mt-4 border-t border-slate-800 pt-3 flex flex-wrap gap-2 items-center">
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Your Name"
              className="rounded-lg border border-slate-700 bg-nf-black px-3 py-1.5 text-xs text-white outline-none focus:border-blue-500"
            />
            <input
              type="text"
              value={editRole}
              onChange={(e) => setEditRole(e.target.value)}
              placeholder="Job Title"
              className="rounded-lg border border-slate-700 bg-nf-black px-3 py-1.5 text-xs text-white outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              className="rounded-lg bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 text-xs font-bold"
            >
              Save
            </button>
          </form>
        )}
      </div>

      {/* ── Key Metrics Grid ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-800 bg-nf-surface p-4 text-center">
          <div className="flex justify-center mb-1 text-blue-400"><Target className="h-4 w-4" /></div>
          <div className="text-lg md:text-xl font-bold text-white">{readyCount} / 38</div>
          <div className="text-[11px] text-slate-400">Exam Ready</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-nf-surface p-4 text-center">
          <div className="flex justify-center mb-1 text-sky-400"><TrendingUp className="h-4 w-4" /></div>
          <div className="text-lg md:text-xl font-bold text-white">{results.length} Attempts</div>
          <div className="text-[11px] text-slate-400">Passed: {totalPassed} ({avgScore}% avg)</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-nf-surface p-4 text-center">
          <div className="flex justify-center mb-1 text-amber-400"><Award className="h-4 w-4" /></div>
          <div className="text-lg md:text-xl font-bold text-white">{profile.badges.length}</div>
          <div className="text-[11px] text-slate-400">Badges Earned</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-nf-surface p-4 text-center">
          <div className="flex justify-center mb-1 text-emerald-400"><Clock className="h-4 w-4" /></div>
          <div className="text-lg md:text-xl font-bold text-white">{formatTime(profile.studyTimeSeconds || 0)}</div>
          <div className="text-[11px] text-slate-400">Study Time</div>
        </div>
      </div>

      {/* ── Certification Readiness Grid ── */}
      <div className="rounded-2xl border border-slate-800 bg-nf-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-bold text-white">Certification Readiness Tracker</h3>
            <p className="text-[11px] text-slate-400">Based on your highest and latest scores across 38 exams</p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-1">
            {['All', 'Anthropic', 'Azure AI', 'Google', 'Core'].map((f) => (
              <button
                key={f}
                onClick={() => setCategoryFilter(f)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  categoryFilter === f
                    ? 'bg-blue-600 text-white'
                    : 'bg-nf-bg border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 max-h-[360px] overflow-y-auto pr-1">
          {filteredReadiness.slice(0, 12).map((cert) => (
            <div
              key={cert.certId}
              className="rounded-xl border border-slate-800/90 bg-nf-bg p-3 hover:border-blue-500/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-white text-xs">{cert.certCode}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                    cert.status === 'Ready'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      : cert.status === 'In Progress'
                      ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}>
                    {cert.status}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 truncate mb-2">{cert.certTitle}</div>

                <div className="mb-2">
                  <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                    <span>Readiness</span>
                    <span className="font-bold text-slate-200">{cert.readinessPercentage}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-900 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-400"
                      style={{ width: `${cert.readinessPercentage}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[10px] text-slate-400">
                <span>{cert.attemptsCount} test{cert.attemptsCount !== 1 ? 's' : ''} (Best: {cert.bestScore}%)</span>
                <Link
                  href={`/exam/${cert.certId}`}
                  className="text-xs font-bold text-sky-400 hover:text-sky-300 flex items-center gap-0.5"
                >
                  Quiz <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Weak Topics Targeted Remediation ── */}
      {weakTopics.length > 0 && (
        <div className="rounded-2xl border border-amber-500/20 bg-nf-bg p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="h-4 w-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">Targeted Weak Topic Remediation</h3>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {weakTopics.slice(0, 4).map((wt) => (
              <div
                key={`${wt.certCode}-${wt.topic}`}
                className="rounded-xl border border-slate-800 bg-nf-bg p-3 flex items-center justify-between gap-3"
              >
                <div>
                  <span className="text-[10px] font-bold text-blue-400">{wt.certCode}</span>
                  <div className="text-xs font-semibold text-white">{wt.topic}</div>
                  <div className="text-[10px] text-red-400">{wt.missedCount} Missed ({wt.accuracy}% accuracy)</div>
                </div>
                <Link
                  href={`/chat?q=Explain ${encodeURIComponent(wt.topic)} in ${wt.certCode}`}
                  className="shrink-0 rounded-lg bg-blue-600/20 hover:bg-blue-600 border border-blue-500/40 text-blue-300 hover:text-white px-2.5 py-1 text-xs font-semibold transition-all flex items-center gap-1"
                >
                  <Bot className="h-3 w-3" /> Coach
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});
