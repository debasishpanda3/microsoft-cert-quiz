import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata(
  'Certification Cheatsheets',
  'Searchable concept cheatsheets for Azure, AWS, Google Cloud, Anthropic, Databricks, SAP, Salesforce and ServiceNow certifications.',
  '/learn',
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}