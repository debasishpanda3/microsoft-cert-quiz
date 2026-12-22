import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata(
  'Search Exams and Questions',
  'Search every certification exam, practice question and Microsoft Learn module in one place.',
  '/search',
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}