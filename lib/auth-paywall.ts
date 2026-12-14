/**
 * lib/auth-paywall.ts
 *
 * Clean Architecture Auth & Paywall Domain Service.
 * Implements:
 * - User Authentication state & login management
 * - 5-Question Login Wall for guests
 * - 1-Exam Free tier limit
 * - $499 Lifetime Access Pass activation & verification
 */

import { db, UserProfile } from './db/database';

export interface AuthState {
  isLoggedIn: boolean;
  userId?: string;
  email?: string;
  name?: string;
  avatar?: string;
  plan: 'guest' | 'free' | 'lifetime';
  hasLifetimeAccess: boolean;
  unlockedExamIds: string[];
  totalQuestionsAnswered: number;
}

const AUTH_STORAGE_KEY = 'certquiz_auth_state';

const DEFAULT_AUTH_STATE: AuthState = {
  isLoggedIn: false,
  plan: 'guest',
  hasLifetimeAccess: false,
  unlockedExamIds: [],
  totalQuestionsAnswered: 0,
};

class AuthPaywallService {
  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  }

  getAuthState(): AuthState {
    if (!this.isBrowser()) return DEFAULT_AUTH_STATE;
    try {
      const data = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!data) return DEFAULT_AUTH_STATE;
      return JSON.parse(data);
    } catch {
      return DEFAULT_AUTH_STATE;
    }
  }

  saveAuthState(state: AuthState): void {
    if (!this.isBrowser()) return;
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Failed to save auth state', e);
    }
  }

  login(email: string, name?: string): AuthState {
    const current = this.getAuthState();
    const displayName = name || email.split('@')[0];
    const newState: AuthState = {
      ...current,
      isLoggedIn: true,
      userId: `user_${Date.now()}`,
      email,
      name: displayName,
      avatar: '👨‍💻',
      plan: current.hasLifetimeAccess ? 'lifetime' : 'free',
    };
    this.saveAuthState(newState);

    // Sync with User Profile
    db.updateProfile({
      name: displayName,
      email,
    });

    return newState;
  }

  logout(): AuthState {
    const newState: AuthState = {
      ...DEFAULT_AUTH_STATE,
      hasLifetimeAccess: false,
    };
    this.saveAuthState(newState);
    return newState;
  }

  activateLifetimeAccess(): AuthState {
    const current = this.getAuthState();
    const newState: AuthState = {
      ...current,
      isLoggedIn: true,
      plan: 'lifetime',
      hasLifetimeAccess: true,
      name: current.name || 'Pro Engineer',
      email: current.email || 'pro.engineer@cloud.dev',
    };
    this.saveAuthState(newState);

    // Add lifetime achievement badge
    const profile = db.getUserProfile();
    const currentBadgeIds = new Set(profile.badges.map((b) => b.id));
    if (!currentBadgeIds.has('lifetime_member')) {
      profile.badges.push({
        id: 'lifetime_member',
        title: 'Lifetime Member',
        description: 'Unlocked $499 Lifetime Access to all 38 certifications and AI Tutor',
        icon: '👑',
        category: 'mastery',
        unlockedAt: new Date().toISOString(),
      });
      db.saveUserProfile(profile);
    }

    return newState;
  }

  // ── Access Checks ──

  /**
   * Check if user can answer the question at `questionIndex` (0-based).
   * Rule: Guests (unauthenticated) can only answer up to 5 questions (index 0 to 4).
   */
  canAnswerQuestion(questionIndex: number): { allowed: boolean; reason?: 'login_required' } {
    const auth = this.getAuthState();
    if (auth.isLoggedIn || auth.hasLifetimeAccess) {
      return { allowed: true };
    }

    // 5-question limit for guests
    if (questionIndex >= 5) {
      return { allowed: false, reason: 'login_required' };
    }

    return { allowed: true };
  }

  /**
   * Check if user has access to start an exam.
   * Rule:
   * - Lifetime Access has access to all 38 exams.
   * - Logged-in free tier has access to 1 free exam of their choice.
   * - Subsequent exams require $499 Lifetime Access.
   */
  canAccessExam(examId: string): { allowed: boolean; reason?: 'paywall_required' | 'login_required' } {
    const auth = this.getAuthState();

    if (auth.hasLifetimeAccess) {
      return { allowed: true };
    }

    if (!auth.isLoggedIn) {
      // Guests can try any exam preview (up to 5 questions)
      return { allowed: true };
    }

    // Logged in free user: allow if it's their 1st chosen exam or already unlocked
    if (auth.unlockedExamIds.length === 0) {
      // Automatically unlock this 1st exam for free!
      auth.unlockedExamIds = [examId];
      this.saveAuthState(auth);
      return { allowed: true };
    }

    if (auth.unlockedExamIds.includes(examId)) {
      return { allowed: true };
    }

    // Attempting a second exam on free plan triggers 1-exam paywall
    return { allowed: false, reason: 'paywall_required' };
  }
}

export const authPaywall = new AuthPaywallService();
