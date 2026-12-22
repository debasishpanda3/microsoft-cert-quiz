import type { Metadata } from 'next';
import { examJsonLd, examMetadata, jsonLdString } from '@/lib/seo';

type Props = { params: Promise<{ examId: string }>; children: React.ReactNode };

export async function generateMetadata({ params }: { params: Promise<{ examId: string }> }): Promise<Metadata> {
  const { examId } = await params;
  return examMetadata(examId);
}

export default async function ExamLayout({ params, children }: Props) {
  const { examId } = await params;
  const jsonLd = examJsonLd(examId);
  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />}
      {children}
    </>
  );
}
