'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { authPaywall, AuthState } from '@/lib/auth-paywall';

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>(authPaywall.getAuthState());
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isLoginWallTriggered, setIsLoginWallTriggered] = useState(false);

  useEffect(() => {
    setAuthState(authPaywall.getAuthState());
  }, []);

  const login = useCallback((email: string, name?: string) => {
    const updated = authPaywall.login(email, name);
    setAuthState(updated);
    setIsLoginModalOpen(false);
    setIsLoginWallTriggered(false);
    return updated;
  }, []);

  const logout = useCallback(() => {
    const updated = authPaywall.logout();
    setAuthState(updated);
    return updated;
  }, []);

  const openLoginModal = useCallback(() => {
    setIsLoginModalOpen(true);
  }, []);

  const closeLoginModal = useCallback(() => {
    setIsLoginModalOpen(false);
  }, []);

  const checkQuestionAccess = useCallback(
    (questionIndex: number): boolean => {
      const { allowed } = authPaywall.canAnswerQuestion(questionIndex);
      if (!allowed) {
        setIsLoginWallTriggered(true);
        setIsLoginModalOpen(true);
      }
      return allowed;
    },
    []
  );

  const checkExamAccess = useCallback(
    (examId: string): boolean => {
      const { allowed } = authPaywall.canAccessExam(examId);
      return allowed;
    },
    []
  );

  const isGuest = useMemo(() => !authState.isLoggedIn, [authState.isLoggedIn]);

  return {
    user: authState,
    isLoggedIn: authState.isLoggedIn,
    isGuest,
    isLoginModalOpen,
    isLoginWallTriggered,
    login,
    logout,
    openLoginModal,
    closeLoginModal,
    checkQuestionAccess,
    checkExamAccess,
  };
}
