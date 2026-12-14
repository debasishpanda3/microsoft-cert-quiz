'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  User, Award, Flame, Clock, Target, Sparkles,
  Zap, CheckCircle, BookOpen, AlertCircle, Bookmark,
  TrendingUp, BarChart2, Shield, Edit3, ArrowRight,
  RotateCcw, Bot, Layers
} from 'lucide-react';
import { db, UserProfile } from '@/lib/db/database';
import {
  computeCertReadinessList,
  computeWeakTopicsList,
  calculateUserLevel,
  CertReadiness,
  WeakTopic
} from '@/lib/user-tracker';
import { SkillsWall } from '@/components/skills/SkillsWall';
import { formatTime } from '@/lib/utils';
import { ALL_EXAMS } from '@/lib/exam-registry';

type Tab = 'dashboard' | 'readiness' | 'skills' | 'weak_topics';

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile>(db.getUserProfile());
  const [readinessList, setReadinessList] = useState<CertReadiness[]>([]);
  const [weakTopics, setWeakTopics] = useState<WeakTopic[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editExamDate, setEditExamDate] = useState('');

  useEffect(() => {
    const prof = db.getUserProfile();
    setProfile(prof);
    setEditName(prof.name);
    setEditRole(prof.role);
    setEditExamDate(prof.targetExamDate || '');
    setReadinessList(computeCertReadinessList());
    setWeakTopics(computeWeakTopicsList());
  }, []);

  const levelInfo = calculateUserLevel(profile.totalXp || 0);

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const updated = db.updateProfile({
      name: editName,
      role: editRole,
      targetExamDate: editExamDate,
    });
    setProfile(updated);
    setIsEditing(false);
  }

  // Count ready certs
  const readyCertsCount = readinessList.filter((c) => c.status === 'Ready').length;
  const inProgressCount = readinessList.filter((c) => c.status === 'In Progress').length;

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] py-8 px-4">
      <div className="mx-auto max-w-5xl">
        {/* ── User Profile Header Card ── */}
        <div className="mb-8 rounded-2xl border border-blue-500/30 bg-[#090e1c] p-6 shadow-2xl shadow-blue-950/40 relative overflow-hidden">
          {/* Top accent glow */}
          <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-blue-600 via-sky-400 to-indigo-600" />

          <div className="flex flex-wrap items-center justify-between gap-6">
            {/* Avatar & User Details */}
            <div className="flex items-center gap-4">
              <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600/20 border-2 border-blue-500/40 text-3xl shadow-lg shadow-blue-600/20">
                {profile.avatar || '👨‍💻'}
                <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-[11px] font-black text-white border-2 border-[#090e1c]">
                  L{levelInfo.level}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold text-white tracking-tight">{profile.name}</h1>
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
                  <span className="text-blue-300 font-medium">
                    {profile.totalXp} Total XP
                  </span>
                  {profile.targetExamDate && (
                    <>
                      <span>•</span>
                      <span className="text-sky-300">
                        Target Date: {profile.targetExamDate}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Level Progress Bar & CTA */}
            <div className="flex flex-col sm:items-end w-full sm:w-auto">
              <div className="mb-1 text-xs font-semibold text-slate-300 flex items-center justify-between sm:justify-end gap-2 w-full">
                <span>Level {levelInfo.level} Architect</span>
                <span className="text-blue-400 font-bold">{levelInfo.progress}% to Level {levelInfo.level + 1}</span>
              </div>
              <div className="h-2 w-full sm:w-56 rounded-full bg-slate-900 border border-slate-800 overflow-hidden mb-3">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-400 transition-all duration-500"
                  style={{ width: `${levelInfo.progress}%` }}
                />
              </div>

              <div className="flex gap-2">
                <Link
                  href="/chat"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 px-3.5 py-1.5 text-xs font-bold text-white transition-all shadow-md shadow-blue-600/30"
                >
                  <Bot className="h-3.5 w-3.5" /> Ask AI Tutor
                </Link>
                <Link
                  href="/quiz"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:text-white transition-all"
                >
                  <Zap className="h-3.5 w-3.5 text-blue-400" /> Start Quiz
                </Link>
              </div>
            </div>
          </div>

          {/* Inline Edit Form */}
          {isEditing && (
            <form onSubmit={handleSaveProfile} className="mt-5 border-t border-slate-800 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 animate-in fade-in duration-150">
              <div>
                <label className="text-[11px] font-semibold text-slate-400">Your Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#050811] px-3 py-1.5 text-xs text-white outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-400">Professional Title</label>
                <input
                  type="text"
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#050811] px-3 py-1.5 text-xs text-white outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-400">Target Exam Date</label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="date"
                    value={editExamDate}
                    onChange={(e) => setEditExamDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-[#050811] px-3 py-1.5 text-xs text-white outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 text-xs font-bold shrink-0"
                  >
                    Save
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* ── Navigation Tabs ── */}
        <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-800 pb-3">
          {[
            { id: 'dashboard', label: '📊 Learning Overview' },
            { id: 'readiness', label: `🎯 Certification Readiness (${readinessList.length})` },
            { id: 'skills', label: '⚡ Verified Skills Wall' },
            { id: 'weak_topics', label: `🔍 Areas to Drill (${weakTopics.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                  : 'border border-slate-800 bg-[#090e1c] text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── TAB 1: DASHBOARD OVERVIEW ── */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Quick Metrics Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-800 bg-[#090e1c] p-4 text-center">
                <div className="flex justify-center mb-1 text-blue-400"><Target className="h-5 w-5" /></div>
                <div className="text-xl font-bold text-white">{readyCertsCount} / 38</div>
                <div className="text-[11px] text-slate-400">Exam Ready</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#090e1c] p-4 text-center">
                <div className="flex justify-center mb-1 text-sky-400"><TrendingUp className="h-5 w-5" /></div>
                <div className="text-xl font-bold text-white">{inProgressCount}</div>
                <div className="text-[11px] text-slate-400">In Progress</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#090e1c] p-4 text-center">
                <div className="flex justify-center mb-1 text-amber-400"><Award className="h-5 w-5" /></div>
                <div className="text-xl font-bold text-white">{profile.badges.length}</div>
                <div className="text-[11px] text-slate-400">Badges Earned</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#090e1c] p-4 text-center">
                <div className="flex justify-center mb-1 text-emerald-400"><Clock className="h-5 w-5" /></div>
                <div className="text-xl font-bold text-white">{formatTime(profile.studyTimeSeconds || 0)}</div>
                <div className="text-[11px] text-slate-400">Study Time</div>
              </div>
            </div>

            {/* Badges Showcase */}
            <div className="rounded-2xl border border-slate-800 bg-[#090e1c] p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Award className="h-4 w-4 text-amber-400" /> Achievement Badges
                </h3>
                <span className="text-xs text-slate-400">{profile.badges.length} Unlocked</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {profile.badges.map((badge) => (
                  <div
                    key={badge.id}
                    className="flex items-center gap-3 rounded-xl border border-slate-800/80 bg-[#060913] p-3"
                  >
                    <span className="text-2xl">{badge.icon}</span>
                    <div>
                      <div className="text-xs font-bold text-white">{badge.title}</div>
                      <div className="text-[10px] text-slate-400 leading-tight">{badge.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Skills Snapshot */}
            <SkillsWall />
          </div>
        )}

        {/* ── TAB 2: CERTIFICATION READINESS ── */}
        {activeTab === 'readiness' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold text-slate-200">All 38 Certification Readiness Scores</h2>
              <span className="text-xs text-slate-400">Pass benchmark: 700/1000 (70%+)</span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {readinessList.map((cert) => (
                <div
                  key={cert.certId}
                  className="rounded-xl border border-slate-800/90 bg-[#080d1a] p-4 hover:border-blue-500/40 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-white text-xs">{cert.certCode}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        cert.status === 'Ready'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : cert.status === 'In Progress'
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {cert.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mb-2 truncate">{cert.certTitle}</div>

                    <div className="mb-2">
                      <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                        <span>Readiness</span>
                        <span className="font-bold text-slate-200">{cert.readinessPercentage}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-900 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-blue-500"
                          style={{ width: `${cert.readinessPercentage}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                    <span>{cert.attemptsCount} attempt{cert.attemptsCount !== 1 ? 's' : ''} (Best: {cert.bestScore}%)</span>
                    <Link
                      href={`/exam/${cert.certId}`}
                      className="text-xs font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1"
                    >
                      Quiz <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB 3: SKILLS WALL ── */}
        {activeTab === 'skills' && <SkillsWall />}

        {/* ── TAB 4: WEAK TOPICS DRILL ── */}
        {activeTab === 'weak_topics' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-amber-500/20 bg-[#0f1424] p-4 text-xs text-slate-300">
              <div className="flex items-center gap-2 font-bold text-amber-400 mb-1">
                <AlertCircle className="h-4 w-4" /> Targeted Drill Areas
              </div>
              These topics represent questions you missed during practice quizzes. Click &ldquo;Ask AI Tutor&rdquo; to receive instant conceptual coaching!
            </div>

            {weakTopics.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-[#090e1c] p-8 text-center">
                <CheckCircle className="h-10 w-10 text-emerald-400 mx-auto mb-2" />
                <h3 className="font-bold text-white text-sm">No Weak Areas Detected Yet!</h3>
                <p className="text-xs text-slate-400 mt-1">Take practice quizzes to build your personalized topic drill list.</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {weakTopics.map((wt) => (
                  <div
                    key={`${wt.certCode}-${wt.topic}`}
                    className="rounded-xl border border-slate-800 bg-[#080d1a] p-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-bold text-blue-400">{wt.certCode}</span>
                        <span className="text-[10px] rounded bg-red-500/10 text-red-400 px-1.5 py-0.5 font-semibold">
                          {wt.missedCount} Missed ({wt.accuracy}% accuracy)
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-white mb-2">{wt.topic}</div>
                    </div>

                    <Link
                      href={`/chat?q=Explain ${encodeURIComponent(wt.topic)} in ${wt.certCode}`}
                      className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600 border border-blue-500/40 text-blue-300 hover:text-white py-1.5 text-xs font-semibold transition-all"
                    >
                      <Bot className="h-3.5 w-3.5" /> Ask AI Tutor to Explain
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
