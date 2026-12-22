import type { Metadata } from 'next';
import { planMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ examId: string }> }): Promise<Metadata> {
  const { examId } = await params;
  return planMetadata(examId);
}

export default function PlanLayout({ children }: { children: React.ReactNode }) {
  return children;
}
