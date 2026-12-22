import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Personal, per-browser pages and API routes have nothing worth indexing.
      disallow: ['/api/', '/results', '/profile', '/plan/'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
