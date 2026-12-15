/**
 * app/page.tsx
 *
 * Homepage — a Netflix-style browse experience (Server Component).
 * Top to bottom:
 *   IntroSplash     → animated intro overlay (first visit, and on logo click)
 *   TaglineHero     → "Ace All Your Certifications." headline + CTAs
 *   ContentRows     → horizontally scrolling carousels (Trending, Quick Sessions, per-category)
 *   AI search       → "Ask AI about any certification"
 *   SkillsWall      → skill badges
 *   DashboardShell  → personal progress dashboard
 */
import { ALL_EXAMS, type ExamCategory } from '@/lib/exam-registry';
import { GoogleAISearch } from '@/components/search/GoogleAISearch';
import { SkillsWall } from '@/components/skills/SkillsWall';
import { DashboardShell } from '@/components/shared/DashboardShell';
import { TaglineHero } from '@/components/home/TaglineHero';
import { ContentRow } from '@/components/home/ContentRow';
import { toCardData, type ExamCardData } from '@/components/home/home-data';
import { IntroSplash } from '@/components/home/IntroSplash';

// Category carousels shown below "Trending Now" / "Quick Sessions", in display order
const ROWS: { title: string; categories: ExamCategory[] }[] = [
  { title: 'Anthropic Claude & MCP', categories: ['Anthropic Claude & MCP'] },
  { title: 'Azure AI & GenAI', categories: ['Azure AI & GenAI'] },
  { title: 'Azure Core & Developer', categories: ['Azure Core & Developer', 'Power Platform'] },
  { title: 'Data & Lakehouse', categories: ['Databricks & Lakehouse'] },
  { title: 'Enterprise Platforms: SAP, Salesforce & ServiceNow', categories: ['SAP Enterprise ERP', 'Salesforce CRM & AI', 'ServiceNow Cloud Platform'] },
  { title: 'GitHub & Security', categories: ['GitHub & Security'] },
];

export default function Home() {
  const all: ExamCardData[] = ALL_EXAMS.map(toCardData);

  // One standout title per category for the "Trending Now" row.
  const seen = new Set<string>();
  const trending = all.filter((e) => {
    if (seen.has(e.category)) return false;
    seen.add(e.category);
    return true;
  });

  // "Quick Sessions": the 12 shortest exams by duration
  const quick = [...all].sort((a, b) => a.durationMinutes - b.durationMinutes).slice(0, 12);

  return (
    <div className="min-h-screen bg-nf-bg text-slate-100">
      <IntroSplash exams={trending.slice(0, 8).map(({ code, title, accentHex }) => ({ code, title, accentHex }))} />
      <TaglineHero examCount={all.length} startHref={all[0]?.quizHref ?? '/'} />

      {/* Exam rows */}
      <div className="relative z-20 space-y-2 pb-12">
        <ContentRow title="Trending Now" exams={trending} />
        <ContentRow title="Quick Sessions" exams={quick} />
        {ROWS.map((row) => (
          <ContentRow
            key={row.title}
            title={row.title}
            exams={all.filter((e) => (row.categories as string[]).includes(e.category))}
          />
        ))}
      </div>

      {/* AI search band — alternating #181818 / #141414 backgrounds separate the sections below */}
      <section className="border-t border-white/10 bg-nf-surface px-[4%] py-10">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-4 text-center text-xl font-bold text-white">Ask AI about any certification</h2>
          <GoogleAISearch />
        </div>
      </section>

      {/* Skills wall band */}
      <section className="border-t border-white/10 bg-nf-bg px-[4%] py-10">
        <div className="mx-auto max-w-6xl">
          <SkillsWall />
        </div>
      </section>

      {/* Progress dashboard band */}
      <section className="border-t border-white/10 bg-nf-surface px-[4%] py-10">
        <div className="mx-auto max-w-6xl">
          <DashboardShell />
        </div>
      </section>
    </div>
  );
}
