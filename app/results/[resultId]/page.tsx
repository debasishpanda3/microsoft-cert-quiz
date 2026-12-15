'use client';

/**
 * app/results/[resultId]/page.tsx
 *
 * Single result detail page (/results/[resultId]). Summary billboard (score, stats, actions),
 * weak-topics panel, then a per-question answer review (options, explanation, hint for wrong answers).
 */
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
    label: 'AB-900', quizHref: '/exam/ab-900', learnHref: '/learn?tab=ab-900',
    learnUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/power-platform-fundamentals/',
    color: 'purple',
  },
  'az-102': {
    label: 'AZ-102', quizHref: '/exam/az-102', learnHref: '/learn?tab=az-102',
    learnUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/',
    color: 'teal',
  },
  'az-204': {
    label: 'AZ-204', quizHref: '/exam/az-204', learnHref: '/learn?tab=az-204',
    learnUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/',
    color: 'orange',
  },
};

function getCertMeta(id: string) {
  return CERT_META[id] ?? {
    label: id.toUpperCase(), quizHref: '/', learnHref: '/learn',
    learnUrl: 'https://learn.microsoft.com/en-us/certifications/', color: 'blue',
  };
}

// SVG score ring
function ScoreRing({
  score, passed,
}: { score: number; passed: boolean }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="136" height="136" className="-rotate-90">
        <circle cx="68" cy="68" r={r} fill="none" strokeWidth="10" className="stroke-white/15" />
        <circle
          cx="68" cy="68" r={r} fill="none" strokeWidth="10"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          className={passed ? 'stroke-emerald-400' : 'stroke-brand'}
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-3xl font-black text-white">{score}%</div>
        <div className={`text-xs font-bold ${passed ? 'text-emerald-400' : 'text-brand-hover'}`}>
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
      className={`overflow-hidden rounded-md bg-nf-surface ring-1 ${
        answer.isCorrect ? 'ring-emerald-500/30' : 'ring-brand/40'
      }`}
    >
      {/* question header */}
      <div
        className={`flex items-center gap-3 border-l-4 px-5 py-3 ${
          answer.isCorrect
            ? 'border-emerald-400 bg-emerald-500/10'
            : 'border-brand bg-brand/10'
        }`}
      >
        {answer.isCorrect
          ? <CheckCircle className="h-5 w-5 shrink-0 text-emerald-400" />
          : <XCircle className="h-5 w-5 shrink-0 text-brand-hover" />
        }
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="text-sm font-bold text-white">Q{index + 1}</span>
          {answer.topic && (
            <span className="rounded-sm bg-white/10 px-2 py-0.5 text-xs text-slate-300">
              {answer.topic}
            </span>
          )}
          <span className={`rounded-sm px-2 py-0.5 text-xs font-bold ${
            answer.isCorrect
              ? 'bg-emerald-500/20 text-emerald-300'
              : 'bg-brand/25 text-brand-hover'
          }`}>
            {answer.isCorrect ? 'Correct' : 'Incorrect'}
          </span>
        </div>
      </div>

      {/* question text */}
      <div className="px-5 pt-4 pb-3">
        <p className="font-semibold text-white leading-relaxed">{answer.question}</p>
      </div>

      {/* answer options */}
      {options.length > 0 ? (
        <div className="px-5 pb-4 space-y-2">
          {options.map((opt, i) => {
            const isSelected = i === answer.selectedAnswer;
            const isCorrect = i === answer.correctAnswer;
            let cls = 'rounded px-4 py-2.5 text-sm ';
            if (isCorrect) {
              cls += 'bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/60';
            } else if (isSelected && !answer.isCorrect) {
              cls += 'bg-brand/15 text-brand-hover ring-1 ring-brand/60';
            } else {
              cls += 'bg-nf-line text-slate-400';
            }
            return (
              <div key={i} className={cls}>
                <div className="flex items-start gap-2">
                  <span className="shrink-0 font-bold">{String.fromCharCode(65 + i)}.</span>
                  <span>{opt}</span>
                  {isCorrect && <CheckCircle className="ml-auto h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />}
                  {isSelected && !isCorrect && <XCircle className="ml-auto h-4 w-4 shrink-0 text-brand-hover mt-0.5" />}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        // fallback for results saved before options were added
        <div className="px-5 pb-4 space-y-1 text-sm">
          <div>
            <span className="font-medium text-slate-300">Your answer: </span>
            <span className={answer.isCorrect ? 'text-emerald-400' : 'text-brand-hover'}>
              {answer.selectedAnswer >= 0 ? `Option ${answer.selectedAnswer + 1}` : 'Not answered'}
            </span>
          </div>
          {!answer.isCorrect && (
            <div>
              <span className="font-medium text-slate-300">Correct: </span>
              <span className="text-emerald-400">Option {answer.correctAnswer + 1}</span>
            </div>
          )}
        </div>
      )}

      {/* explanation */}
      <div className="mx-5 mb-4 rounded bg-black/40 ring-1 ring-white/10 px-4 py-3">
        <div className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-400">Explanation</div>
        <p className="text-sm text-slate-300 leading-relaxed">{answer.explanation}</p>
      </div>

      {/* hint panel — only for wrong answers */}
      {!answer.isCorrect && (
        <div className="mx-5 mb-4 overflow-hidden rounded ring-1 ring-amber-400/30">
          <button
            onClick={() => setHintOpen((v) => !v)}
            aria-expanded={hintOpen}
            className="w-full flex items-center justify-between px-4 py-3 bg-amber-400/10 text-left transition hover:bg-amber-400/15"
          >
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-400" />
              <span className="text-sm font-bold text-amber-300">Study Hint</span>
            </div>
            {hintOpen
              ? <ChevronUp className="h-4 w-4 text-amber-300" />
              : <ChevronDown className="h-4 w-4 text-amber-300" />
            }
          </button>
          {hintOpen && (
            <div className="animate-fade-in border-t border-amber-400/20 bg-black/40 px-4 py-3 text-sm leading-relaxed text-slate-300">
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
      <div className="flex min-h-[60vh] items-center justify-center bg-nf-bg">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-brand border-t-transparent mx-auto" />
          <p className="text-slate-400">Loading result…</p>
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
    <div className="min-h-screen bg-nf-bg px-[4%] py-8">
      <div className="mx-auto max-w-4xl">

        {/* ── summary billboard ── */}
        <div className="animate-fade-up mb-8 overflow-hidden rounded-md bg-nf-surface ring-1 ring-white/10">
          <div
            className="relative flex flex-wrap items-center gap-8 px-8 py-8 text-white"
            style={{
              background: passed
                ? 'radial-gradient(ellipse at 20% 0%, rgba(16,185,129,0.35) 0%, #181818 70%)'
                : 'radial-gradient(ellipse at 20% 0%, rgba(229,9,20,0.4) 0%, #181818 70%)',
            }}
          >
            <ScoreRing score={result.score} passed={passed} />
            <div className="flex-1 min-w-0">
              <div className="mb-1 text-sm font-medium text-slate-400">
                {new Date(result.completedAt).toLocaleDateString('en-US', {
                  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                })}
              </div>
              <h1 className="display-heading text-3xl font-black sm:text-4xl">
                {passed ? 'Well done!' : 'Keep studying!'}
              </h1>
              <p className="mt-2 max-w-lg text-slate-300">
                {passed
                  ? 'You passed the quiz. Review any wrong answers below to reinforce your knowledge.'
                  : 'You didn\'t pass this time. Use the study hints below to target your weak areas.'}
              </p>
            </div>
          </div>

          {/* stats row */}
          <div className="grid grid-cols-2 gap-px bg-white/10 sm:grid-cols-4">
            {[
              { label: 'Score', value: `${result.score}%` },
              { label: 'Correct', value: `${result.correctCount} / ${result.totalQuestions}` },
              { label: 'Time taken', value: formatTime(result.timeTaken) },
              { label: 'Wrong answers', value: String(wrongAnswers.length) },
            ].map(({ label, value }) => (
              <div key={label} className="bg-nf-surface px-5 py-4 text-center">
                <div className="text-xl font-black text-white">{value}</div>
                <div className="text-xs text-slate-400">{label}</div>
              </div>
            ))}
          </div>

          {/* action buttons */}
          <div className="flex flex-wrap gap-3 px-6 py-5">
            <Link
              href={cert.quizHref}
              className="flex items-center gap-2 rounded bg-white px-5 py-2.5 text-sm font-bold text-black transition hover:bg-white/75"
            >
              <RotateCcw className="h-4 w-4" /> Retake {cert.label}
            </Link>
            <Link
              href={cert.learnHref}
              className="flex items-center gap-2 rounded bg-slate-500/40 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-500/25"
            >
              <BookOpen className="h-4 w-4" /> Study Cheatsheet
            </Link>
            <a
              href={cert.learnUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded bg-slate-500/40 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-500/25"
            >
              MS Learn <ExternalLink className="h-4 w-4" />
            </a>
            <Link
              href="/results"
              className="flex items-center gap-2 rounded bg-slate-500/40 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-500/25"
            >
              <Home className="h-4 w-4" /> Dashboard
            </Link>
          </div>
        </div>

        {/* ── weak topics panel ── */}
        {sortedWeakTopics.length > 0 && (
          <div className="animate-fade-up mb-8 rounded-md bg-amber-400/10 p-5 ring-1 ring-amber-400/30" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="h-5 w-5 text-amber-400" />
              <h2 className="font-bold text-amber-300">Areas to Review</h2>
            </div>
            <p className="mb-4 text-sm text-slate-300">
              You missed questions in these topics. Expand the <span className="font-semibold text-white">Study Hint</span> on each wrong answer below for targeted study tips.
            </p>
            <div className="flex flex-wrap gap-2">
              {sortedWeakTopics.map(([topic, count]) => (
                <span
                  key={topic}
                  className="inline-flex items-center gap-1.5 rounded-sm bg-white/10 px-3 py-1 text-xs font-medium text-slate-200"
                >
                  {topic}
                  <span className="rounded-sm bg-brand px-1.5 py-0.5 font-bold text-white">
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
            <h2 className="text-xl font-bold text-white">Answer Review</h2>
            <div className="flex rounded bg-nf-line p-1">
              <button
                onClick={() => setFilter('all')}
                className={`rounded-sm px-4 py-1.5 text-sm font-bold transition ${
                  filter === 'all'
                    ? 'bg-white text-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                All ({result.answers.length})
              </button>
              <button
                onClick={() => setFilter('wrong')}
                className={`rounded-sm px-4 py-1.5 text-sm font-bold transition ${
                  filter === 'wrong'
                    ? 'bg-brand text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Wrong only ({wrongAnswers.length})
              </button>
            </div>
          </div>

          {visibleAnswers.length === 0 ? (
            <div className="rounded-md bg-nf-surface p-10 text-center ring-1 ring-white/10">
              <Award className="mx-auto mb-3 h-12 w-12 text-emerald-400" />
              <p className="font-semibold text-white">Perfect score! No wrong answers.</p>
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
