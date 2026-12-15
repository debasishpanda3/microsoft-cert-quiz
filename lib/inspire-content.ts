/**
 * lib/inspire-content.ts
 *
 * Static content for the Inspire tab (/inspire): quotes from tech pioneers and
 * IBM history facts. Every entry carries a `source` so it can be verified —
 * only well-documented quotes are included (no film lines or apocryphal ones).
 *
 * To add a card: append to INSPIRE_CARDS with a unique id. `theme` picks the
 * background gradient (see THEMES in components/inspire/InspireCard.tsx).
 */

export type InspireKind = 'quote' | 'ibm' | 'achievement' | 'deal';

export type InspireTheme = 'red' | 'blue' | 'violet' | 'emerald' | 'amber' | 'rose';

/** Colour pair per theme: [dark tint, glow colour]. Shared by the feed cards and the wallpaper generator. */
export const INSPIRE_THEME_COLORS: Record<InspireTheme | 'news', [string, string]> = {
  red: ['#3b0a0e', '#e50914'],
  blue: ['#0a1f44', '#2563eb'],
  violet: ['#1e0f44', '#7c3aed'],
  emerald: ['#06281f', '#059669'],
  amber: ['#3a2305', '#d97706'],
  rose: ['#3d0a22', '#e11d48'],
  news: ['#0f172a', '#475569'],
};

export interface InspireCardData {
  id: string;
  kind: InspireKind;
  /** The quote or fact text shown large on the card */
  text: string;
  /** Who said it, or the fact headline for IBM cards */
  author: string;
  /** Role / era shown under the author */
  role: string;
  /** Where the quote or fact comes from — shown small under the text */
  source: string;
  theme: InspireTheme;
}

export const INSPIRE_CARDS: InspireCardData[] = [
  {
    id: 'jobs-hungry',
    kind: 'quote',
    text: 'Stay hungry. Stay foolish.',
    author: 'Steve Jobs',
    role: 'Co-founder, Apple',
    source: 'Stanford commencement address, 2005',
    theme: 'red',
  },
  {
    id: 'turing-ahead',
    kind: 'quote',
    text: 'We can only see a short distance ahead, but we can see plenty there that needs to be done.',
    author: 'Alan Turing',
    role: 'Mathematician, father of computer science',
    source: '"Computing Machinery and Intelligence", Mind, 1950',
    theme: 'blue',
  },
  {
    id: 'ibm-founded',
    kind: 'ibm',
    text: 'IBM began on June 16, 1911 as the Computing-Tabulating-Recording Company (C-T-R), organised by Charles Ranlett Flint from three smaller firms.',
    author: 'How IBM began',
    role: 'IBM history, 1911',
    source: 'IBM Archives',
    theme: 'blue',
  },
  {
    id: 'lovelace-engine',
    kind: 'quote',
    text: 'The Analytical Engine has no pretensions whatever to originate anything. It can do whatever we know how to order it to perform.',
    author: 'Ada Lovelace',
    role: 'First published computer programmer',
    source: 'Notes on the Analytical Engine, 1843',
    theme: 'violet',
  },
  {
    id: 'jobs-love',
    kind: 'quote',
    text: 'The only way to do great work is to love what you do.',
    author: 'Steve Jobs',
    role: 'Co-founder, Apple',
    source: 'Stanford commencement address, 2005',
    theme: 'rose',
  },
  {
    id: 'ibm-think',
    kind: 'ibm',
    text: 'The one-word motto "THINK" came from Thomas J. Watson Sr., who brought it to C-T-R in 1914. In 1924 the company took the name International Business Machines.',
    author: 'The THINK motto',
    role: 'IBM history, 1914 to 1924',
    source: 'IBM Archives',
    theme: 'emerald',
  },
  {
    id: 'torvalds-code',
    kind: 'quote',
    text: 'Talk is cheap. Show me the code.',
    author: 'Linus Torvalds',
    role: 'Creator of Linux and Git',
    source: 'Linux kernel mailing list, 25 Aug 2000',
    theme: 'emerald',
  },
  {
    id: 'nadella-innovation',
    kind: 'quote',
    text: 'Our industry does not respect tradition. It only respects innovation.',
    author: 'Satya Nadella',
    role: 'CEO, Microsoft',
    source: 'Email to Microsoft employees, July 2014',
    theme: 'blue',
  },
  {
    id: 'ibm-hollerith',
    kind: 'ibm',
    text: "Herman Hollerith's punched-card tabulating machine processed the 1890 US census. His company became one of the three that merged to form C-T-R, the ancestor of IBM.",
    author: 'Hollerith and the census',
    role: 'IBM history, 1890',
    source: 'IBM Archives',
    theme: 'amber',
  },
  {
    id: 'gates-unhappy',
    kind: 'quote',
    text: 'Your most unhappy customers are your greatest source of learning.',
    author: 'Bill Gates',
    role: 'Co-founder, Microsoft',
    source: 'Business @ the Speed of Thought, 1999',
    theme: 'amber',
  },
  {
    id: 'kay-invent',
    kind: 'quote',
    text: 'The best way to predict the future is to invent it.',
    author: 'Alan Kay',
    role: 'Computer scientist, Xerox PARC',
    source: 'Widely attributed to Kay, c. 1971',
    theme: 'violet',
  },
  {
    id: 'ibm-ramac',
    kind: 'ibm',
    text: 'In 1956 IBM shipped the 305 RAMAC, the first computer with a hard disk drive. It stored about 5 million characters on fifty 24-inch platters.',
    author: 'The first hard disk',
    role: 'IBM history, 1956',
    source: 'IBM Archives',
    theme: 'red',
  },
  {
    id: 'jobs-time',
    kind: 'quote',
    text: "Your time is limited, so don't waste it living someone else's life.",
    author: 'Steve Jobs',
    role: 'Co-founder, Apple',
    source: 'Stanford commencement address, 2005',
    theme: 'rose',
  },
  {
    id: 'ibm-watson-jr',
    kind: 'quote',
    text: 'Good design is good business.',
    author: 'Thomas J. Watson Jr.',
    role: 'Second president of IBM',
    source: 'Lecture at the Wharton School, 1973',
    theme: 'emerald',
  },
  {
    id: 'ibm-deepblue',
    kind: 'ibm',
    text: 'In 1997 IBM\'s Deep Blue beat world chess champion Garry Kasparov in a six-game match. In 2011 IBM Watson beat two champions on Jeopardy!.',
    author: 'Machines that beat humans',
    role: 'IBM history, 1997 and 2011',
    source: 'IBM Archives',
    theme: 'blue',
  },
  // ── IBM achievements ────────────────────────────────────────────────
  {
    id: 'ibm-nobel',
    kind: 'achievement',
    text: 'Six IBM employees have won the Nobel Prize and six have won the Turing Award. Gerd Binnig and Heinrich Rohrer shared the 1986 Nobel Prize in Physics for the scanning tunneling microscope, invented at IBM Zurich.',
    author: 'Nobel and Turing winners',
    role: 'IBM achievements',
    source: 'IBM Heritage (STM); Wikipedia, IBM (prize counts)',
    theme: 'amber',
  },
  {
    id: 'ibm-watson-jeopardy',
    kind: 'achievement',
    text: 'In February 2011, IBM Watson beat Jeopardy! champions Brad Rutter and Ken Jennings on live TV. It was named after IBM\'s first CEO, Thomas J. Watson Sr.',
    author: 'Watson wins Jeopardy!',
    role: 'IBM achievements, 2011',
    source: 'IBM Heritage: "Watson, Jeopardy! champion"',
    theme: 'rose',
  },
  {
    id: 'ibm-quantum-one',
    kind: 'achievement',
    text: 'In January 2019 IBM introduced IBM Quantum System One, the first circuit-based commercial quantum computer.',
    author: 'IBM Quantum System One',
    role: 'IBM achievements, 2019',
    source: 'Wikipedia, IBM Quantum System One',
    theme: 'violet',
  },
  // ── Recent acquisitions and quantum ─────────────────────────────────
  {
    id: 'deal-confluent',
    kind: 'deal',
    text: 'IBM completed its acquisition of Confluent on March 17, 2026. Confluent\'s data streaming platform is used by more than 6,500 enterprises, including 40% of the Fortune 500, and now feeds real-time data to AI agents.',
    author: 'IBM acquires Confluent',
    role: 'Announced Dec 2025, completed Mar 2026',
    source: 'IBM Newsroom, 17 Mar 2026',
    theme: 'blue',
  },
  {
    id: 'deal-hrl',
    kind: 'deal',
    text: 'IBM completed its acquisition of HRL Laboratories on August 26, 2026. HRL\'s silicon-spin qubit expertise complements IBM\'s superconducting quantum computing.',
    author: 'IBM acquires HRL Laboratories',
    role: 'Announced Jul 2026, completed Aug 2026',
    source: 'IBM Newsroom, 26 Aug 2026',
    theme: 'violet',
  },
  {
    id: 'deal-quantum-business',
    kind: 'deal',
    text: 'IBM projects nearly a $5 billion annual quantum book of business by 2030, and $30 billion in annual quantum revenue potential within a decade.',
    author: 'IBM bets big on quantum',
    role: 'Investor event, Dec 2026',
    source: 'IBM Newsroom, 10 Dec 2026',
    theme: 'emerald',
  },
  {
    id: 'deal-hashicorp',
    kind: 'deal',
    text: 'IBM announced the HashiCorp deal in April 2024 at $35 per share, an enterprise value of $6.4 billion, and completed it on February 27, 2025.',
    author: 'IBM acquires HashiCorp',
    role: 'Hybrid cloud automation',
    source: 'IBM Newsroom, 24 Apr 2024 and 27 Feb 2025',
    theme: 'amber',
  },
  {
    id: 'deal-redhat',
    kind: 'deal',
    text: 'In October 2018 IBM announced it would acquire Red Hat for $34 billion, one of its largest acquisitions ever. Red Hat now operates as an independent IBM subsidiary.',
    author: 'IBM and Red Hat',
    role: 'Open source, hybrid cloud',
    source: 'Wikipedia, IBM and Red Hat',
    theme: 'red',
  },
  {
    id: 'deal-datastax',
    kind: 'deal',
    text: 'In February 2025 IBM announced its intent to acquire DataStax to strengthen watsonx with data for generative AI. In April 2025 it acquired Hakkoda to expand its data expertise.',
    author: 'DataStax and Hakkoda',
    role: 'AI data, 2025',
    source: 'IBM Newsroom, 25 Feb 2025 and 7 Apr 2025',
    theme: 'rose',
  },
];

/** Filter chips shown in the "stories" bar at the top of the feed */
export type InspireFilter = 'all' | 'founders' | 'ibm' | 'wins' | 'deals' | 'news' | 'wallpapers' | 'saved';

export const INSPIRE_FILTERS: { id: InspireFilter; label: string }[] = [
  { id: 'all', label: 'For you' },
  { id: 'founders', label: 'Founders' },
  { id: 'ibm', label: 'IBM story' },
  { id: 'wins', label: 'IBM wins' },
  { id: 'deals', label: 'Acquisitions' },
  { id: 'news', label: 'Tech news' },
  { id: 'wallpapers', label: 'Wallpapers' },
  { id: 'saved', label: 'Saved' },
];
