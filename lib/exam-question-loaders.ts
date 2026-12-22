/**
 * lib/exam-question-loaders.ts
 *
 * Lazy per-exam question loading. Each bank is a separate chunk, fetched only when that exam opens.
 * Keep in sync with lib/exam-registry.ts and lib/exam-question-banks.ts.
 */
import type { Question } from '@/types';

const LOADERS: Record<string, () => Promise<Question[]>> = {
  'anthropic-prompt-eng': () => import('@/data/anthropic/foundational/anthropic-prompt-eng-questions.json').then((m) => m.default.questions as Question[]),
  'anthropic-claude-api': () => import('@/data/anthropic/foundational/anthropic-claude-api-questions.json').then((m) => m.default.questions as Question[]),
  'anthropic-mcp-spec': () => import('@/data/anthropic/professional/anthropic-mcp-spec-questions.json').then((m) => m.default.questions as Question[]),
  'anthropic-ai-safety': () => import('@/data/anthropic/professional/anthropic-ai-safety-questions.json').then((m) => m.default.questions as Question[]),
  'anthropic-agentic-arch': () => import('@/data/anthropic/professional/anthropic-agentic-arch-questions.json').then((m) => m.default.questions as Question[]),
  'anthropic-claude-code': () => import('@/data/anthropic/professional/anthropic-claude-code-questions.json').then((m) => m.default.questions as Question[]),
  'ai-900': () => import('@/data/microsoft/foundational/ai-900-questions.json').then((m) => m.default.questions as Question[]),
  'ai-102': () => import('@/data/microsoft/professional/ai-102-questions.json').then((m) => m.default.questions as Question[]),
  'dp-100': () => import('@/data/microsoft/professional/dp-100-questions.json').then((m) => m.default.questions as Question[]),
  'dp-600': () => import('@/data/microsoft/professional/dp-600-questions.json').then((m) => m.default.questions as Question[]),
  'ai-050': () => import('@/data/microsoft/professional/ai-050-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3002': () => import('@/data/microsoft/professional/ai-3002-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3003': () => import('@/data/microsoft/professional/ai-3003-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3004': () => import('@/data/microsoft/professional/ai-3004-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3016': () => import('@/data/microsoft/professional/ai-3016-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3017': () => import('@/data/microsoft/professional/ai-3017-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3018': () => import('@/data/microsoft/professional/ai-3018-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3019': () => import('@/data/microsoft/professional/ai-3019-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3020': () => import('@/data/microsoft/professional/ai-3020-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3021': () => import('@/data/microsoft/professional/ai-3021-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3022': () => import('@/data/microsoft/professional/ai-3022-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3023': () => import('@/data/microsoft/professional/ai-3023-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3024': () => import('@/data/microsoft/professional/ai-3024-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3025': () => import('@/data/microsoft/professional/ai-3025-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3026': () => import('@/data/microsoft/professional/ai-3026-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3027': () => import('@/data/microsoft/professional/ai-3027-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3028': () => import('@/data/microsoft/professional/ai-3028-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3029': () => import('@/data/microsoft/professional/ai-3029-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3030': () => import('@/data/microsoft/professional/ai-3030-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3031': () => import('@/data/microsoft/professional/ai-3031-questions.json').then((m) => m.default.questions as Question[]),
  'ai-3032': () => import('@/data/microsoft/professional/ai-3032-questions.json').then((m) => m.default.questions as Question[]),
  'databricks-data-engineer-assoc': () => import('@/data/databricks/foundational/databricks-data-engineer-assoc-questions.json').then((m) => m.default.questions as Question[]),
  'databricks-genai-engineer': () => import('@/data/databricks/professional/databricks-genai-engineer-questions.json').then((m) => m.default.questions as Question[]),
  'sap-s4hana-fund': () => import('@/data/sap/foundational/sap-s4hana-fund-questions.json').then((m) => m.default.questions as Question[]),
  'sap-btp-dev': () => import('@/data/sap/professional/sap-btp-dev-questions.json').then((m) => m.default.questions as Question[]),
  'salesforce-ai-assoc': () => import('@/data/salesforce/foundational/salesforce-ai-assoc-questions.json').then((m) => m.default.questions as Question[]),
  'salesforce-ai-spec': () => import('@/data/salesforce/professional/salesforce-ai-spec-questions.json').then((m) => m.default.questions as Question[]),
  'salesforce-admin': () => import('@/data/salesforce/foundational/salesforce-admin-questions.json').then((m) => m.default.questions as Question[]),
  'servicenow-csa': () => import('@/data/servicenow/foundational/servicenow-csa-questions.json').then((m) => m.default.questions as Question[]),
  'servicenow-cad': () => import('@/data/servicenow/professional/servicenow-cad-questions.json').then((m) => m.default.questions as Question[]),
  'servicenow-now-assist': () => import('@/data/servicenow/professional/servicenow-now-assist-questions.json').then((m) => m.default.questions as Question[]),
  'az-900': () => import('@/data/microsoft/foundational/az-900-questions.json').then((m) => m.default.questions as Question[]),
  'az-102': () => import('@/data/microsoft/professional/az-102-questions.json').then((m) => m.default.questions as Question[]),
  'az-204': () => import('@/data/microsoft/professional/az-204-questions.json').then((m) => m.default.questions as Question[]),
  'ab-900': () => import('@/data/microsoft/foundational/ab-900-questions.json').then((m) => m.default.questions as Question[]),
  'gh-300': () => import('@/data/microsoft/foundational/gh-300-questions.json').then((m) => m.default.questions as Question[]),
  'gh-600': () => import('@/data/microsoft/professional/gh-600-questions.json').then((m) => m.default.questions as Question[]),
  'gh-900': () => import('@/data/microsoft/professional/gh-900-questions.json').then((m) => m.default.questions as Question[]),
  'az-104': () => import('@/data/microsoft/professional/az-104-questions.json').then((m) => m.default.questions as Question[]),
  'aws-saa-c03': () => import('@/data/aws/professional/aws-saa-c03-questions.json').then((m) => m.default.questions as Question[]),
  'google-ace': () => import('@/data/google/professional/google-ace-questions.json').then((m) => m.default.questions as Question[]),
  'comptia-security-plus': () => import('@/data/comptia/foundational/comptia-security-plus-questions.json').then((m) => m.default.questions as Question[]),
};

/** Resolves to the exam's questions, or [] for an unknown id. */
export async function loadExamQuestions(id: string): Promise<Question[]> {
  const load = LOADERS[id.toLowerCase()];
  return load ? load() : [];
}
