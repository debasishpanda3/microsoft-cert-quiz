'use client';

import Link from 'next/link';
import { useState, useRef, useEffect, memo } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Moon, Sun, ChevronDown, Search } from 'lucide-react';
import { useTheme } from '@/components/theme-provider';

interface NavItem {
  label: string;
  href: string;
  badge?: string;
  dot?: string; // tailwind color class for the dot
}

interface DropdownGroup {
  label: string;
  items: NavItem[];
}

const quizzesMenu: DropdownGroup = {
  label: 'Quizzes',
  items: [
    { label: 'AZ-900', href: '/quiz',        badge: 'Fundamentals',   dot: 'bg-blue-400' },
    { label: 'AB-900', href: '/ab-900-quiz', badge: 'Fundamentals',   dot: 'bg-purple-400' },
    { label: 'AZ-102', href: '/az-102-quiz', badge: 'Administrator',  dot: 'bg-teal-400' },
    { label: 'AZ-204', href: '/az-204-quiz', badge: 'Developer',      dot: 'bg-orange-400' },
    { label: 'Custom Quiz', href: '/custom-quiz', badge: 'Generator', dot: 'bg-pink-400' },
  ],
};

const learnMenu: DropdownGroup = {
  label: 'Learn',
  items: [
    { label: 'AZ-900 Cheatsheet', href: '/learn?tab=az-900', dot: 'bg-blue-400' },
    { label: 'AB-900 Cheatsheet', href: '/learn?tab=ab-900', dot: 'bg-purple-400' },
    { label: 'AZ-102 Cheatsheet', href: '/learn?tab=az-102', dot: 'bg-teal-400' },
    { label: 'AZ-204 Cheatsheet', href: '/learn?tab=az-204', dot: 'bg-orange-400' },
    { label: 'Topic Mindmaps',    href: '/mindmap',           badge: 'Visual',      dot: 'bg-pink-400' },
  ],
};

const Dropdown = memo(function Dropdown({ group }: { group: DropdownGroup }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function outside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', outside);
    return () => document.removeEventListener('mousedown', outside);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 text-sm font-medium text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
      >
        {group.label}
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-3 w-60 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl shadow-black/30">
          {/* top glow line */}
          <div className="h-px w-full bg-gradient-to-r from-blue-500/50 via-purple-500/40 to-transparent" />

          <div className="py-1">
            {group.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between px-4 py-2.5 text-sm transition-colors hover:bg-blue-500/8 group"
              >
                <div className="flex items-center gap-2.5">
                  {item.dot && (
                    <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${item.dot}`} />
                  )}
                  <span className="font-medium text-[var(--foreground)]">{item.label}</span>
                </div>
                {item.badge && (
                  <span className="ml-2 rounded-full bg-[var(--background)] px-2 py-0.5 text-xs font-medium text-[var(--muted)]">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Focus input when search bar opens
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    } else {
      setSearchQuery('');
    }
  }, [searchOpen]);

  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setSearchOpen(false);
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim().length >= 2) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[var(--border)] bg-[var(--surface)]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setSearchOpen(false)}>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
            <BookOpen className="h-4 w-4 text-white" />
          </div>
          <span className="text-base font-black tracking-tight text-[var(--foreground)]">
            CertQuiz<span className="text-blue-500">.</span>
          </span>
        </Link>

        {/* Inline search bar (slides in) */}
        {searchOpen ? (
          <form onSubmit={handleSearchSubmit} className="mx-4 flex flex-1 items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)] pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search concepts, questions…"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] py-2 pl-9 pr-4 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-blue-500"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              Cancel
            </button>
          </form>
        ) : (
          /* Nav */
          <nav className="flex items-center gap-6">
            <Link
              href="/"
              className="text-sm font-medium text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
            >
              Home
            </Link>

            <Dropdown group={quizzesMenu} />
            <Dropdown group={learnMenu} />

            <Link
              href="/results"
              className="text-sm font-medium text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
            >
              Results
            </Link>

            {/* search icon */}
            <button
              onClick={() => setSearchOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] transition-colors hover:border-blue-500/50 hover:bg-blue-500/8 hover:text-[var(--foreground)]"
              aria-label="Search"
            >
              <Search className="h-4 w-4" />
            </button>

            {/* theme toggle */}
            <button
              onClick={toggleTheme}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] transition-colors hover:border-blue-500/50 hover:bg-blue-500/8 hover:text-[var(--foreground)]"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            {/* CTA */}
            <Link
              href="/quiz"
              className="hidden rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-bold text-white transition-all hover:bg-blue-500 hover:-translate-y-0.5 sm:flex"
            >
              Start Quiz
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}

// Made with Bob
