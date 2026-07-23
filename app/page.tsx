import Link from 'next/link';
import {
  ArrowRight, BookOpen, Award, Clock, GraduationCap,
  CheckCircle, Zap, BarChart2, Target, ChevronRight,
  Shield, Code2, Settings, Layers, GitBranch, Lock, Server,
} from 'lucide-react';

// ─── Data ─────────────────────────────────────────────────────────────────────

const certifications = [
  {
    code: 'AZ-900',
    level: 'Fundamentals',
    title: 'Microsoft Azure Fundamentals',
    description: 'Master cloud concepts, Azure architecture, core services, security, and pricing. The ideal starting point for your Azure journey.',
    questions: 20,
    topics: ['Cloud Concepts', 'Azure Architecture', 'Security & Identity', 'Cost Management'],
    quizHref: '/quiz',
    learnHref: '/learn?tab=az-900',
    icon: <Layers className="h-6 w-6" />,
    accent: 'blue',
    accentHex: '#3b82f6',
    border: 'border-blue-500/20 hover:border-blue-500/50',
    iconBg: 'bg-blue-500/10 text-blue-400',
    badge: 'bg-blue-500/10 text-blue-400',
    btnPrimary: 'bg-blue-600 hover:bg-blue-500 text-white',
    glow: 'hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.4)]',
  },
  {
    code: 'AB-900',
    level: 'Fundamentals',
    title: 'Microsoft Power Platform Fundamentals',
    description: 'Understand Power BI, Power Apps, Power Automate, Dataverse, and Copilot Studio. Build low-code solutions confidently.',
    questions: 20,
    topics: ['Power Apps', 'Power Automate', 'Power BI', 'Dataverse'],
    quizHref: '/ab-900-quiz',
    learnHref: '/learn?tab=ab-900',
    icon: <Zap className="h-6 w-6" />,
    accent: 'purple',
    accentHex: '#8b5cf6',
    border: 'border-purple-500/20 hover:border-purple-500/50',
    iconBg: 'bg-purple-500/10 text-purple-400',
    badge: 'bg-purple-500/10 text-purple-400',
    btnPrimary: 'bg-purple-600 hover:bg-purple-500 text-white',
    glow: 'hover:shadow-[0_0_30px_-5px_rgba(139,92,246,0.4)]',
  },
  {
    code: 'AZ-102',
    level: 'Associate · Administrator',
    title: 'Microsoft Azure Administrator',
    description: 'Implement and manage Azure infrastructure — identity, networking, storage, compute, monitoring, and governance at enterprise scale.',
    questions: 20,
    topics: ['Virtual Networking', 'Storage', 'Compute & VMs', 'Identity & Governance'],
    quizHref: '/az-102-quiz',
    learnHref: '/learn?tab=az-102',
    icon: <Settings className="h-6 w-6" />,
    accent: 'teal',
    accentHex: '#14b8a6',
    border: 'border-teal-500/20 hover:border-teal-500/50',
    iconBg: 'bg-teal-500/10 text-teal-400',
    badge: 'bg-teal-500/10 text-teal-400',
    btnPrimary: 'bg-teal-600 hover:bg-teal-500 text-white',
    glow: 'hover:shadow-[0_0_30px_-5px_rgba(20,184,166,0.4)]',
  },
  {
    code: 'AZ-204',
    level: 'Associate · Developer',
    title: 'Developing Solutions for Microsoft Azure',
    description: 'Design, build, test, and maintain Azure cloud applications — Azure Functions, App Service, Cosmos DB, messaging, and security.',
    questions: 20,
    topics: ['Azure Functions', 'App Service', 'Cosmos DB', 'Messaging & Auth'],
    quizHref: '/az-204-quiz',
    learnHref: '/learn?tab=az-204',
    icon: <Code2 className="h-6 w-6" />,
    accent: 'orange',
    accentHex: '#f97316',
    border: 'border-orange-500/20 hover:border-orange-500/50',
    iconBg: 'bg-orange-500/10 text-orange-400',
    badge: 'bg-orange-500/10 text-orange-400',
    btnPrimary: 'bg-orange-500 hover:bg-orange-400 text-white',
    glow: 'hover:shadow-[0_0_30px_-5px_rgba(249,115,22,0.4)]',
  },
  {
    code: 'GH-300',
    level: 'Fundamentals · Copilot',
    title: 'GitHub Copilot Fundamentals',
    description: 'Understand AI-powered development with GitHub Copilot — inline suggestions, Copilot Chat, prompt engineering, responsible AI, and licensing.',
    questions: 20,
    topics: ['Copilot Suggestions', 'Prompt Engineering', 'Copilot Chat', 'Responsible AI'],
    quizHref: '/gh-300-quiz',
    learnHref: '/learn?tab=gh-300',
    icon: <GitBranch className="h-6 w-6" />,
    accent: 'indigo',
    accentHex: '#6366f1',
    border: 'border-indigo-500/20 hover:border-indigo-500/50',
    iconBg: 'bg-indigo-500/10 text-indigo-400',
    badge: 'bg-indigo-500/10 text-indigo-400',
    btnPrimary: 'bg-indigo-600 hover:bg-indigo-500 text-white',
    glow: 'hover:shadow-[0_0_30px_-5px_rgba(99,102,241,0.4)]',
  },
  {
    code: 'GH-600',
    level: 'Associate · Security',
    title: 'GitHub Advanced Security',
    description: 'Secure repositories with code scanning, secret scanning, Dependabot, push protection, and GitHub Actions security best practices.',
    questions: 20,
    topics: ['Code Scanning', 'Secret Scanning', 'Dependabot', 'Actions Security'],
    quizHref: '/gh-600-quiz',
    learnHref: '/learn?tab=gh-600',
    icon: <Lock className="h-6 w-6" />,
    accent: 'red',
    accentHex: '#ef4444',
    border: 'border-red-500/20 hover:border-red-500/50',
    iconBg: 'bg-red-500/10 text-red-400',
    badge: 'bg-red-500/10 text-red-400',
    btnPrimary: 'bg-red-600 hover:bg-red-500 text-white',
    glow: 'hover:shadow-[0_0_30px_-5px_rgba(239,68,68,0.4)]',
  },
  {
    code: 'GH-900',
    level: 'Associate · Administration',
    title: 'GitHub Administration',
    description: 'Master GitHub Actions workflows, Codespaces, Packages, Projects, releases, and enterprise repository management at scale.',
    questions: 20,
    topics: ['GitHub Actions', 'Codespaces', 'Packages & Releases', 'Projects & Planning'],
    quizHref: '/gh-900-quiz',
    learnHref: '/learn?tab=gh-900',
    icon: <Server className="h-6 w-6" />,
    accent: 'emerald',
    accentHex: '#10b981',
    border: 'border-emerald-500/20 hover:border-emerald-500/50',
    iconBg: 'bg-emerald-500/10 text-emerald-400',
    badge: 'bg-emerald-500/10 text-emerald-400',
    btnPrimary: 'bg-emerald-600 hover:bg-emerald-500 text-white',
    glow: 'hover:shadow-[0_0_30px_-5px_rgba(16,185,129,0.4)]',
  },
];

const stats = [
  { icon: <BookOpen className="h-5 w-5" />, value: '140+', label: 'Practice Questions' },
  { icon: <Award className="h-5 w-5" />, value: '7', label: 'Certifications' },
  { icon: <GraduationCap className="h-5 w-5" />, value: '7', label: 'Exam Cheatsheets' },
  { icon: <BarChart2 className="h-5 w-5" />, value: '100%', label: 'Free to Use' },
];

const features = [
  {
    icon: <Target className="h-6 w-6" />,
    title: 'Topic-Targeted Practice',
    desc: 'Questions grouped by exam domain so you can drill precisely into the areas you need most.',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
  },
  {
    icon: <BarChart2 className="h-6 w-6" />,
    title: 'Performance Dashboard',
    desc: 'Track scores over time, see topic accuracy bars, and identify weak areas across every exam you take.',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
  },
  {
    icon: <BookOpen className="h-6 w-6" />,
    title: 'Exam Cheatsheets',
    desc: 'Concise quick-reference sheets for every exam with MS Learn links for deeper study.',
    color: 'text-teal-400',
    bg: 'bg-teal-500/10',
  },
  {
    icon: <Zap className="h-6 w-6" />,
    title: 'Instant Feedback',
    desc: 'See the correct answer, explanation, and a study hint after every wrong answer — learn as you go.',
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
  },
];

const steps = [
  {
    n: '01',
    title: 'Study the Cheatsheet',
    desc: 'Get up to speed fast with our concise cheatsheets covering all exam domains and key terms.',
  },
  {
    n: '02',
    title: 'Take the Practice Quiz',
    desc: 'Answer 20 scenario-based questions that mirror the real exam format and difficulty.',
  },
  {
    n: '03',
    title: 'Review & Improve',
    desc: 'Get instant explanations, study hints for wrong answers, and track your progress over time.',
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">

      {/* ══════════════════════ HERO ══════════════════════ */}
      <section className="hero-bg relative overflow-hidden px-4 pb-24 pt-20 md:pt-28">
        {/* Background grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03] dark:opacity-[0.05]"
          style={{
            backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        <div className="relative mx-auto max-w-5xl text-center">
          {/* eyebrow */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-blue-400">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-blue-400" />
            Microsoft Azure & Power Platform
          </div>

          {/* headline */}
          <h1 className="display-heading mb-6 text-5xl text-[var(--foreground)] md:text-7xl lg:text-8xl">
            Ace Your{' '}
            <span className="gradient-text">Microsoft</span>
            <br />
            Certification.
          </h1>

          {/* subheadline */}
          <p className="mx-auto mb-10 max-w-2xl text-base text-[var(--muted)] md:text-lg">
            Practice with exam-grade questions, study curated cheatsheets, and track your progress — all in one platform built for serious learners.
          </p>

          {/* CTA row */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/quiz"
              className="group inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-base font-bold text-white shadow-lg shadow-blue-600/25 transition-all duration-200 hover:bg-blue-500 hover:shadow-blue-500/30 hover:-translate-y-0.5"
            >
              Start for Free
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/learn"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-7 py-3.5 text-base font-semibold text-[var(--foreground)] transition-all duration-200 hover:border-blue-500/50 hover:bg-blue-500/5 hover:-translate-y-0.5"
            >
              <BookOpen className="h-4 w-4" />
              View Cheatsheets
            </Link>
          </div>

          {/* trust strip */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-[var(--muted)]">
            {['No account needed', 'Completely free', 'Instant results', 'Study hints included'].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════ STATS BAR ══════════════════════ */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-5xl grid-cols-2 divide-x divide-[var(--border)] md:grid-cols-4">
          {stats.map(({ icon, value, label }) => (
            <div key={label} className="flex flex-col items-center gap-1 px-6 py-7">
              <div className="mb-1 text-blue-400">{icon}</div>
              <div className="text-2xl font-black tracking-tight text-[var(--foreground)]">{value}</div>
              <div className="text-xs font-medium text-[var(--muted)]">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════ CERTIFICATION TRACKS ══════════════════════ */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-5xl">
          {/* heading */}
          <div className="mb-12">
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-blue-400">Practice Tracks</p>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-3xl font-black tracking-tight text-[var(--foreground)] md:text-4xl">
                Choose your certification
              </h2>
              <Link
                href="/results"
                className="flex items-center gap-1 text-sm font-semibold text-[var(--muted)] transition-colors hover:text-blue-400"
              >
                View my results <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* certification grid */}
          <div className="grid gap-5 md:grid-cols-2">
            {certifications.map((cert) => (
              <div
                key={cert.code}
                className={`card-lift group relative overflow-hidden rounded-2xl border bg-[var(--surface)] transition-all duration-300 ${cert.border} ${cert.glow}`}
              >
                {/* top bar accent line */}
                <div
                  className="absolute left-0 right-0 top-0 h-[2px]"
                  style={{ background: `linear-gradient(90deg, ${cert.accentHex}80, transparent)` }}
                />

                <div className="p-6">
                  {/* header row */}
                  <div className="mb-4 flex items-start justify-between">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${cert.iconBg}`}>
                      {cert.icon}
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${cert.badge}`}>
                      {cert.level}
                    </span>
                  </div>

                  {/* title */}
                  <div className="mb-1 text-2xl font-black tracking-tight text-[var(--foreground)]">
                    {cert.code}
                  </div>
                  <div className="mb-3 text-sm font-medium text-[var(--muted)]">{cert.title}</div>

                  {/* description */}
                  <p className="mb-5 text-sm leading-relaxed text-[var(--muted)]">{cert.description}</p>

                  {/* topic tags */}
                  <div className="mb-6 flex flex-wrap gap-2">
                    {cert.topics.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-[var(--border)] bg-[var(--background)] px-2.5 py-1 text-xs font-medium text-[var(--muted)]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  {/* meta row */}
                  <div className="mb-5 flex items-center gap-4 text-xs text-[var(--muted)]">
                    <span className="flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5" />
                      {cert.questions} questions
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      ~20 min
                    </span>
                    <span className="flex items-center gap-1">
                      <Target className="h-3.5 w-3.5" />
                      Pass at 700/1000
                    </span>
                  </div>

                  {/* action row */}
                  <div className="flex gap-3">
                    <Link
                      href={cert.quizHref}
                      className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-all duration-200 hover:-translate-y-0.5 ${cert.btnPrimary}`}
                    >
                      Start Quiz
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={cert.learnHref}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] transition-all duration-200 hover:border-blue-500/40 hover:bg-blue-500/5 hover:-translate-y-0.5"
                    >
                      <GraduationCap className="h-3.5 w-3.5" />
                      Cheatsheet
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* divider */}
      <div className="section-line mx-auto max-w-5xl" />

      {/* ══════════════════════ FEATURES ══════════════════════ */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-purple-400">Why it works</p>
            <h2 className="text-3xl font-black tracking-tight text-[var(--foreground)] md:text-4xl">
              Everything you need to pass
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon, title, desc, color, bg }) => (
              <div
                key={title}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-all duration-200 hover:border-blue-500/30 hover:-translate-y-1"
              >
                <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${bg} ${color}`}>
                  {icon}
                </div>
                <h3 className="mb-2 text-base font-bold text-[var(--foreground)]">{title}</h3>
                <p className="text-sm leading-relaxed text-[var(--muted)]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* divider */}
      <div className="section-line mx-auto max-w-5xl" />

      {/* ══════════════════════ HOW IT WORKS ══════════════════════ */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-14 text-center">
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-teal-400">Simple process</p>
            <h2 className="text-3xl font-black tracking-tight text-[var(--foreground)] md:text-4xl">
              From zero to certified
            </h2>
          </div>

          <div className="relative grid gap-8 md:grid-cols-3">
            {/* connector line (desktop) */}
            <div className="pointer-events-none absolute left-0 right-0 top-9 hidden h-px bg-gradient-to-r from-transparent via-[var(--border)] to-transparent md:block" />

            {steps.map(({ n, title, desc }) => (
              <div key={n} className="relative text-center">
                {/* number circle */}
                <div className="relative mx-auto mb-5 flex h-[72px] w-[72px] items-center justify-center">
                  <div className="absolute inset-0 rounded-full border border-[var(--border)] bg-[var(--surface)]" />
                  <div className="absolute inset-[3px] rounded-full bg-gradient-to-br from-blue-600/20 to-purple-600/20" />
                  <span className="relative text-xl font-black tracking-tighter text-[var(--foreground)]">{n}</span>
                </div>
                <h3 className="mb-2 text-lg font-black text-[var(--foreground)]">{title}</h3>
                <p className="text-sm leading-relaxed text-[var(--muted)]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════ CTA BANNER ══════════════════════ */}
      <section className="px-4 pb-24">
        <div className="mx-auto max-w-5xl">
          <div className="border-shimmer relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600/10 via-purple-600/8 to-teal-600/8 p-1">
            <div className="rounded-[22px] bg-[var(--surface)] px-8 py-14 text-center md:px-16">
              {/* glow orb */}
              <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 h-48 w-96 rounded-full bg-blue-600/15 blur-3xl" />

              <p className="mb-3 text-xs font-bold uppercase tracking-widest text-blue-400">Ready to begin?</p>
              <h2 className="display-heading mb-4 text-4xl text-[var(--foreground)] md:text-5xl">
                Your certification starts{' '}
                <span className="gradient-text">today.</span>
              </h2>
              <p className="mx-auto mb-8 max-w-xl text-[var(--muted)]">
                Join thousands of learners preparing for Microsoft Azure and Power Platform certifications. Free, fast, and built for results.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/quiz"
                  className="group inline-flex items-center gap-2 rounded-xl bg-blue-600 px-8 py-4 text-base font-bold text-white shadow-lg shadow-blue-600/25 transition-all hover:bg-blue-500 hover:-translate-y-0.5"
                >
                  Start AZ-900 Now
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/results"
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] px-8 py-4 text-base font-semibold text-[var(--foreground)] transition-all hover:border-blue-500/50 hover:bg-blue-500/5 hover:-translate-y-0.5"
                >
                  <BarChart2 className="h-4 w-4" />
                  View Dashboard
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
