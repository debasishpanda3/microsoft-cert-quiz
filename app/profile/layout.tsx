import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata(
  'Your Profile',
  'Your XP, badges, streaks and certifications in progress.',
  '/profile',
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}