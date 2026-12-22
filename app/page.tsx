/**
 * app/page.tsx
 *
 * Homepage (Server Component). Top to bottom:
 *   TaglineHero     → headline + CTAs
 *   ExamBrowser     → exam search bar + one compact card grid per category
 *   AI search       → "Ask AI about any certification"
 *   SkillsWall      → skill badges
 *   DashboardShell  → personal progress dashboard
 */
import { ALL_EXAMS, type ExamCategory } from '@/lib/exam-registry';
import { QUESTION_BANKS } from '@/lib/exam-question-banks';
import { GoogleAISearch } from '@/components/search/GoogleAISearch';
import { SkillsWall } from '@/components/skills/SkillsWall';
import { DashboardShell } from '@/components/shared/DashboardShell';
import { TaglineHero } from '@/components/home/TaglineHero';
import { ExamBrowser } from '@/components/home/ExamBrowser';
import { RequestExam } from '@/components/home/RequestExam';
import { toCardData, type ExamCardData } from '@/components/home/home-data';

// Category sections, in display order
const ROWS: { title: string; categories: ExamCategory[] }[] = [
  { title: 'Anthropic Claude & MCP', categories: ['Anthropic Claude & MCP'] },
  { title: 'Azure AI & GenAI', categories: ['Azure AI & GenAI'] },
  { title: 'Azure Core & Developer', categories: ['Azure Core & Developer', 'Power Platform'] },
  { title: 'Data & Lakehouse', categories: ['Databricks & Lakehouse'] },
  { title: 'Enterprise Platforms: SAP, Salesforce & ServiceNow', categories: ['SAP Enterprise ERP', 'Salesforce CRM & AI', 'ServiceNow Cloud Platform'] },
  { title: 'GitHub & Security', categories: ['GitHub & Security'] },
  { title: 'AWS, Google Cloud & CompTIA', categories: ['AWS Cloud', 'Google Cloud', 'CompTIA & Security'] },
];

export default function Home() {
  const all: ExamCardData[] = ALL_EXAMS.map((e) => toCardData(e, QUESTION_BANKS[e.id]?.length ?? 0));

  return (
    <div className="min-h-screen bg-nf-bg text-slate-100">
      <TaglineHero examCount={all.length} startHref={all[0]?.quizHref ?? '/'} />

      {/* Exam search + category sections */}
      <div className="pb-10">
        <ExamBrowser
          sections={ROWS.map((row) => ({
            title: row.title,
            exams: all.filter((e) => (row.categories as string[]).includes(e.category)),
          }))}
        />
      </div>

      <RequestExam />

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
