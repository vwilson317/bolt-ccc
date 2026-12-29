/** Option lists for community intros. Shared by the form and the Netlify function that validates it. */

export const RELATIONSHIP_STATUSES = [
  'single',
  'relationship',
  'open',
  'married',
  'complicated',
  'private',
] as const;

export const ORIENTATIONS = [
  'straight',
  'gay',
  'lesbian',
  'bisexual',
  'pansexual',
  'asexual',
  'queer',
  'private',
] as const;

export const GENDERS = ['woman', 'man', 'nonbinary'] as const;

/** Who gets a dater's Instagram: anyone who swipes right on them, or only mutual likes. */
export const INSTAGRAM_REVEALS = ['instant', 'match'] as const;

export const SPOKEN_LANGUAGES = [
  { code: 'pt', flag: '🇧🇷', name: 'Português' },
  { code: 'en', flag: '🇺🇸', name: 'English' },
  { code: 'es', flag: '🇪🇸', name: 'Español' },
  { code: 'fr', flag: '🇫🇷', name: 'Français' },
  { code: 'it', flag: '🇮🇹', name: 'Italiano' },
  { code: 'de', flag: '🇩🇪', name: 'Deutsch' },
  { code: 'nl', flag: '🇳🇱', name: 'Nederlands' },
  { code: 'sv', flag: '🇸🇪', name: 'Svenska' },
  { code: 'pl', flag: '🇵🇱', name: 'Polski' },
  { code: 'ru', flag: '🇷🇺', name: 'Русский' },
  { code: 'uk', flag: '🇺🇦', name: 'Українська' },
  { code: 'tr', flag: '🇹🇷', name: 'Türkçe' },
  { code: 'he', flag: '🇮🇱', name: 'עברית' },
  { code: 'ar', flag: '🇸🇦', name: 'العربية' },
  { code: 'hi', flag: '🇮🇳', name: 'हिन्दी' },
  { code: 'zh', flag: '🇨🇳', name: '中文' },
  { code: 'ja', flag: '🇯🇵', name: '日本語' },
  { code: 'ko', flag: '🇰🇷', name: '한국어' },
] as const;

export const MIN_AGE = 18;
export const MAX_AGE = 99;
export const MAX_NAME = 60;
export const MAX_FUN_FACT = 280;

export type RelationshipStatus = (typeof RELATIONSHIP_STATUSES)[number];
export type Orientation = (typeof ORIENTATIONS)[number];

/** Accepts "handle", "@handle" or a profile URL. Returns the bare handle, or null if invalid. */
export const normalizeInstagram = (raw: string): string | null => {
  const handle = raw
    .trim()
    .toLowerCase()
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//, '')
    .replace(/^@/, '')
    .replace(/[/?#].*$/, '');
  return /^[a-z0-9._]{1,30}$/.test(handle) ? handle : null;
};

/** Today's date in Rio as YYYY-MM-DD, wherever the visitor (or server) is. */
export const todayInRio = (): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

export type RioTime =
  | { kind: 'lives' }
  | { kind: 'here'; days: number }
  | { kind: 'upcoming'; days: number }
  | { kind: 'past' };

const DAY_MS = 86_400_000;
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

export const getRioTime = (
  member: { rio_status: 'lives' | 'visiting'; visit_start: string | null; visit_end: string | null },
  today = todayInRio()
): RioTime => {
  if (member.rio_status === 'lives' || !member.visit_start || !member.visit_end) return { kind: 'lives' };
  if (today < member.visit_start) return { kind: 'upcoming', days: daysBetween(today, member.visit_start) };
  if (today > member.visit_end) return { kind: 'past' };
  return { kind: 'here', days: daysBetween(today, member.visit_end) };
};
