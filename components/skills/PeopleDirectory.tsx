/**
 * components/skills/PeopleDirectory.tsx
 *
 * "People" view of the Skills Wall: a searchable, filterable directory of the (dummy) 1,222
 * Bhubaneswar employees from lib/talent-data.ts, so a teammate can be found by skill,
 * experience and availability and then contacted on Slack.
 *
 * Layout, top to bottom:
 *   summary stats → track chips → search + experience / availability / free-only filters →
 *   result count → paged grid of person cards (Slack button + copy handle)
 *
 * Only PAGE_SIZE cards are rendered at a time ("Show more" adds another page) so the
 * 1,222-record list stays fast.
 */

'use client';

import { useMemo, useState } from 'react';
import { Briefcase, Check, Clock, Copy, MapPin, MessageSquare, Search, Users } from 'lucide-react';
import {
  AVAILABILITY_LABEL,
  DEFAULT_LOCATION,
  EMPLOYEES,
  EXPERIENCE_LEVELS,
  TALENT_TOTAL,
  TALENT_TRACKS,
  type Availability,
  type Employee,
  type ExperienceLevel,
  type TalentTrack,
} from '@/lib/talent-data';
import { SLACK_TEAM_ID } from '@/lib/site-config';

const PAGE_SIZE = 24;

/** Dot + text colour per availability state (uses theme tokens from globals.css) */
const AVAILABILITY_STYLE: Record<Availability, { dot: string; text: string }> = {
  available: { dot: 'bg-success', text: 'text-success' },
  partial: { dot: 'bg-warn', text: 'text-warn' },
  busy: { dot: 'bg-brand', text: 'text-brand-hover' },
  leave: { dot: 'bg-slate-500', text: 'text-slate-400' },
};

export function PeopleDirectory() {
  const [track, setTrack] = useState<TalentTrack | 'All'>('All');
  const [level, setLevel] = useState<ExperienceLevel | 'All'>('All');
  const [availability, setAvailability] = useState<Availability | 'All'>('All');
  const [freeOnly, setFreeOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState(PAGE_SIZE);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const e of EMPLOYEES) c[e.track] = (c[e.track] ?? 0) + 1;
    return c;
  }, []);
  const freeNow = useMemo(() => EMPLOYEES.filter((e) => e.availability === 'available').length, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EMPLOYEES.filter((e) => {
      if (track !== 'All' && e.track !== track) return false;
      if (level !== 'All' && e.level !== level) return false;
      if (availability !== 'All' && e.availability !== availability) return false;
      if (freeOnly && e.availability !== 'available' && e.availability !== 'partial') return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.role.toLowerCase().includes(q) ||
        e.slackHandle.includes(q) ||
        e.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [track, level, availability, freeOnly, query]);

  // Any filter change returns to the first page
  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setVisible(PAGE_SIZE);
  };

  return (
    <div className="w-full">
      {/* Summary stats */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Stat label="Employees" value={TALENT_TOTAL.toLocaleString()} />
        <Stat label="SAP" value={`${Math.round(((counts.SAP ?? 0) / TALENT_TOTAL) * 100)}%`} />
        <Stat label="Available now" value={freeNow.toLocaleString()} accent="text-success" />
        <span className="flex items-center gap-1.5 text-xs text-slate-400">
          <MapPin className="h-3.5 w-3.5 text-ibm-light" /> IBM {DEFAULT_LOCATION}
        </span>
        <span className="ml-auto rounded-full border border-nf-line px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Sample data
        </span>
      </div>

      {/* Track chips */}
      <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto pb-1">
        <Chip active={track === 'All'} onClick={() => reset(setTrack)('All')}>
          All tracks
        </Chip>
        {TALENT_TRACKS.map((t) => (
          <Chip key={t} active={track === t} onClick={() => reset(setTrack)(t)}>
            {t} <span className="opacity-60">{counts[t]}</span>
          </Chip>
        ))}
      </div>

      {/* Search + filters */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => reset(setQuery)(e.target.value)}
            placeholder="Search name, skill, role, Slack handle..."
            aria-label="Search employees"
            className="w-full rounded-lg border border-nf-line bg-nf-bg py-1.5 pl-8 pr-3 text-xs text-slate-200 placeholder:text-slate-500 outline-none focus:border-ibm"
          />
        </div>
        <Select
          label="Experience"
          value={level}
          onChange={reset(setLevel)}
          options={[['All', 'Any experience'], ...EXPERIENCE_LEVELS.map((l) => [l, l] as [string, string])]}
        />
        <Select
          label="Availability"
          value={availability}
          onChange={reset(setAvailability)}
          options={[['All', 'Any availability'], ...(Object.keys(AVAILABILITY_LABEL) as Availability[]).map((a) => [a, AVAILABILITY_LABEL[a]] as [string, string])]}
        />
        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={freeOnly}
            onChange={(e) => reset(setFreeOnly)(e.target.checked)}
            className="h-3.5 w-3.5 accent-[var(--ibm-blue)]"
          />
          Reachable now (available or partly)
        </label>
      </div>

      <p className="mb-3 text-xs text-slate-400" aria-live="polite">
        <Users className="mr-1 inline h-3.5 w-3.5" />
        {results.length.toLocaleString()} {results.length === 1 ? 'person' : 'people'}
      </p>

      {results.length === 0 ? (
        <div className="rounded-xl border border-nf-line bg-nf-surface p-8 text-center text-sm text-slate-400">
          No one matches these filters. Try removing a filter or searching a different skill.
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {results.slice(0, visible).map((e) => (
              <PersonCard key={e.id} person={e} />
            ))}
          </div>
          {visible < results.length && (
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="rounded-lg border border-nf-line-strong bg-nf-surface px-5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-ibm hover:text-white"
              >
                Show more ({(results.length - visible).toLocaleString()} left)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function PersonCard({ person }: { person: Employee }) {
  const [copied, setCopied] = useState(false);
  const style = AVAILABILITY_STYLE[person.availability];
  const reachable = person.availability === 'available' || person.availability === 'partial';

  // Deep link opens the Slack app on that person; needs NEXT_PUBLIC_SLACK_TEAM_ID
  const slackHref = SLACK_TEAM_ID ? `slack://user?team=${SLACK_TEAM_ID}&id=${person.slackId}` : '';

  const copyHandle = async () => {
    try {
      await navigator.clipboard.writeText(`@${person.slackHandle}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked — the handle is still visible on the card */
    }
  };

  return (
    <article className="flex flex-col justify-between rounded-xl border border-nf-line bg-nf-surface p-4 transition-colors hover:border-ibm/60">
      <div>
        <div className="mb-2 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-white">{person.name}</h3>
            <p className="truncate text-[11px] text-slate-400">
              {person.role} · {person.id}
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-ibm/40 bg-ibm/10 px-2 py-0.5 text-[10px] font-bold text-ibm-light">
            {person.track}
          </span>
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-300">
          <span className="flex items-center gap-1">
            <Briefcase className="h-3 w-3 text-slate-500" />
            {person.level} · {person.years} {person.years === 1 ? 'yr' : 'yrs'}
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3 text-slate-500" />
            {person.location}
          </span>
        </div>

        <div className="mb-3 flex flex-wrap gap-1.5">
          {person.skills.map((s) => (
            <span key={s} className="rounded-md border border-nf-line bg-nf-bg px-2 py-0.5 text-[10px] font-medium text-slate-300">
              {s}
            </span>
          ))}
        </div>

        <p className={`mb-3 flex items-center gap-1.5 text-[11px] font-semibold ${style.text}`}>
          <span className={`h-2 w-2 rounded-full ${style.dot}`} />
          {AVAILABILITY_LABEL[person.availability]}
          {person.freeInWeeks > 0 && (
            <span className="flex items-center gap-1 font-normal text-slate-400">
              <Clock className="h-3 w-3" /> free in ~{person.freeInWeeks} {person.freeInWeeks === 1 ? 'week' : 'weeks'}
            </span>
          )}
        </p>
      </div>

      <div className="flex items-center gap-2 border-t border-nf-line pt-3">
        {slackHref ? (
          <a
            href={slackHref}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-ibm py-1.5 text-xs font-bold text-white transition-colors hover:bg-ibm-hover"
          >
            <MessageSquare className="h-3 w-3" /> Message on Slack
          </a>
        ) : (
          <span className="flex-1 truncate rounded-lg bg-nf-bg px-2.5 py-1.5 text-xs font-medium text-slate-300">
            @{person.slackHandle}
          </span>
        )}
        <button
          type="button"
          onClick={copyHandle}
          aria-label={`Copy Slack handle @${person.slackHandle}`}
          title={reachable ? 'Copy Slack handle' : 'Copy Slack handle (currently not reachable)'}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-nf-line-strong text-slate-300 transition-colors hover:border-ibm hover:text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>
    </article>
  );
}

function Stat({ label, value, accent = 'text-ibm-light' }: { label: string; value: string; accent?: string }) {
  return (
    <div className="rounded-xl border border-nf-line bg-nf-bg px-4 py-2 text-center">
      <div className={`text-lg font-black ${accent}`}>{value}</div>
      <div className="text-[11px] text-slate-400">{label}</div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
        active
          ? 'bg-ibm text-white'
          : 'border border-nf-line bg-nf-bg text-slate-400 hover:border-nf-line-strong hover:text-slate-200'
      }`}
    >
      {children}
    </button>
  );
}

function Select<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T | 'All';
  onChange: (v: T | 'All') => void;
  options: [string, string][];
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value as T | 'All')}
      className="rounded-lg border border-nf-line bg-nf-bg px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-ibm"
    >
      {options.map(([v, text]) => (
        <option key={v} value={v}>
          {text}
        </option>
      ))}
    </select>
  );
}
