/**
 * lib/talent-data.ts
 *
 * DUMMY employee directory for the Skills Wall "People" view (1,222 employees, IBM Bhubaneswar).
 * Generated from a fixed seed, so the data is identical on the server and the client and on
 * every reload. None of these people are real — names are random first/last-name pairs.
 *
 * Mix (exact, see TRACK_COUNTS):
 *   70%  SAP                                   855
 *   30%  Microsoft, Salesforce, SAP SuccessFactors, ServiceNow, Power Platform AI   367
 *
 * To plug in real data later, replace buildTalent() with a fetch that returns Employee[].
 * Slack: each record has a `slackHandle` and `slackId`; set NEXT_PUBLIC_SLACK_WORKSPACE_URL
 * (see lib/site-config.ts) to turn the handle into a profile link.
 */

export type TalentTrack =
  | 'SAP'
  | 'Microsoft'
  | 'Salesforce'
  | 'SAP SuccessFactors'
  | 'ServiceNow'
  | 'Power Platform AI';

export type ExperienceLevel = 'Junior' | 'Mid' | 'Senior' | 'Lead';
export type Availability = 'available' | 'partial' | 'busy' | 'leave';

export interface Employee {
  id: string;
  name: string;
  role: string;
  track: TalentTrack;
  skills: string[];
  years: number;
  level: ExperienceLevel;
  availability: Availability;
  /** Weeks until free (only for `busy` / `leave`) */
  freeInWeeks: number;
  location: string;
  slackHandle: string;
  slackId: string;
}

export const TALENT_TOTAL = 1222;
export const DEFAULT_LOCATION = 'Bhubaneswar';

/** Exact head-count per track: 855 SAP (70%) + 367 across the other five (30%) */
export const TRACK_COUNTS: Record<TalentTrack, number> = {
  SAP: 855,
  Microsoft: 74,
  Salesforce: 73,
  'SAP SuccessFactors': 73,
  ServiceNow: 74,
  'Power Platform AI': 73,
};

export const TALENT_TRACKS = Object.keys(TRACK_COUNTS) as TalentTrack[];

const TRACK_SKILLS: Record<TalentTrack, string[]> = {
  SAP: [
    'S/4HANA Finance', 'S/4HANA MM', 'S/4HANA SD', 'ABAP', 'ABAP on HANA', 'Fiori / UI5', 'SAP BTP',
    'Integration Suite', 'SAP Basis', 'SAP HANA', 'Ariba', 'EWM', 'PP / QM', 'Analytics Cloud', 'CAP',
  ],
  Microsoft: [
    'Azure', 'Azure AI Foundry', 'Azure OpenAI', 'Microsoft 365', 'Dynamics 365', 'Entra ID',
    'Azure DevOps', 'Microsoft Fabric', '.NET', 'GitHub Copilot',
  ],
  Salesforce: [
    'Sales Cloud', 'Service Cloud', 'Apex', 'Lightning Web Components', 'Marketing Cloud',
    'Agentforce', 'CPQ', 'MuleSoft', 'Data Cloud', 'Flow',
  ],
  'SAP SuccessFactors': [
    'Employee Central', 'Recruiting', 'Onboarding', 'Performance & Goals', 'Learning',
    'Compensation', 'Succession & Development', 'Payroll', 'People Analytics', 'Integration Center',
  ],
  ServiceNow: [
    'ITSM', 'ITOM', 'CMDB', 'HRSD', 'Flow Designer', 'AI Agents', 'GRC', 'Service Portal', 'Discovery',
    'Now Assist',
  ],
  'Power Platform AI': [
    'Power Apps', 'Power Automate', 'Power BI', 'Copilot Studio', 'AI Builder', 'Dataverse',
    'Power Pages', 'Azure OpenAI', 'Prompt Engineering',
  ],
};

const TRACK_ROLES: Record<TalentTrack, string[]> = {
  SAP: ['SAP Consultant', 'SAP ABAP Developer', 'SAP Functional Analyst', 'SAP BTP Developer', 'SAP Basis Administrator', 'SAP Solution Architect'],
  Microsoft: ['Azure Engineer', 'Cloud Solution Architect', 'Microsoft 365 Consultant', 'Dynamics 365 Consultant', 'AI Engineer'],
  Salesforce: ['Salesforce Developer', 'Salesforce Administrator', 'Salesforce Consultant', 'Salesforce Architect'],
  'SAP SuccessFactors': ['SuccessFactors Consultant', 'SuccessFactors Integration Developer', 'HXM Solution Architect'],
  ServiceNow: ['ServiceNow Developer', 'ServiceNow Administrator', 'ServiceNow Consultant', 'ServiceNow Architect'],
  'Power Platform AI': ['Power Platform Developer', 'Power Platform Consultant', 'Copilot Studio Developer', 'Low-Code AI Engineer'],
};

const FIRST_NAMES = [
  'Aarav', 'Aditi', 'Ajit', 'Amit', 'Ananya', 'Anita', 'Ankita', 'Ashutosh', 'Bibhuti', 'Biswajit',
  'Chinmaya', 'Deepak', 'Dipti', 'Gayatri', 'Hemant', 'Ipsita', 'Itishree', 'Jagannath', 'Jyoti', 'Kabir',
  'Kalpana', 'Laxmi', 'Lipsa', 'Manas', 'Meera', 'Nilesh', 'Nirmal', 'Pallavi', 'Pratyush', 'Priyanka',
  'Rakesh', 'Ranjan', 'Rashmi', 'Rohit', 'Sanjay', 'Sasmita', 'Smruti', 'Soumya', 'Sourav', 'Subhashree',
  'Sunita', 'Swati', 'Tapas', 'Trupti', 'Umesh', 'Varsha', 'Vikash', 'Zubin',
];

const LAST_NAMES = [
  'Barik', 'Behera', 'Biswal', 'Das', 'Dash', 'Jena', 'Kar', 'Mahapatra', 'Mishra', 'Mohanty',
  'Muduli', 'Nayak', 'Otta', 'Panigrahi', 'Parida', 'Patra', 'Pattnaik', 'Pradhan', 'Rath', 'Rout',
  'Routray', 'Sahoo', 'Samal', 'Satapathy', 'Senapati', 'Sethy', 'Swain', 'Tripathy', 'Nanda', 'Lenka',
];

/** Small seeded PRNG (mulberry32) — deterministic, no Math.random so SSR and client match */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function levelFor(years: number): ExperienceLevel {
  if (years <= 2) return 'Junior';
  if (years <= 5) return 'Mid';
  if (years <= 10) return 'Senior';
  return 'Lead';
}

function buildTalent(): Employee[] {
  const rnd = mulberry32(1222);
  const pick = <T,>(list: T[]): T => list[Math.floor(rnd() * list.length)];

  // Exact track assignment, then shuffle so tracks are not clustered by ID
  const tracks: TalentTrack[] = TALENT_TRACKS.flatMap((t) => Array<TalentTrack>(TRACK_COUNTS[t]).fill(t));
  for (let i = tracks.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [tracks[i], tracks[j]] = [tracks[j], tracks[i]];
  }

  const combos = FIRST_NAMES.length * LAST_NAMES.length; // 1,440 > 1,222
  const stride = 7919; // prime, coprime with 1,440 → every employee gets a unique name

  return tracks.map((track, i) => {
    const nameIdx = (i * stride + 17) % combos;
    const first = FIRST_NAMES[nameIdx % FIRST_NAMES.length];
    const last = LAST_NAMES[Math.floor(nameIdx / FIRST_NAMES.length)];

    // Experience skews towards 2-9 years, with a tail of leads
    const years = Math.min(22, Math.max(0, Math.round(1 + rnd() * 6 + rnd() * 6 + (rnd() < 0.12 ? rnd() * 10 : 0))));

    // Availability: ~38% free, ~24% partly free, ~32% on project, ~6% on leave
    const a = rnd();
    const availability: Availability = a < 0.38 ? 'available' : a < 0.62 ? 'partial' : a < 0.94 ? 'busy' : 'leave';

    const pool = TRACK_SKILLS[track];
    const count = 3 + Math.floor(rnd() * 3);
    const skills: string[] = [];
    while (skills.length < count) {
      const s = pick(pool);
      if (!skills.includes(s)) skills.push(s);
    }

    const handle = `${first}.${last}`.toLowerCase();
    return {
      id: `BBS-${String(i + 1).padStart(5, '0')}`,
      name: `${first} ${last}`,
      role: pick(TRACK_ROLES[track]),
      track,
      skills,
      years,
      level: levelFor(years),
      availability,
      freeInWeeks: availability === 'busy' ? 1 + Math.floor(rnd() * 12) : availability === 'leave' ? 1 + Math.floor(rnd() * 4) : 0,
      location: DEFAULT_LOCATION,
      slackHandle: handle,
      slackId: `U${(1000000 + Math.floor(rnd() * 8999999)).toString(36).toUpperCase().padStart(8, '0')}`,
    };
  });
}

export const EMPLOYEES: Employee[] = buildTalent();

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  available: 'Available now',
  partial: 'Partly available',
  busy: 'On project',
  leave: 'On leave',
};

export const EXPERIENCE_LEVELS: ExperienceLevel[] = ['Junior', 'Mid', 'Senior', 'Lead'];
