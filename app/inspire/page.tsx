/**
 * app/inspire/page.tsx
 *
 * Inspire page (/inspire) — a swipeable, reels-style feed of founder quotes,
 * IBM history and live AI/tech headlines to keep learners motivated between quizzes.
 * All UI lives in components/inspire/.
 */

import type { Metadata } from 'next';
import { InspireFeed } from '@/components/inspire/InspireFeed';

export const metadata: Metadata = {
  title: 'Inspire | CertQuiz.ai',
  description: 'Quotes from tech founders, IBM history and the latest AI news — a quick daily dose of motivation.',
};

export default function InspirePage() {
  return <InspireFeed />;
}
