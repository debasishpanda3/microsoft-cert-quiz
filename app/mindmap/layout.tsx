import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata(
  'Topic Mind Map',
  'Explore certification topics and their practice questions as an interactive mind map.',
  '/mindmap',
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}