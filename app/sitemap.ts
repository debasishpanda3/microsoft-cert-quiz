import type { MetadataRoute } from 'next';
import { ALL_EXAMS } from '@/lib/exam-registry';
import { SITE_URL } from '@/lib/seo';

const STATIC_PATHS = ['', '/vendors', '/learn', '/search', '/chat', '/custom-quiz', '/mindmap', '/inspire'];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    ...STATIC_PATHS.map((path) => ({
      url: `${SITE_URL}${path}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: path === '' ? 1 : 0.6,
    })),
    ...ALL_EXAMS.map((exam) => ({
      url: `${SITE_URL}/exam/${exam.id}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ];
}
