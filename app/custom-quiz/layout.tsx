import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata(
  'Custom Quiz Generator',
  'Paste any study text and generate a scored practice quiz from it.',
  '/custom-quiz',
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}