import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata(
  'AZ-900 Practice Quiz',
  'Practice questions for the Microsoft Azure Fundamentals AZ-900 certification.',
  '/quiz',
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}