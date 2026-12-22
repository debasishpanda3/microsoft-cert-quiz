'use client';

/**
 * components/layout/header.tsx
 *
 * Sticky top navigation bar (Netflix-style black gradient + red logo mark).
 * Layout, left to right:
 *   Logo → [ search form  |  nav: Home, Exams dropdown, Cheatsheets, AI Tutor, Skills Wall, Dev KT,
 *           search icon, Sign In / account link ]
 * The search form replaces the nav while open. Some links are hidden on small
 * screens (hidden sm:/md:/lg:block) to keep the bar uncluttered on mobile.
 * Also mounts the global <LoginModal />.
 */
import Link from 'next/link';
import { useState, useRef, useEffect, memo, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  ChevronDown, Search, Bot, User, Zap, Sparkles, BookOpen, Layers
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { LoginModal } from '@/components/auth/LoginModal';
import { V1_URL } from '@/lib/site-config';

interface NavItem {
  label: string;
  href: string;
  badge?: string;
  dot?: string;
}

interface DropdownGroup {
  label: string;
  items: NavItem[];
}

// Contents of the "Exams" dropdown; `dot` is the vendor colour bullet, `badge` the vendor tag
const examsMenu: DropdownGroup = {
  label: 'Exams',
  items: [
    { label: 'Claude Prompt Engineering', href: '/exam/anthropic-prompt-eng', badge: 'Anthropic', dot: 'bg-amber-400' },
    { label: 'Claude API & Tools', href: '/exam/anthropic-claude-api', badge: 'Anthropic', dot: 'bg-amber-400' },
    { label: 'Model Context Protocol (MCP)', href: '/exam/anthropic-mcp-spec', badge: 'Anthropic', dot: 'bg-amber-400' },
    { label: 'AI-102 Azure AI Engineer', href: '/exam/ai-102', badge: 'Azure AI', dot: 'bg-blue-400' },
    { label: 'AI-900 Azure AI Fundamentals', href: '/exam/ai-900', badge: 'Azure AI', dot: 'bg-blue-400' },
    { label: 'DP-600 Microsoft Fabric', href: '/exam/dp-600', badge: 'Fabric', dot: 'bg-sky-400' },
    { label: 'Databricks Data Engineer', href: '/exam/databricks-data-engineer-assoc', badge: 'Databricks', dot: 'bg-rose-400' },
    { label: 'Databricks GenAI Engineer', href: '/exam/databricks-genai-engineer', badge: 'Databricks', dot: 'bg-rose-400' },
    { label: 'SAP S/4HANA Cloud Fund', href: '/exam/sap-s4hana-fund', badge: 'SAP', dot: 'bg-sky-400' },
    { label: 'Salesforce AI Associate', href: '/exam/salesforce-ai-assoc', badge: 'Salesforce', dot: 'bg-cyan-400' },
    { label: 'ServiceNow CSA', href: '/exam/servicenow-csa', badge: 'ServiceNow', dot: 'bg-emerald-400' },
    { label: 'AZ-900 Azure Fundamentals', href: '/quiz', badge: 'Core', dot: 'bg-blue-400' },
  ],
};

// Click-to-open dropdown menu; closes on outside click or when an item is chosen
const Dropdown = memo(function Dropdown({ group }: { group: DropdownGroup }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close the panel when the user clicks anywhere outside it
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
        className="flex items-center gap-1 text-xs md:text-sm font-medium text-slate-300 transition-colors hover:text-white"
      >
        {group.label}
        <ChevronDown
          className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Floating panel: blue→cyan accent strip on top, scrollable list of items below */}
      {open && (
        <div className="absolute right-0 sm:left-0 sm:right-auto top-full z-50 mt-2.5 w-64 overflow-hidden rounded-xl border border-slate-800 bg-nf-surface shadow-2xl shadow-black/80 animate-in fade-in duration-150">
          <div className="h-0.5 w-full bg-gradient-to-r from-blue-500 via-sky-400 to-cyan-500" />
          <div className="py-1.5 max-h-[380px] overflow-y-auto divide-y divide-slate-800/40">
            {group.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between px-3.5 py-2 text-xs text-slate-300 transition-colors hover:bg-slate-800/70 hover:text-white"
              >
                <div className="flex items-center gap-2 truncate">
                  {item.dot && <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${item.dot}`} />}
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span className="ml-2 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-400 shrink-0">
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
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoggedIn, isLoginModalOpen, openLoginModal, closeLoginModal } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Focus the input when search opens; clear the query when it closes
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    } else {
      setSearchQuery('');
    }
  }, [searchOpen]);

  // Navigate to /search?q=… (minimum 2 characters)
  const handleSearchSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (searchQuery.trim().length >= 2) {
        router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
        setSearchOpen(false);
      }
    },
    [searchQuery, router]
  );

  return (
    <>
      {/* z-40 keeps the bar above page content; backdrop blur shows through the gradient */}
      <header className="sticky top-0 z-40 w-full bg-gradient-to-b from-black via-black/90 to-black/60 backdrop-blur-md">
        <div className="flex h-14 items-center justify-between px-[4%]">
          {/* Logo */}
          <Link
            href="/"
            title="CertQuiz.ai home"
            aria-label="CertQuiz.ai home"
            className="flex items-center gap-2 shrink-0"
            onClick={() => setSearchOpen(false)}
          >
            <div className="flex h-7 w-7 items-center justify-center rounded bg-brand text-white">
              <Zap className="h-4 w-4" />
            </div>
            <span className="text-lg font-black tracking-tight text-white">
              CertQuiz<span className="text-brand">.ai</span>
            </span>
          </Link>

          {/* Search form (when open) or main navigation */}
          {searchOpen ? (
            <form onSubmit={handleSearchSubmit} className="mx-4 flex flex-1 items-center gap-2 max-w-md">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 52+ certs, topics, keywords..."
                  className="w-full rounded-lg border border-blue-500/40 bg-nf-surface py-1.5 pl-9 pr-4 text-xs text-slate-100 placeholder:text-slate-500 outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                title="Close search"
                className="text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
            </form>
          ) : (
            <nav className="flex items-center gap-4 sm:gap-6">
              {/* Home — always visible; highlighted on the homepage */}
              <Link
                href="/"
                title="Go to the home page"
                aria-current={pathname === '/' ? 'page' : undefined}
                className={`text-xs sm:text-sm font-medium transition-colors ${
                  pathname === '/' ? 'text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                Home
              </Link>

              <Dropdown group={examsMenu} />

              {/* Vendor catalog — hidden below sm */}
              <Link
                href="/vendors"
                title="Browse all certification vendors"
                className="text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition-colors hidden sm:block"
              >
                Vendors
              </Link>

              {/* Cheatsheets — hidden below sm */}
              <Link
                href="/learn"
                title="Concept cheatsheets for every exam"
                className="text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition-colors hidden sm:block"
              >
                Cheatsheets
              </Link>

              {/* Inspire — founder quotes, IBM history and tech news feed */}
              <Link
                href="/inspire"
                title="Founder quotes, IBM history and tech news"
                className="text-xs sm:text-sm font-semibold text-warn hover:text-amber-300 transition-colors"
              >
                Inspire
              </Link>

              {/* AI Tutor — always visible, highlighted in sky blue */}
              <Link
                href="/chat"
                title="Ask the AI tutor about any exam"
                className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-sky-400 hover:text-sky-300 transition-colors"
              >
                <Bot className="h-3.5 w-3.5" />
                <span>AI Tutor</span>
              </Link>

              {/* Skills Wall — hidden below md */}
              <Link
                href="/profile"
                title="Your skills, XP and badges"
                className="text-xs sm:text-sm font-medium text-slate-300 hover:text-white transition-colors hidden md:block"
              >
                Skills Wall
              </Link>

              {/* Developer knowledge-transfer docs — hidden below lg */}
              <Link
                href="/kt"
                title="Developer knowledge transfer and architecture notes"
                className="text-xs sm:text-sm font-medium text-slate-400 hover:text-emerald-400 transition-colors hidden lg:block"
              >
                Dev KT
              </Link>

              {/* Switch to the frozen v1 deployment — only shown when NEXT_PUBLIC_V1_URL is set */}
              {V1_URL && (
                <a
                  href={V1_URL}
                  title="Open the original v1 UI"
                  className="hidden md:block rounded-md border border-slate-700 px-2 py-1 text-[11px] font-semibold text-slate-300 hover:border-amber-400 hover:text-amber-300 transition-colors"
                >
                  v1 UI
                </a>
              )}

              {/* Search Toggle Icon */}
              <button
                onClick={() => setSearchOpen(true)}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-800 bg-nf-surface text-slate-400 hover:text-white hover:border-slate-700 transition-colors"
                aria-label="Search"
                title="Search exams, topics and questions"
              >
                <Search className="h-3.5 w-3.5" />
              </button>

              {/* User Login / Profile */}
              {isLoggedIn ? (
                <Link
                  href="/profile"
                  aria-label={user.name ? `Profile: ${user.name}` : 'Profile'}
                  title={user.name || 'Profile'}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-blue-500/40 bg-blue-600/10 text-blue-300 hover:bg-blue-600 hover:text-white transition-all"
                >
                  <User className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <button
                  onClick={openLoginModal}
                  title="Sign in to save progress and remove the guest limit"
                  className="flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 text-xs font-semibold transition-all shadow-md shadow-blue-600/30"
                >
                  <User className="h-3.5 w-3.5" />
                  <span>Sign In</span>
                </button>
              )}
            </nav>
          )}
        </div>
      </header>

      {/* Global Login Modal */}
      <LoginModal isOpen={isLoginModalOpen} onClose={closeLoginModal} />
    </>
  );
}
