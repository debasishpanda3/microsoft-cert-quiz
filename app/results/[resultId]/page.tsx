'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle, XCircle, Clock, Award, Home, RotateCcw,
  Lightbulb, BookOpen, ChevronDown, ChevronUp, ExternalLink,
} from 'lucide-react';
import { QuizResult, QuestionAnswer } from '@/types';
import { getQuizResultById } from '@/lib/storage';
import { formatTime } from '@/lib/utils';

// ─── helpers ─────────────────────────────────────────────────────────────────

const CERT_META: Record<string, {
  label: string; quizHref: string; learnHref: string; learnUrl: string; color: string;
}> = {
  'az-900': {
    label: 'AZ-900', quizHref: '/quiz', learnHref: '/learn?tab=az-900',
    learnUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/',
    color: 'blue',
  },
  'ab-900': {
    label: 'AB-900', quizHref: '/ab-900-quiz', learnHref: '/learn?tab=ab-900',
    learnUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/power-platform-fundamentals/',
    color: 'purple',
  },
  'az-102': {
    label: 'AZ-102', quizHref: '/az-102-quiz', learnHref: '/learn?tab=az-102',
    learnUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/',
    color: 'teal',
  },
  'az-204': {
    label: 'AZ-204', quizHref: '/az-204-quiz', learnHref: '/learn?tab=az-204',
    learnUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/',
    color: 'orange',
  },
};

const COLOR_RING: Record<string, string> = {
  blue: 'stroke-blue-500',
  purple: 'stroke-purple-500',
  teal: 'stroke-teal-500',
  orange: 'stroke-orange-500',
};

const COLOR_BTN: Record<string, string> = {
  blue: 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600',
  purple: 'bg-purple-600 hover:bg-purple-700 dark:bg-purple-700 dark:hover:bg-purple-600',
  teal: 'bg-teal-600 hover:bg-teal-700 dark:bg-teal-700 dark:hover:bg-teal-600',
  orange: 'bg-orange-500 hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-500',
};

function getCertMeta(id: string) {
  return CERT_META[id] ?? {
    label: id.toUpperCase(), quizHref: '/', learnHref: '/learn',
    learnUrl: 'https://learn.microsoft.com/en-us/certifications/', color: 'blue',
  };
}

// SVG score ring
function ScoreRing({
  score, passed, color,
}: { score: number; passed: boolean; color: string }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="136" height="136" className="-rotate-90">
        <circle cx="68" cy="68" r={r} fill="none" strokeWidth="10" className="stroke-gray-100 dark:stroke-gray-700" />
        <circle
          cx="68" cy="68" r={r} fill="none" strokeWidth="10"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          className={COLOR_RING[color] ?? 'stroke-blue-500'}
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">{score}%</div>
        <div className={`text-xs font-semibold ${passed ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
          {passed ? 'PASSED' : 'FAILED'}
        </div>
      </div>
    </div>
  );
}

// hint generator based on topic
function buildHint(answer: QuestionAnswer): string {
  const topic = answer.topic ?? '';
  if (topic.toLowerCase().includes('cloud concept') || topic.toLowerCase().includes('cloud computing')) {
    return `Review the core cloud computing concepts: IaaS, PaaS, SaaS, the Shared Responsibility Model, and cloud deployment models (Public, Private, Hybrid). Pay attention to the differences between CapEx and OpEx.`;
  }
  if (topic.toLowerCase().includes('architect') || topic.toLowerCase().includes('infrastructure')) {
    return `Revisit Azure's global infrastructure: Regions, Availability Zones, Region Pairs, Resource Groups, Subscriptions, Management Groups, and Azure Resource Manager.`;
  }
  if (topic.toLowerCase().includes('network') || topic.toLowerCase().includes('vnet')) {
    return `Review Azure networking: VNets, NSGs, subnets, VNet peering, VPN Gateway, ExpressRoute, Azure Firewall, Private Endpoints, and Load Balancer vs Application Gateway.`;
  }
  if (topic.toLowerCase().includes('storage')) {
    return `Study Azure Storage tiers (Hot, Cool, Cold, Archive), redundancy options (LRS, ZRS, GRS, GZRS), Shared Access Signatures, and Azure Files vs Blob vs Queue.`;
  }
  if (topic.toLowerCase().includes('security') || topic.toLowerCase().includes('identity')) {
    return `Focus on Microsoft Entra ID, RBAC roles (Owner/Contributor/Reader), MFA, Zero Trust principles, Azure Key Vault, Defender for Cloud, and Managed Identities.`;
  }
  if (topic.toLowerCase().includes('cost') || topic.toLowerCase().includes('sla') || topic.toLowerCase().includes('pricing')) {
    return `Review the Azure Pricing Calculator, TCO Calculator, Reservations, Hybrid Benefit, Spot VMs, and how composite SLAs are calculated across services.`;
  }
  if (topic.toLowerCase().includes('monitor') || topic.toLowerCase().includes('governance')) {
    return `Study Azure Monitor, Log Analytics, Activity Log, Azure Policy, resource tags, locks, and the difference between Azure Advisor and Defender for Cloud.`;
  }
  if (topic.toLowerCase().includes('compute')) {
    return `Revisit VM types, Availability Sets vs Zones, VM Scale Sets autoscale rules, Azure App Service plans, Azure Functions triggers, and container services (ACI, AKS).`;
  }
  if (topic.toLowerCase().includes('power platform') || topic.toLowerCase().includes('power bi') || topic.toLowerCase().includes('power apps') || topic.toLowerCase().includes('power automate')) {
    return `Review the Power Platform pillars: Power BI (reports/dashboards/DAX), Power Apps (Canvas vs Model-Driven), Power Automate (Cloud/Desktop/BPF flows), and the role of Dataverse and connectors.`;
  }
  if (topic.toLowerCase().includes('dataverse')) {
    return `Focus on Dataverse tables, columns, relationships (1:N, N:N), security roles, business rules, environments, and how Dataverse differs from traditional databases.`;
  }
  if (topic.toLowerCase().includes('copilot') || topic.toLowerCase().includes('ai builder') || topic.toLowerCase().includes('virtual agent')) {
    return `Study Microsoft Copilot Studio topics, trigger phrases, entities, and channel publishing. For AI Builder, understand the available model types: form processing, object detection, prediction, and sentiment analysis.`;
  }
  if (topic.toLowerCase().includes('admin') || topic.toLowerCase().includes('licensing') || topic.toLowerCase().includes('dlp')) {
    return `Review Power Platform environments (Default, Sandbox, Production), DLP policies (Business/Non-Business/Blocked connector groups), security roles in Dataverse, and license tiers (Per User, Per App, Microsoft 365 seeded).`;
  }
  if (topic.toLowerCase().includes('function')) {
    return `Review Azure Functions hosting plans (Consumption, Premium, Dedicated), trigger types, input/output bindings, and Durable Functions patterns (Chaining, Fan-out, Async HTTP API).`;
  }
  if (topic.toLowerCase().includes('app service') || topic.toLowerCase().includes('container')) {
    return `Study App Service plans, deployment slots (zero-downtime swap), VNet Integration, App Settings vs Connection Strings, and container options (ACI vs AKS vs Container Apps).`;
  }
  if (topic.toLowerCase().includes('cosmos')) {
    return `Focus on Cosmos DB APIs, partition keys (choose high cardinality), Request Units (RU/s), consistency levels (Strong → Eventual), and the Change Feed feature.`;
  }
  if (topic.toLowerCase().includes('messaging') || topic.toLowerCase().includes('event')) {
    return `Distinguish between Storage Queue (simple, 64 KB), Service Bus Queue (enterprise, FIFO, dead-letter), Service Bus Topics (fan-out), Event Grid (event routing), and Event Hub (high-throughput streaming).`;
  }
  if (topic.toLowerCase().includes('api management') || topic.toLowerCase().includes('api design')) {
    return `Review APIM policies (rate-limit, validate-jwt, cache-lookup, set-header), REST status codes (200/201/204/400/401/403/404), and the difference between API versions and revisions.`;
  }
  if (topic.toLowerCase().includes('authentication') || topic.toLowerCase().includes('authorization') || topic.toLowerCase().includes('msal')) {
    return `Study OAuth 2.0 flows: Authorization Code + PKCE for SPAs, Client Credentials for daemons, and On-Behalf-Of for API chaining. Understand MSAL, Managed Identities, and App Registrations.`;
  }
  if (topic.toLowerCase().includes('cach')) {
    return `Review Azure Cache for Redis data types (Hash, List, Set, Sorted Set), caching patterns (Cache-Aside, Write-Through), TTL settings, and connection string configuration.`;
  }
  // fallback
  return `Re-read the explanation above carefully, then use the MS Learn link to study the "${topic}" topic in depth before retaking the quiz.`;
}

// ─── answer card ─────────────────────────────────────────────────────────────

function AnswerCard({ answer, index }: { answer: QuestionAnswer; index: number }) {
  const [hintOpen, setHintOpen] = useState(false);
  const options: string[] = answer.options ?? [];
  const hint = buildHint(answer);

  return (
    <div
      className={`rounded-xl border-2 overflow-hidden ${
        answer.isCorrect
          ? 'border-green-200 dark:border-green-800'
          : 'border-red-200 dark:border-red-800'
      }`}
    >
      {/* question header */}
      <div
        className={`px-5 py-3 flex items-center gap-3 ${
          answer.isCorrect
            ? 'bg-green-50 dark:bg-green-900/20'
            : 'bg-red-50 dark:bg-red-900/20'
        }`}
      >
        {answer.isCorrect
          ? <CheckCircle className="h-5 w-5 shrink-0 text-green-600 dark:text-green-400" />
          : <XCircle className="h-5 w-5 shrink-0 text-red-500 dark:text-red-400" />
        }
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Q{index + 1}</span>
          {answer.topic && (
            <span className="rounded-full bg-gray-200 dark:bg-gray-700 px-2 py-0.5 text-xs text-gray-600 dark:text-gray-400">
              {answer.topic}
            </span>
          )}
          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
            answer.isCorrect
              ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
              : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
          }`}>
            {answer.isCorrect ? 'Correct' : 'Incorrect'}
          </span>
        </div>
      </div>

      {/* question text */}
      <div className="px-5 pt-4 pb-3">
        <p className="font-medium text-gray-900 dark:text-gray-100 leading-relaxed">{answer.question}</p>
      </div>

      {/* answer options */}
      {options.length > 0 ? (
        <div className="px-5 pb-4 space-y-2">
          {options.map((opt, i) => {
            const isSelected = i === answer.selectedAnswer;
            const isCorrect = i === answer.correctAnswer;
            let cls = 'rounded-lg border-2 px-4 py-2.5 text-sm ';
            if (isCorrect) {
              cls += 'border-green-400 dark:border-green-600 bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300';
            } else if (isSelected && !answer.isCorrect) {
              cls += 'border-red-400 dark:border-red-600 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400';
            } else {
              cls += 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400';
            }
            return (
              <div key={i} className={cls}>
                <div className="flex items-start gap-2">
                  <span className="shrink-0 font-semibold">{String.fromCharCode(65 + i)}.</span>
                  <span>{opt}</span>
                  {isCorrect && <CheckCircle className="ml-auto h-4 w-4 shrink-0 text-green-600 dark:text-green-400 mt-0.5" />}
                  {isSelected && !isCorrect && <XCircle className="ml-auto h-4 w-4 shrink-0 text-red-500 dark:text-red-400 mt-0.5" />}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        // fallback for results saved before options were added
        <div className="px-5 pb-4 space-y-1 text-sm">
          <div>
            <span className="font-medium text-gray-700 dark:text-gray-300">Your answer: </span>
            <span className={answer.isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}>
              {answer.selectedAnswer >= 0 ? `Option ${answer.selectedAnswer + 1}` : 'Not answered'}
            </span>
          </div>
          {!answer.isCorrect && (
            <div>
              <span className="font-medium text-gray-700 dark:text-gray-300">Correct: </span>
              <span className="text-green-600 dark:text-green-400">Option {answer.correctAnswer + 1}</span>
            </div>
          )}
        </div>
      )}

      {/* explanation */}
      <div className="mx-5 mb-4 rounded-lg bg-gray-50 dark:bg-gray-900/40 border dark:border-gray-700 px-4 py-3">
        <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Explanation</div>
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{answer.explanation}</p>
      </div>

      {/* hint panel — only for wrong answers */}
      {!answer.isCorrect && (
        <div className="mx-5 mb-4 rounded-lg border border-amber-200 dark:border-amber-800 overflow-hidden">
          <button
            onClick={() => setHintOpen((v) => !v)}
            className="w-full flex items-center justify-between px-4 py-3 bg-amber-50 dark:bg-amber-900/20 text-left"
          >
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-500 dark:text-amber-400" />
              <span className="text-sm font-semibold text-amber-700 dark:text-amber-400">Study Hint</span>
            </div>
            {hintOpen
              ? <ChevronUp className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              : <ChevronDown className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            }
          </button>
          {hintOpen && (
            <div className="px-4 py-3 bg-white dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 leading-relaxed border-t border-amber-200 dark:border-amber-800">
              <p>{hint}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── page ─────────────────────────────────────────────────────────────────────

export default function ResultDetailPage({ params }: { params: { resultId: string } }) {
  const router = useRouter();
  const [result, setResult] = useState<QuizResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'wrong'>('all');

  useEffect(() => {
    const data = getQuizResultById(params.resultId);
    if (!data) { router.push('/results'); return; }
    setResult(data);
    setIsLoading(false);
  }, [params.resultId, router]);

  if (isLoading || !result) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mx-auto" />
          <p className="text-gray-600 dark:text-gray-400">Loading result…</p>
        </div>
      </div>
    );
  }

  const passed = result.score >= 70;
  const cert = getCertMeta(result.certificationId);
  const wrongAnswers = result.answers.filter((a) => !a.isCorrect);
  const visibleAnswers = filter === 'wrong' ? wrongAnswers : result.answers;

  // topic accuracy summary for wrong answers
  const weakTopics: Record<string, number> = {};
  wrongAnswers.forEach((a) => {
    const t = a.topic ?? 'General';
    weakTopics[t] = (weakTopics[t] ?? 0) + 1;
  });
  const sortedWeakTopics = Object.entries(weakTopics).sort((a, b) => b[1] - a[1]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-4xl">

        {/* ── summary card ── */}
        <div className="mb-8 overflow-hidden rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg">
          <div className={`px-8 py-6 flex flex-wrap items-center gap-8 ${
            passed
              ? 'bg-gradient-to-r from-green-500 to-green-600'
              : 'bg-gradient-to-r from-red-500 to-orange-500'
          } text-white`}>
            <ScoreRing score={result.score} passed={passed} color={cert.color} />
            <div className="flex-1 min-w-0">
              <div className="mb-1 text-sm font-medium opacity-80">
                {new Date(result.completedAt).toLocaleDateString('en-US', {
                  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                })}
              </div>
              <h1 className="text-2xl font-bold">
                {passed ? '🎉 Well done!' : '📖 Keep studying!'}
              </h1>
              <p className="mt-1 opacity-90">
                {passed
                  ? 'You passed the quiz. Review any wrong answers below to reinforce your knowledge.'
                  : 'You didn\'t pass this time. Use the study hints below to target your weak areas.'}
              </p>
            </div>
          </div>

          {/* stats row */}
          <div className="grid grid-cols-2 gap-px bg-gray-100 dark:bg-gray-700 sm:grid-cols-4">
            {[
              { label: 'Score', value: `${result.score}%` },
              { label: 'Correct', value: `${result.correctCount} / ${result.totalQuestions}` },
              { label: 'Time taken', value: formatTime(result.timeTaken) },
              { label: 'Wrong answers', value: String(wrongAnswers.length) },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white dark:bg-gray-800 px-5 py-4 text-center">
                <div className="text-xl font-bold text-gray-900 dark:text-gray-100">{value}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">{label}</div>
              </div>
            ))}
          </div>

          {/* action buttons */}
          <div className="flex flex-wrap gap-3 px-6 py-5">
            <Link
              href={cert.quizHref}
              className={`flex items-center gap-2 rounded-lg px-5 py-2.5 font-medium text-white transition-colors ${COLOR_BTN[cert.color]}`}
            >
              <RotateCcw className="h-4 w-4" /> Retake {cert.label}
            </Link>
            <Link
              href={cert.learnHref}
              className="flex items-center gap-2 rounded-lg border dark:border-gray-600 bg-white dark:bg-gray-800 px-5 py-2.5 font-medium text-gray-700 dark:text-gray-300 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              <BookOpen className="h-4 w-4" /> Study Cheatsheet
            </Link>
            <a
              href={cert.learnUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-lg border dark:border-gray-600 bg-white dark:bg-gray-800 px-5 py-2.5 font-medium text-gray-700 dark:text-gray-300 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              MS Learn <ExternalLink className="h-4 w-4" />
            </a>
            <Link
              href="/results"
              className="flex items-center gap-2 rounded-lg border dark:border-gray-600 bg-white dark:bg-gray-800 px-5 py-2.5 font-medium text-gray-700 dark:text-gray-300 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              <Home className="h-4 w-4" /> Dashboard
            </Link>
          </div>
        </div>

        {/* ── weak topics panel ── */}
        {sortedWeakTopics.length > 0 && (
          <div className="mb-8 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/10 p-5">
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="h-5 w-5 text-amber-500 dark:text-amber-400" />
              <h2 className="font-bold text-amber-800 dark:text-amber-300">Areas to Review</h2>
            </div>
            <p className="text-sm text-amber-700 dark:text-amber-400 mb-4">
              You missed questions in these topics. Expand the <span className="font-semibold">Study Hint</span> on each wrong answer below for targeted study tips.
            </p>
            <div className="flex flex-wrap gap-2">
              {sortedWeakTopics.map(([topic, count]) => (
                <span
                  key={topic}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 dark:bg-amber-900/30 px-3 py-1 text-xs font-medium text-amber-800 dark:text-amber-300"
                >
                  {topic}
                  <span className="rounded-full bg-amber-200 dark:bg-amber-800 px-1.5 py-0.5 text-amber-900 dark:text-amber-200">
                    {count} missed
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ── answer review ── */}
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Answer Review</h2>
            <div className="flex rounded-lg border dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-1">
              <button
                onClick={() => setFilter('all')}
                className={`rounded-md px-4 py-1.5 text-sm font-medium transition-all ${
                  filter === 'all'
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                All ({result.answers.length})
              </button>
              <button
                onClick={() => setFilter('wrong')}
                className={`rounded-md px-4 py-1.5 text-sm font-medium transition-all ${
                  filter === 'wrong'
                    ? 'bg-white dark:bg-gray-700 text-red-600 dark:text-red-400 shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                Wrong only ({wrongAnswers.length})
              </button>
            </div>
          </div>

          {visibleAnswers.length === 0 ? (
            <div className="rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 p-10 text-center">
              <Award className="mx-auto mb-3 h-12 w-12 text-green-500 dark:text-green-400" />
              <p className="font-semibold text-gray-900 dark:text-gray-100">Perfect score! No wrong answers.</p>
            </div>
          ) : (
            <div className="space-y-5">
              {visibleAnswers.map((answer, i) => (
                <AnswerCard
                  key={answer.questionId}
                  answer={answer}
                  index={filter === 'wrong' ? result.answers.indexOf(answer) : i}
                />
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

// Made with Bob
