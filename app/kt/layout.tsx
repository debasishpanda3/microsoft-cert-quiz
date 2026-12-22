import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata(
  'Developer Knowledge Transfer',
  'Developer onboarding and architecture notes for CertQuiz.ai.',
  '/kt',
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}