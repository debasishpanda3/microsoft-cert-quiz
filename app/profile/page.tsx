'use client';

/**
 * app/profile/page.tsx
 *
 * Profile page (/profile), styled like a streaming-service profile screen. Profile banner
 * (avatar, XP, streak) plus 4 tabs: Overview, My Certifications, Skills Wall, Weak Topics.
 * Includes an Edit Profile screen with avatar picker.
 */
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Award, Flame, Clock, Target, Zap, CheckCircle, AlertCircle,
  TrendingUp, Edit3, ArrowRight, Bot, Play,
} from 'lucide-react';
import { db, UserProfile } from '@/lib/db/database';
import {
  computeCertReadinessList,
  computeWeakTopicsList,
  calculateUserLevel,
  CertReadiness,
  WeakTopic,
} from '@/lib/user-tracker';
import { SkillsWall } from '@/components/skills/SkillsWall';
import { formatTime } from '@/lib/utils';
import { ALL_EXAMS } from '@/lib/exam-registry';

type Tab = 'dashboard' | 'readiness' | 'skills' | 'weak_topics';

/** Selectable avatars. `profile.avatar` stores only the emoji; the tile colour is looked up from here. */
const AVATARS: { emoji: string; bg: string }[] = [
  { emoji: '👨‍💻', bg: '#2563eb' },
  { emoji: '👩‍💻', bg: '#7c3aed' },
  { emoji: '🧑‍🚀', bg: '#0891b2' },
  { emoji: '🦸', bg: '#e50914' },
  { emoji: '🧙', bg: '#9333ea' },
  { emoji: '🤖', bg: '#475569' },
  { emoji: '🦊', bg: '#ea580c' },
  { emoji: '🐼', bg: '#16a34a' },
  { emoji: '🦉', bg: '#b45309' },
  { emoji: '🐉', bg: '#be123c' },
  { emoji: '🚀', bg: '#0d9488' },
  { emoji: '⚡', bg: '#ca8a04' },
];

function avatarBg(emoji: string): string {
  return AVATARS.find((a) => a.emoji === emoji)?.bg ?? '#e50914';
}

function AvatarTile({ emoji, size }: { emoji: string; size: 'sm' | 'lg' }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-md ${
        size === 'lg' ? 'h-28 w-28 text-6xl sm:h-36 sm:w-36 sm:text-7xl' : 'h-16 w-16 text-3xl sm:h-20 sm:w-20 sm:text-4xl'
      }`}
      style={{ background: avatarBg(emoji) }}
      aria-hidden="true"
    >
      {emoji}
    </div>
  );
}

const TABS: { id: Tab; label: string }[] = [
  { id: 'dashboard', label: 'Overview' },
  { id: 'readiness', label: 'My Certifications' },
  { id: 'skills', label: 'Skills Wall' },
  { id: 'weak_topics', label: 'Areas to Drill' },
];

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile>(db.getUserProfile());
  const [readinessList, setReadinessList] = useState<CertReadiness[]>([]);
  const [weakTopics, setWeakTopics] = useState<WeakTopic[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editExamDate, setEditExamDate] = useState('');
  const [editAvatar, setEditAvatar] = useState('');

  useEffect(() => {
    setProfile(db.getUserProfile());
    setReadinessList(computeCertReadinessList());
    setWeakTopics(computeWeakTopicsList());
  }, []);

  const levelInfo = calculateUserLevel(profile.totalXp || 0);

  function openEdit() {
    setEditName(profile.name);
    setEditRole(profile.role);
    setEditExamDate(profile.targetExamDate || '');
    setEditAvatar(profile.avatar);
    setIsEditing(true);
  }

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const updated = db.updateProfile({
      name: editName,
      role: editRole,
      targetExamDate: editExamDate,
      avatar: editAvatar,
    });
    setProfile(updated);
    setIsEditing(false);
  }

  const readyCertsCount = readinessList.filter((c) => c.status === 'Ready').length;
  const inProgressCount = readinessList.filter((c) => c.status === 'In Progress').length;

  // "Continue watching" ordering: what you're working on first, untouched exams last.
  const statusRank = { 'In Progress': 0, Ready: 1, 'Not Started': 2 } as const;
  const sortedReadiness = [...readinessList].sort((a, b) => statusRank[a.status] - statusRank[b.status]);

  // ── Netflix "Edit Profile" screen ──
  if (isEditing) {
    return (
      <div className="flex min-h-[calc(100vh-3.5rem)] items-center justify-center bg-nf-bg px-[4%] py-10">
        <form onSubmit={handleSaveProfile} className="animate-fade-up w-full max-w-3xl">
          <h1 className="display-heading text-4xl font-black text-white sm:text-5xl">Edit Profile</h1>
          <div className="mt-4 border-t border-white/20 pt-8">
            <div className="flex flex-col gap-8 sm:flex-row">
              <div className="flex flex-col items-center gap-2">
                <AvatarTile emoji={editAvatar} size="lg" />
                <span className="text-xs text-slate-400">Selected icon</span>
              </div>

              <div className="flex-1 space-y-4">
                <div>
                  <label htmlFor="p-name" className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-400">
                    Name
                  </label>
                  <input
                    id="p-name"
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded bg-[#666]/60 px-4 py-2.5 text-white outline-none ring-2 ring-transparent transition focus:ring-white"
                  />
                </div>
                <div>
                  <label htmlFor="p-role" className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-400">
                    Professional title
                  </label>
                  <input
                    id="p-role"
                    type="text"
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value)}
                    className="w-full rounded bg-[#666]/60 px-4 py-2.5 text-white outline-none ring-2 ring-transparent transition focus:ring-white"
                  />
                </div>
                <div>
                  <label htmlFor="p-date" className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-400">
                    Target exam date
                  </label>
                  <input
                    id="p-date"
                    type="date"
                    value={editExamDate}
                    onChange={(e) => setEditExamDate(e.target.value)}
                    className="w-full rounded bg-[#666]/60 px-4 py-2.5 text-white outline-none ring-2 ring-transparent transition [color-scheme:dark] focus:ring-white"
                  />
                </div>
              </div>
            </div>

            <div className="mt-8">
              <h2 className="mb-3 text-lg font-bold text-white">Choose an icon</h2>
              <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
                {AVATARS.map((a) => {
                  const selected = a.emoji === editAvatar;
                  return (
                    <button
                      key={a.emoji}
                      type="button"
                      aria-pressed={selected}
                      aria-label={`Use ${a.emoji} icon`}
                      onClick={() => setEditAvatar(a.emoji)}
                      className={`flex aspect-square items-center justify-center rounded-md text-3xl transition duration-200 hover:scale-110 sm:text-4xl ${
                        selected ? 'ring-4 ring-white' : 'opacity-70 hover:opacity-100'
                      }`}
                      style={{ background: a.bg }}
                    >
                      {a.emoji}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-10 flex flex-wrap gap-3 border-t border-white/20 pt-6">
              <button
                type="submit"
                className="rounded bg-white px-8 py-2.5 text-base font-bold text-black transition hover:bg-brand hover:text-white"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="rounded border border-slate-500 px-8 py-2.5 text-base font-bold text-slate-300 transition hover:border-white hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-nf-bg text-slate-100">
      {/* ── Profile banner ── */}
      <section
        className="relative overflow-hidden px-[4%] pb-10 pt-10"
        style={{
          background: `radial-gradient(ellipse at 15% 0%, ${avatarBg(profile.avatar)}66 0%, #141414 65%)`,
        }}
      >
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-nf-bg to-transparent" />
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-8">
          <div className="animate-fade-up flex items-center gap-5">
            <div className="relative">
              <AvatarTile emoji={profile.avatar || '👨‍💻'} size="sm" />
              <span className="absolute -bottom-2 -right-2 rounded-sm bg-brand px-1.5 py-0.5 text-[11px] font-black text-white ring-2 ring-nf-bg">
                L{levelInfo.level}
              </span>
            </div>
            <div className="min-w-0">
              <h1 className="display-heading truncate text-3xl font-black text-white sm:text-5xl">{profile.name}</h1>
              <p className="mt-0.5 text-sm text-slate-300">{profile.role}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold">
                <span className="flex items-center gap-1 text-amber-400">
                  <Flame className="h-4 w-4 fill-amber-400" />
                  {profile.streakDays} day streak
                </span>
                <span className="text-emerald-400">{profile.totalXp} XP</span>
                {profile.targetExamDate && (
                  <span className="text-slate-300">Target: {profile.targetExamDate}</span>
                )}
              </div>
            </div>
          </div>

          <div className="animate-fade-up flex w-full flex-col gap-3 sm:w-auto sm:items-end" style={{ animationDelay: '0.1s' }}>
            <div className="w-full sm:w-64">
              <div className="mb-1 flex justify-between text-xs font-semibold text-slate-300">
                <span>Level {levelInfo.level}</span>
                <span className="text-slate-400">{levelInfo.progress}% to Level {levelInfo.level + 1}</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-brand transition-all duration-700"
                  style={{ width: `${levelInfo.progress}%` }}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={openEdit}
                className="inline-flex items-center gap-2 rounded bg-white px-5 py-2 text-sm font-bold text-black transition hover:bg-white/75"
              >
                <Edit3 className="h-4 w-4" /> Manage Profile
              </button>
              <Link
                href="/chat"
                className="inline-flex items-center gap-2 rounded bg-slate-500/50 px-5 py-2 text-sm font-bold text-white backdrop-blur transition hover:bg-slate-500/35"
              >
                <Bot className="h-4 w-4" /> Ask AI Tutor
              </Link>
              <Link
                href="/quiz"
                className="inline-flex items-center gap-2 rounded bg-slate-500/50 px-5 py-2 text-sm font-bold text-white backdrop-blur transition hover:bg-slate-500/35"
              >
                <Zap className="h-4 w-4" /> Start Quiz
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Tabs (underline style) ── */}
      <div className="mx-auto max-w-6xl px-[4%]">
        <div role="tablist" className="no-scrollbar mb-8 flex gap-6 overflow-x-auto border-b border-white/15">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            const count =
              tab.id === 'readiness' ? readinessList.length : tab.id === 'weak_topics' ? weakTopics.length : null;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`-mb-px shrink-0 border-b-2 pb-3 text-sm font-bold transition-colors sm:text-base ${
                  active
                    ? 'border-brand text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
                {count !== null && <span className="ml-1.5 text-xs font-medium text-slate-500">{count}</span>}
              </button>
            );
          })}
        </div>

        {/* ── TAB 1: OVERVIEW ── */}
        {activeTab === 'dashboard' && (
          <div key="dashboard" className="space-y-8 pb-16">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { icon: <Target className="h-5 w-5" />, value: `${readyCertsCount} / ${ALL_EXAMS.length}`, label: 'Exam ready' },
                { icon: <TrendingUp className="h-5 w-5" />, value: String(inProgressCount), label: 'In progress' },
                { icon: <Award className="h-5 w-5" />, value: String(profile.badges.length), label: 'Badges earned' },
                { icon: <Clock className="h-5 w-5" />, value: formatTime(profile.studyTimeSeconds || 0), label: 'Study time' },
              ].map((m, i) => (
                <div
                  key={m.label}
                  style={{ animationDelay: `${i * 0.06}s` }}
                  className="animate-fade-up rounded-md bg-nf-surface p-5 ring-1 ring-white/10"
                >
                  <div className="mb-2 text-brand">{m.icon}</div>
                  <div className="text-2xl font-black text-white">{m.value}</div>
                  <div className="text-xs text-slate-400">{m.label}</div>
                </div>
              ))}
            </div>

            <section>
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="text-xl font-bold text-white">Achievement Badges</h2>
                <span className="text-xs text-slate-400">{profile.badges.length} unlocked</span>
              </div>
              {profile.badges.length === 0 ? (
                <p className="rounded-md bg-nf-surface p-6 text-sm text-slate-400 ring-1 ring-white/10">
                  Finish a practice quiz to unlock your first badge.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {profile.badges.map((badge, i) => (
                    <div
                      key={badge.id}
                      style={{ animationDelay: `${Math.min(i, 8) * 0.05}s` }}
                      className="nf-card animate-fade-up flex items-center gap-3 rounded-md bg-nf-surface p-4 ring-1 ring-white/10"
                    >
                      <span className="text-3xl">{badge.icon}</span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white">{badge.title}</div>
                        <div className="text-xs leading-tight text-slate-400">{badge.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <SkillsWall />
          </div>
        )}

        {/* ── TAB 2: MY CERTIFICATIONS (continue-watching style) ── */}
        {activeTab === 'readiness' && (
          <div key="readiness" className="pb-16">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-xl font-bold text-white">Continue Practicing</h2>
              <span className="text-xs text-slate-400">Pass benchmark: 700/1000 (70%+)</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sortedReadiness.map((cert, i) => {
                const accent = ALL_EXAMS.find((e) => e.id === cert.certId)?.accentHex ?? '#e50914';
                return (
                  <div
                    key={cert.certId}
                    style={{ animationDelay: `${Math.min(i, 10) * 0.04}s` }}
                    className="animate-fade-up group overflow-hidden rounded-md bg-nf-surface ring-1 ring-white/10 transition duration-300 hover:-translate-y-1 hover:ring-white/30"
                  >
                    {/* Thumbnail with red progress strip, like a watch-progress bar */}
                    <div
                      className="relative flex aspect-video items-end p-3"
                      style={{ background: `linear-gradient(135deg, ${accent}99, #141414 85%)` }}
                    >
                      <div>
                        <div className="text-2xl font-black text-white drop-shadow">{cert.certCode}</div>
                        <div className="line-clamp-1 text-xs text-slate-300">{cert.certTitle}</div>
                      </div>
                      <Link
                        href={`/exam/${cert.certId}`}
                        aria-label={`Practice ${cert.certCode}`}
                        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-black opacity-0 transition hover:bg-white group-hover:opacity-100 focus:opacity-100"
                      >
                        <Play className="h-4 w-4 fill-current" />
                      </Link>
                      <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
                        <div className="h-full bg-brand" style={{ width: `${cert.readinessPercentage}%` }} />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 p-3 text-xs">
                      <span
                        className={`rounded-sm px-2 py-0.5 font-bold ${
                          cert.status === 'Ready'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : cert.status === 'In Progress'
                            ? 'bg-brand/25 text-brand-hover'
                            : 'bg-white/10 text-slate-400'
                        }`}
                      >
                        {cert.status}
                      </span>
                      <span className="text-slate-400">
                        {cert.readinessPercentage}% ready · {cert.attemptsCount} attempt{cert.attemptsCount !== 1 ? 's' : ''}
                        {cert.attemptsCount > 0 && ` · best ${cert.bestScore}%`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── TAB 3: SKILLS WALL ── */}
        {activeTab === 'skills' && (
          <div key="skills" className="animate-fade-up pb-16">
            <SkillsWall />
          </div>
        )}

        {/* ── TAB 4: WEAK TOPICS ── */}
        {activeTab === 'weak_topics' && (
          <div key="weak_topics" className="space-y-4 pb-16">
            <div className="rounded-md bg-amber-400/10 p-4 text-sm text-slate-300 ring-1 ring-amber-400/30">
              <div className="mb-1 flex items-center gap-2 font-bold text-amber-300">
                <AlertCircle className="h-4 w-4" /> Targeted drill areas
              </div>
              These topics come from questions you missed in practice quizzes. Ask the AI Tutor for instant coaching on any of them.
            </div>

            {weakTopics.length === 0 ? (
              <div className="rounded-md bg-nf-surface p-10 text-center ring-1 ring-white/10">
                <CheckCircle className="mx-auto mb-2 h-10 w-10 text-emerald-400" />
                <h3 className="font-bold text-white">No weak areas detected yet</h3>
                <p className="mt-1 text-sm text-slate-400">Take practice quizzes to build your personalised drill list.</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {weakTopics.map((wt, i) => (
                  <div
                    key={`${wt.certCode}-${wt.topic}`}
                    style={{ animationDelay: `${Math.min(i, 10) * 0.04}s` }}
                    className="animate-fade-up flex flex-col justify-between rounded-md bg-nf-surface p-4 ring-1 ring-white/10"
                  >
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="rounded-sm bg-brand px-2 py-0.5 text-[11px] font-black text-white">
                          {wt.certCode}
                        </span>
                        <span className="text-[11px] font-semibold text-brand-hover">
                          {wt.missedCount} missed · {wt.accuracy}% accuracy
                        </span>
                      </div>
                      <div className="mb-3 font-semibold text-white">{wt.topic}</div>
                    </div>
                    <Link
                      href={`/chat?q=Explain ${encodeURIComponent(wt.topic)} in ${wt.certCode}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded bg-white py-2 text-sm font-bold text-black transition hover:bg-white/75"
                    >
                      <Bot className="h-4 w-4" /> Ask AI Tutor
                      <ArrowRight className="h-3.5 w-3.5" />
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
