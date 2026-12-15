'use client';

/**
 * components/auth/LoginModal.tsx
 *
 * Sign-in modal. Layers top to bottom: ambient glow, close button, header, value perks,
 * one-click login, and an email/name form login.
 */
import React, { useState, useCallback } from 'react';
import { X, Sparkles, CheckCircle2, ShieldCheck, Mail, ArrowRight, User } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleDemoLogin = useCallback(() => {
    login('developer@cloudcert.ai', 'Alex Developer');
    onClose();
  }, [login, onClose]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!email.trim() || !email.includes('@')) {
        setError('Please enter a valid email address');
        return;
      }
      login(email.trim(), name.trim() || email.split('@')[0]);
      onClose();
    },
    [email, name, login, onClose]
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-blue-500/30 bg-nf-surface p-6 sm:p-8 shadow-2xl shadow-blue-950/50"
        role="dialog"
        aria-modal="true"
      >
        {/* Glow ambient */}
        <div className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400 mb-3">
            <Sparkles className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Unlock Full Certification Access
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Sign in to access 38+ Anthropic, Azure & Google AI exams and AI Tutor
          </p>
        </div>

        {/* Value Perks */}
        <div className="space-y-2 mb-6 rounded-xl bg-slate-900/60 border border-slate-800/80 p-3 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>Unlimited practice questions on all 38 certifications</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0" />
            <span>AI Copilot Tutor & dynamic explanation generator</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-blue-400 shrink-0" />
            <span>Skill analytics, performance history & bookmarking</span>
          </div>
        </div>

        {/* Quick 1-Click Login */}
        <button
          onClick={handleDemoLogin}
          type="button"
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 hover:from-blue-500 hover:to-cyan-500 active:scale-[0.99] transition-all mb-4"
        >
          <Sparkles className="h-4 w-4" />
          <span>1-Click Instant Demo Login</span>
          <ArrowRight className="h-4 w-4 ml-auto" />
        </button>

        <div className="relative flex items-center justify-center my-4">
          <div className="border-t border-slate-800 w-full" />
          <span className="bg-nf-surface px-3 text-[11px] uppercase tracking-wider text-slate-500 shrink-0">
            Or sign in with email
          </span>
          <div className="border-t border-slate-800 w-full" />
        </div>

        {/* Form Login */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Your Name</label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Jane Developer"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-900/90 pl-9 pr-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="email"
                placeholder="developer@company.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                className="w-full rounded-xl border border-slate-800 bg-slate-900/90 pl-9 pr-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <button
            type="submit"
            className="w-full rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-700/80 hover:text-white transition-colors"
          >
            Continue with Email
          </button>
        </form>

        <p className="mt-4 text-center text-[11px] text-slate-500 flex items-center justify-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
          No credit card required. Demo simulated authentication.
        </p>
      </div>
    </div>
  );
}
