import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata(
  'Quiz Results',
  'Your quiz results, per-exam stats and attempt history.',
  '/results',
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}