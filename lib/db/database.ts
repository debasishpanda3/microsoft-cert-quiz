/**
 * lib/db/database.ts
 *
 * Clean Architecture Database & Repository Layer.
 * Provides abstracted small database storage, repository interfaces, and state tracking.
 */

import { QuizResult } from '@/types';

// ─── Data Entities ────────────────────────────────────────────────────────────

export interface CertProgressStatus {
  certId: string;
  certCode: string;
  status: 'Not Started' | 'In Progress' | 'Passed' | 'Mastered';
  bestScore: number;
  latestScore: number;
  attemptsCount: number;
  lastAttemptDate: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  targetCertifications: string[];
  targetExamDate?: string;
  totalXp: number;
  level: number;
  streakDays: number;
  lastActiveDate: string;
  studyTimeSeconds: number;
  badges: UserBadge[];
  bookmarkedQuestionIds: string[];
  certStatuses: Record<string, CertProgressStatus>;
  createdAt: string;
  updatedAt: string;
}

export interface UserBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'accuracy' | 'streak' | 'mastery' | 'speed';
  unlockedAt: string;
}

export interface QuestionBookmark {
  questionId: string;
  certId: string;
  certCode: string;
  question: string;
  topic: string;
  bookmarkedAt: string;
}

export interface ActivityDay {
  date: string; // YYYY-MM-DD
  count: number;
  scoreAvg: number;
}

// ─── Storage Keys ─────────────────────────────────────────────────────────────

const STORAGE_KEYS = {
  USER_PROFILE: 'certquiz_user_profile',
  QUIZ_RESULTS: 'quiz_results',
  BOOKMARKS: 'certquiz_bookmarks',
  ACTIVITY: 'certquiz_activity_log',
};

// ─── Default Initial Profile (used only if no existing profile in db) ─────────

export const DEFAULT_USER_PROFILE: UserProfile = {
  id: 'user_default',
  name: 'Cloud & AI Engineer',
  email: 'engineer@certquiz.dev',
  avatar: '👨‍💻',
  role: 'AI & Cloud Practitioner',
  targetCertifications: ['anthropic-prompt-eng', 'ai-102', 'az-900', 'anthropic-claude-api'],
  targetExamDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
  totalXp: 350,
  level: 2,
  streakDays: 3,
  lastActiveDate: new Date().toISOString().split('T')[0],
  studyTimeSeconds: 3600,
  badges: [
    {
      id: 'first_quiz',
      title: 'First Step',
      description: 'Completed your first certification quiz',
      icon: '🎯',
      category: 'mastery',
      unlockedAt: new Date().toISOString(),
    },
    {
      id: 'ai_explorer',
      title: 'AI Explorer',
      description: 'Practiced Anthropic or Azure AI questions',
      icon: '⚡',
      category: 'mastery',
      unlockedAt: new Date().toISOString(),
    },
  ],
  bookmarkedQuestionIds: [],
  certStatuses: {},
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// ─── Database Repository Implementation ───────────────────────────────────────

class DatabaseRepository {
  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  }

  // ── Profile Operations ──

  getUserProfile(): UserProfile {
    if (!this.isBrowser()) return DEFAULT_USER_PROFILE;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
      if (!data) {
        this.saveUserProfile(DEFAULT_USER_PROFILE);
        return DEFAULT_USER_PROFILE;
      }
      const parsed = JSON.parse(data);
      // Ensure existing profile fields are preserved and merged with any missing defaults
      return {
        ...DEFAULT_USER_PROFILE,
        ...parsed,
        certStatuses: parsed.certStatuses || {},
      };
    } catch {
      return DEFAULT_USER_PROFILE;
    }
  }

  saveUserProfile(profile: UserProfile): void {
    if (!this.isBrowser()) return;
    try {
      profile.updatedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
    } catch (e) {
      console.warn('Failed to save user profile to db', e);
    }
  }

  updateProfile(partial: Partial<UserProfile>): UserProfile {
    const current = this.getUserProfile();
    const updated: UserProfile = {
      ...current,
      ...partial,
      updatedAt: new Date().toISOString(),
    };
    this.saveUserProfile(updated);
    return updated;
  }

  // ── Cert Status Management ──

  updateCertStatus(
    certId: string,
    certCode: string,
    score: number
  ): CertProgressStatus {
    const profile = this.getUserProfile();
    const current = profile.certStatuses[certId] || {
      certId,
      certCode,
      status: 'Not Started',
      bestScore: 0,
      latestScore: 0,
      attemptsCount: 0,
      lastAttemptDate: new Date().toISOString(),
    };

    const newAttempts = current.attemptsCount + 1;
    const newBest = Math.max(current.bestScore, score);
    let newStatus: CertProgressStatus['status'] = 'In Progress';
    if (newBest >= 90) newStatus = 'Mastered';
    else if (newBest >= 70) newStatus = 'Passed';

    const updatedStatus: CertProgressStatus = {
      certId,
      certCode,
      status: newStatus,
      bestScore: newBest,
      latestScore: score,
      attemptsCount: newAttempts,
      lastAttemptDate: new Date().toISOString(),
    };

    profile.certStatuses[certId] = updatedStatus;
    this.saveUserProfile(profile);
    return updatedStatus;
  }

  // ── Bookmarks ──

  getBookmarks(): QuestionBookmark[] {
    if (!this.isBrowser()) return [];
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BOOKMARKS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  toggleBookmark(bookmark: QuestionBookmark): boolean {
    const list = this.getBookmarks();
    const existingIndex = list.findIndex((b) => b.questionId === bookmark.questionId);
    let isBookmarked = false;

    if (existingIndex >= 0) {
      list.splice(existingIndex, 1);
      isBookmarked = false;
    } else {
      list.unshift(bookmark);
      isBookmarked = true;
    }

    if (this.isBrowser()) {
      localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(list));
    }

    const profile = this.getUserProfile();
    profile.bookmarkedQuestionIds = list.map((b) => b.questionId);
    this.saveUserProfile(profile);

    return isBookmarked;
  }

  isQuestionBookmarked(questionId: string): boolean {
    const list = this.getBookmarks();
    return list.some((b) => b.questionId === questionId);
  }

  // ── Activity Log ──

  getActivityLog(): Record<string, ActivityDay> {
    if (!this.isBrowser()) return {};
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ACTIVITY);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  }

  recordActivity(score: number): void {
    if (!this.isBrowser()) return;
    const today = new Date().toISOString().split('T')[0];
    const log = this.getActivityLog();

    if (!log[today]) {
      log[today] = { date: today, count: 1, scoreAvg: score };
    } else {
      const prev = log[today];
      const newCount = prev.count + 1;
      const newAvg = Math.round((prev.scoreAvg * prev.count + score) / newCount);
      log[today] = { date: today, count: newCount, scoreAvg: newAvg };
    }

    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVITY, JSON.stringify(log));
    } catch {}
  }
}

export const db = new DatabaseRepository();
