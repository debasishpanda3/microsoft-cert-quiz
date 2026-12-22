/**
 * lib/seo.ts
 *
 * Shared SEO helpers: the canonical site URL and the metadata / JSON-LD builders used by the
 * route layouts, sitemap.ts and robots.ts. Pure functions, no React.
 *
 * NEXT_PUBLIC_SITE_URL sets the public origin (e.g. https://certquiz.ai). Without it we fall back
 * to localhost, which is fine for development but should be set in production.
 */
import type { Metadata } from 'next';
import { getExamById } from '@/lib/exam-registry';

export const SITE_NAME = 'CertQuiz.ai';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').trim().replace(/\/+$/, '');

/** Per-page metadata for a static route; the root layout's title template appends the site name. */
export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: 'website' },
    twitter: { title, description },
  };
}

/** Metadata for /exam/[examId]; unknown ids get noindex so error pages stay out of search results. */
export function examMetadata(examId: string): Metadata {
  const exam = getExamById(examId);
  if (!exam) return { title: 'Exam not found', robots: { index: false, follow: false } };
  const title = `${exam.code} Practice Questions`;
  const description = `Free ${exam.code} (${exam.title}) practice quiz. ${exam.description} Topics: ${exam.topics.join(', ')}.`;
  return {
    ...pageMetadata(title, description, `/exam/${exam.id}`),
    keywords: [exam.code, exam.title, `${exam.code} practice test`, `${exam.code} questions`, ...exam.topics],
  };
}

/** Metadata for /plan/[examId]. */
export function planMetadata(examId: string): Metadata {
  const exam = getExamById(examId);
  if (!exam) return { title: 'Exam not found', robots: { index: false, follow: false } };
  return pageMetadata(
    `${exam.code} Study Plan`,
    `Set your ${exam.code} exam date and weekly study hours to get a countdown and a week-by-week roadmap of ${exam.topics.length} topics.`,
    `/plan/${exam.id}`,
  );
}

/** schema.org JSON-LD for the whole site (WebSite) — rendered once in the root layout. */
export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    description: 'Practice questions, study plans and an AI tutor for cloud and AI certifications.',
  };
}

/** schema.org JSON-LD for one exam page (Course). */
export function examJsonLd(examId: string) {
  const exam = getExamById(examId);
  if (!exam) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: `${exam.code} — ${exam.title}`,
    description: exam.description,
    url: `${SITE_URL}/exam/${exam.id}`,
    provider: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
  };
}

/** Escape "<" so JSON-LD can never close its own <script> tag. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
