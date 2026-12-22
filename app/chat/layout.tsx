import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata(
  'AI Certification Tutor',
  'Ask the AI tutor about any certification exam and get answers drawn from the exam catalogue and question banks.',
  '/chat',
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}