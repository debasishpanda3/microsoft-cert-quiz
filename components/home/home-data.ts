import { CDN_ASSETS } from '@/lib/cdn-assets';
import type { ExamMeta } from '@/lib/exam-registry';

/** Slim, serializable exam shape passed from the server page to client components. */
export interface ExamCardData {
  id: string;
  code: string;
  title: string;
  description: string;
  category: string;
  level: string;
  topics: string[];
  durationMinutes: number;
  questionCount: number;
  accentHex: string;
  quizHref: string;
  learnHref: string;
}

export function toCardData(exam: ExamMeta): ExamCardData {
  return {
    id: exam.id,
    code: exam.code,
    title: exam.title,
    description: exam.description,
    category: exam.category,
    level: exam.level,
    topics: exam.topics,
    durationMinutes: exam.durationMinutes,
    questionCount: exam.questions.length,
    accentHex: exam.accentHex,
    quizHref: exam.quizHref,
    learnHref: exam.learnHref,
  };
}

export const HOME_IMAGES: readonly string[] = [
  CDN_ASSETS.posters.heroNeuralNetwork,
  CDN_ASSETS.posters.cloudDatacenter,
  CDN_ASSETS.posters.aiCircuitMatrix,
  CDN_ASSETS.posters.cyberGridAbstract,
  'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
];

/** Deterministic backdrop image per exam so cards stay stable between renders. */
export function imageFor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return HOME_IMAGES[hash % HOME_IMAGES.length];
}
