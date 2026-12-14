/**
 * lib/user-tracker.ts
 *
 * User Detail Tracker & Gamification Engine.
 * Calculates readiness scores, levels, streaks, badges, and learning analytics.
 */

import { db, UserProfile, UserBadge } from './db/database';
import { getQuizResults } from './storage';
import { QuizResult } from '@/types';
import { ALL_EXAMS, getExamById } from './exam-registry';

export interface CertReadiness {
  certId: string;
  certCode: string;
  certTitle: string;
  category: string;
  attemptsCount: number;
  bestScore: number;
  latestScore: number;
  readinessPercentage: number;
  status: 'Ready' | 'In Progress' | 'Not Started';
}

export interface WeakTopic {
  topic: string;
  certCode: string;
  missedCount: number;
  totalSeen: number;
  accuracy: number;
}

const ALL_AVAILABLE_BADGES: Array<Omit<UserBadge, 'unlockedAt'>> = [
  {
    id: 'first_quiz',
    title: 'First Step',
    description: 'Completed your first practice quiz',
    icon: '🎯',
    category: 'mastery',
  },
  {
    id: 'perfect_score',
    title: 'Flawless 100%',
    description: 'Scored a perfect 100% on any practice exam',
    icon: '🏆',
    category: 'accuracy',
  },
  {
    id: 'streak_3',
    title: 'Consistency Starter',
    description: 'Maintained a 3-day study streak',
    icon: '🔥',
    category: 'streak',
  },
  {
    id: 'streak_7',
    title: 'Streak Master',
    description: 'Maintained a 7-day study streak',
    icon: '⚡',
    category: 'streak',
  },
  {
    id: 'anthropic_scholar',
    title: 'Anthropic Specialist',
    description: 'Completed any Anthropic Claude or MCP certification quiz',
    icon: '🤖',
    category: 'mastery',
  },
  {
    id: 'azure_ai_pioneer',
    title: 'Azure AI Pioneer',
    description: 'Completed any Azure AI or Generative AI certification quiz',
    icon: '☁️',
    category: 'mastery',
  },
  {
    id: 'level_5',
    title: 'Level 5 Architect',
    description: 'Reached Level 5 in CertQuiz mastery',
    icon: '⭐',
    category: 'mastery',
  },
];

export function calculateUserLevel(xp: number): { level: number; currentXp: number; nextLevelXp: number; progress: number } {
  // Each level requires Level * 200 XP
  let level = 1;
  let remaining = xp;
  let threshold = 200;

  while (remaining >= threshold) {
    remaining -= threshold;
    level += 1;
    threshold = level * 200;
  }

  const progress = Math.round((remaining / threshold) * 100);
  return { level, currentXp: remaining, nextLevelXp: threshold, progress };
}

export function syncUserStatsOnQuizCompletion(result: QuizResult): UserProfile {
  const profile = db.getUserProfile();
  const results = getQuizResults();

  // Calculate XP gained: +50 for completion, +1 per % score, +50 bonus for passing >=70%
  const xpGained = 50 + result.score + (result.score >= 70 ? 50 : 0);
  const newTotalXp = (profile.totalXp || 0) + xpGained;
  const { level } = calculateUserLevel(newTotalXp);

  // Update streak
  const today = new Date().toISOString().split('T')[0];
  const lastDate = profile.lastActiveDate;
  let newStreak = profile.streakDays || 1;

  if (lastDate) {
    const diffDays = Math.round((new Date(today).getTime() - new Date(lastDate).getTime()) / 86400000);
    if (diffDays === 1) {
      newStreak += 1;
    } else if (diffDays > 1) {
      newStreak = 1;
    }
  }

  // Check and award badges
  const currentBadgeIds = new Set(profile.badges.map((b) => b.id));
  const newBadges: UserBadge[] = [...profile.badges];

  if (results.length >= 1 && !currentBadgeIds.has('first_quiz')) {
    newBadges.push({ ...ALL_AVAILABLE_BADGES.find((b) => b.id === 'first_quiz')!, unlockedAt: new Date().toISOString() });
  }

  if (result.score === 100 && !currentBadgeIds.has('perfect_score')) {
    newBadges.push({ ...ALL_AVAILABLE_BADGES.find((b) => b.id === 'perfect_score')!, unlockedAt: new Date().toISOString() });
  }

  if (newStreak >= 3 && !currentBadgeIds.has('streak_3')) {
    newBadges.push({ ...ALL_AVAILABLE_BADGES.find((b) => b.id === 'streak_3')!, unlockedAt: new Date().toISOString() });
  }

  if (newStreak >= 7 && !currentBadgeIds.has('streak_7')) {
    newBadges.push({ ...ALL_AVAILABLE_BADGES.find((b) => b.id === 'streak_7')!, unlockedAt: new Date().toISOString() });
  }

  if (result.certificationId.startsWith('anthropic') && !currentBadgeIds.has('anthropic_scholar')) {
    newBadges.push({ ...ALL_AVAILABLE_BADGES.find((b) => b.id === 'anthropic_scholar')!, unlockedAt: new Date().toISOString() });
  }

  if ((result.certificationId.startsWith('ai-') || result.certificationId.startsWith('dp-')) && !currentBadgeIds.has('azure_ai_pioneer')) {
    newBadges.push({ ...ALL_AVAILABLE_BADGES.find((b) => b.id === 'azure_ai_pioneer')!, unlockedAt: new Date().toISOString() });
  }

  if (level >= 5 && !currentBadgeIds.has('level_5')) {
    newBadges.push({ ...ALL_AVAILABLE_BADGES.find((b) => b.id === 'level_5')!, unlockedAt: new Date().toISOString() });
  }

  // Update profile
  const updated = db.updateProfile({
    totalXp: newTotalXp,
    level,
    streakDays: newStreak,
    lastActiveDate: today,
    studyTimeSeconds: (profile.studyTimeSeconds || 0) + (result.timeTaken || 0),
    badges: newBadges,
  });

  db.recordActivity(result.score);
  return updated;
}

export function computeCertReadinessList(): CertReadiness[] {
  const results = getQuizResults();
  const byCert: Record<string, QuizResult[]> = {};

  results.forEach((r) => {
    if (!byCert[r.certificationId]) byCert[r.certificationId] = [];
    byCert[r.certificationId].push(r);
  });

  return ALL_EXAMS.map((exam) => {
    const certResults = byCert[exam.id] ?? [];
    const attemptsCount = certResults.length;
    const scores = certResults.map((r) => r.score);
    const bestScore = scores.length > 0 ? Math.max(...scores) : 0;
    const latestScore = scores.length > 0 ? scores[0] : 0;

    // Readiness formula: 60% best score + 40% latest score, scaled with attempts
    let readinessPercentage = 0;
    if (attemptsCount > 0) {
      const base = Math.round(bestScore * 0.6 + latestScore * 0.4);
      readinessPercentage = Math.min(100, Math.max(0, base));
    }

    let status: 'Ready' | 'In Progress' | 'Not Started' = 'Not Started';
    if (readinessPercentage >= 80) status = 'Ready';
    else if (attemptsCount > 0) status = 'In Progress';

    return {
      certId: exam.id,
      certCode: exam.code,
      certTitle: exam.title,
      category: exam.category,
      attemptsCount,
      bestScore,
      latestScore,
      readinessPercentage,
      status,
    };
  });
}

export function computeWeakTopicsList(): WeakTopic[] {
  const results = getQuizResults();
  const topicStats: Record<string, { topic: string; certCode: string; missed: number; total: number }> = {};

  results.forEach((r) => {
    const exam = getExamById(r.certificationId);
    const code = exam?.code || r.certificationId.toUpperCase();

    r.answers.forEach((ans) => {
      const t = ans.topic || 'General';
      const key = `${code}::${t}`;
      if (!topicStats[key]) {
        topicStats[key] = { topic: t, certCode: code, missed: 0, total: 0 };
      }
      topicStats[key].total += 1;
      if (!ans.isCorrect) {
        topicStats[key].missed += 1;
      }
    });
  });

  return Object.values(topicStats)
    .filter((s) => s.missed > 0)
    .map((s) => ({
      topic: s.topic,
      certCode: s.certCode,
      missedCount: s.missed,
      totalSeen: s.total,
      accuracy: Math.round(((s.total - s.missed) / s.total) * 100),
    }))
    .sort((a, b) => b.missedCount - a.missedCount);
}
