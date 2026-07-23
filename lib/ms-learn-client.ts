/**
 * lib/ms-learn-client.ts
 *
 * SERVER-ONLY — do NOT import this from a Client Component.
 *
 * Fetches live module data from the public Microsoft Learn Catalog API and
 * normalises each module into a shape that is a structural superset of KBEntry,
 * making it usable wherever a KBEntry / ArticleResult is expected.
 *
 * The fetch is cached for 24 hours by Next.js (revalidate: 86400).
 * On any network or parse error the function returns [] — never throws.
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export interface MSLearnModule {
  /** Prefixed with "ms-learn-" so callers can distinguish from local KB entries */
  id: string;
  title: string;
  /** Uppercase cert label, e.g. "AZ-900" */
  cert: string;
  /** Top-level topic derived from the module's first role or product tag */
  topic: string;
  /** Short description from the API summary field */
  summary: string;
  /** Same as summary — detail is shown expanded; API gives us one description */
  detail: string;
  /** Canonical MS Learn URL for this module */
  learnUrl: string;
  /** Internal quiz route for the associated cert */
  quizHref: string;
  /** Keywords for search scoring */
  tags: string[];
  /** Estimated duration in minutes (0 if not provided by API) */
  durationInMinutes: number;
  /** Discriminator so consumers can identify live modules */
  type: 'ms-learn-module';
}

// ─── Cert configuration ───────────────────────────────────────────────────────

/**
 * Add a new cert here to extend coverage — no other file needs to change.
 * `products` and `roles` are passed as query params to the Catalog API.
 */
interface CertConfig {
  products: string;
  roles?: string;
  certLabel: string;
  quizHref: string;
}

export const CERT_CONFIG: Record<string, CertConfig> = {
  'az-900': {
    products: 'azure',
    roles: 'student',
    certLabel: 'AZ-900',
    quizHref: '/quiz',
  },
  'ab-900': {
    products: 'power-platform',
    certLabel: 'AB-900',
    quizHref: '/ab-900-quiz',
  },
  'az-102': {
    products: 'azure',
    roles: 'administrator',
    certLabel: 'AZ-102',
    quizHref: '/az-102-quiz',
  },
  'az-204': {
    products: 'azure',
    roles: 'developer',
    certLabel: 'AZ-204',
    quizHref: '/az-204-quiz',
  },
  'gh-300': {
    products: 'github',
    roles: 'developer',
    certLabel: 'GH-300',
    quizHref: '/gh-300-quiz',
  },
  'gh-600': {
    products: 'github',
    certLabel: 'GH-600',
    quizHref: '/gh-600-quiz',
  },
  'gh-900': {
    products: 'github',
    roles: 'administrator',
    certLabel: 'GH-900',
    quizHref: '/gh-900-quiz',
  },
};

// ─── Raw API shape (partial) ──────────────────────────────────────────────────

interface RawModule {
  uid: string;
  title: string;
  summary?: string;
  url: string;
  products?: string[];
  roles?: string[];
  duration_in_minutes?: number;
  units?: string[];
}

interface CatalogResponse {
  modules?: RawModule[];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const CATALOG_BASE = 'https://learn.microsoft.com/api/catalog';

function buildUrl(cfg: CertConfig): string {
  const params = new URLSearchParams({ locale: 'en-us', products: cfg.products });
  if (cfg.roles) params.set('roles', cfg.roles);
  return `${CATALOG_BASE}?${params.toString()}`;
}

function normalise(raw: RawModule, cfg: CertConfig): MSLearnModule {
  const summary = raw.summary?.trim() || raw.title;
  const topic =
    (raw.roles?.[0] ?? raw.products?.[0] ?? 'General')
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    id: `ms-learn-${raw.uid}`,
    title: raw.title,
    cert: cfg.certLabel,
    topic,
    summary,
    detail: summary,
    learnUrl: raw.url.startsWith('http')
      ? raw.url
      : `https://learn.microsoft.com${raw.url}`,
    quizHref: cfg.quizHref,
    tags: [
      ...(raw.products ?? []),
      ...(raw.roles ?? []),
      cfg.certLabel.toLowerCase(),
      'ms learn',
      'module',
    ],
    durationInMinutes: raw.duration_in_minutes ?? 0,
    type: 'ms-learn-module',
  };
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Fetch MS Learn modules for one cert (by certId key e.g. "az-900")
 * or for all certs when certId is omitted.
 *
 * Cached by Next.js for 24 hours via fetch revalidation.
 * Returns [] on any error — never throws.
 */
export async function fetchLearnModules(certId?: string): Promise<MSLearnModule[]> {
  const configs = certId
    ? CERT_CONFIG[certId]
      ? { [certId]: CERT_CONFIG[certId] }
      : {}
    : CERT_CONFIG;

  const results: MSLearnModule[] = [];

  for (const [, cfg] of Object.entries(configs)) {
    try {
      const url = buildUrl(cfg);
      const res = await fetch(url, { next: { revalidate: 86400 } });

      if (!res.ok) {
        console.warn(`[ms-learn] fetch failed for ${cfg.certLabel}: HTTP ${res.status}`);
        continue;
      }

      const json: CatalogResponse = await res.json();
      const modules = json.modules ?? [];

      for (const raw of modules) {
        results.push(normalise(raw, cfg));
      }
    } catch (err) {
      console.warn(`[ms-learn] error fetching ${cfg.certLabel}:`, err);
    }
  }

  return results;
}
