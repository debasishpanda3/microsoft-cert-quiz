import Link from 'next/link';
import { BookOpen, ExternalLink } from 'lucide-react';

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

type FooterSection = Record<string, FooterLink[]>;

const footerLinks: FooterSection = {
  Quizzes: [
    { label: 'AZ-900 — Azure Fundamentals',   href: '/quiz' },
    { label: 'AB-900 — Power Platform',        href: '/ab-900-quiz' },
    { label: 'AZ-102 — Azure Administrator',   href: '/az-102-quiz' },
    { label: 'AZ-204 — Azure Developer',       href: '/az-204-quiz' },
  ],
  Learn: [
    { label: 'AZ-900 Cheatsheet', href: '/learn?tab=az-900' },
    { label: 'AB-900 Cheatsheet', href: '/learn?tab=ab-900' },
    { label: 'AZ-102 Cheatsheet', href: '/learn?tab=az-102' },
    { label: 'AZ-204 Cheatsheet', href: '/learn?tab=az-204' },
  ],
  Resources: [
    { label: 'Results Dashboard', href: '/results' },
    { label: 'MS Learn — Azure',  href: 'https://learn.microsoft.com/en-us/azure/', external: true },
    { label: 'MS Learn — Power Platform', href: 'https://learn.microsoft.com/en-us/power-platform/', external: true },
    { label: 'Exam catalog', href: 'https://learn.microsoft.com/en-us/credentials/browse/', external: true },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto max-w-6xl px-4">

        {/* top section */}
        <div className="grid gap-10 py-14 md:grid-cols-4">
          {/* brand */}
          <div>
            <Link href="/" className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
                <BookOpen className="h-4 w-4 text-white" />
              </div>
              <span className="text-base font-black tracking-tight text-[var(--foreground)]">
                CertQuiz<span className="text-blue-500">.</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[var(--muted)]">
              Free practice quizzes and cheatsheets for Microsoft Azure and Power Platform certifications.
            </p>
          </div>

          {/* link columns */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h4 className="mb-4 text-xs font-black uppercase tracking-widest text-[var(--foreground)]">
                {section}
              </h4>
              <ul className="space-y-2.5">
                {links.map(({ label, href, external }) => {
                    const isExternal = external;
                    return (
                    <li key={href}>
                      {isExternal ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-sm text-[var(--muted)] transition-colors hover:text-blue-400"
                        >
                          {label}
                          <ExternalLink className="h-3 w-3 opacity-60" />
                        </a>
                      ) : (
                        <Link
                          href={href}
                          className="text-sm text-[var(--muted)] transition-colors hover:text-blue-400"
                        >
                          {label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* divider */}
        <div className="h-px w-full bg-[var(--border)]" />

        {/* bottom bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-6 text-xs text-[var(--muted)]">
          <span>© {new Date().getFullYear()} CertQuiz. All rights reserved.</span>
          <span>Practice questions for Microsoft certification preparation — not affiliated with Microsoft.</span>
        </div>

      </div>
    </footer>
  );
}

// Made with Bob
