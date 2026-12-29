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

/** Approximate centre points. Distances are neighborhood to neighborhood, never a person's real location. */
export const NEIGHBORHOODS = [
  { id: 'ipanema', name: 'Ipanema', lat: -22.984, lng: -43.205 },
  { id: 'arpoador', name: 'Arpoador', lat: -22.988, lng: -43.193 },
  { id: 'leblon', name: 'Leblon', lat: -22.984, lng: -43.224 },
  { id: 'copacabana', name: 'Copacabana', lat: -22.971, lng: -43.186 },
  { id: 'leme', name: 'Leme', lat: -22.963, lng: -43.17 },
  { id: 'lagoa', name: 'Lagoa', lat: -22.97, lng: -43.205 },
  { id: 'jardim-botanico', name: 'Jardim Botânico', lat: -22.967, lng: -43.225 },
  { id: 'gavea', name: 'Gávea', lat: -22.979, lng: -43.233 },
  { id: 'vidigal', name: 'Vidigal', lat: -22.994, lng: -43.24 },
  { id: 'rocinha', name: 'Rocinha', lat: -22.989, lng: -43.248 },
  { id: 'sao-conrado', name: 'São Conrado', lat: -22.999, lng: -43.264 },
  { id: 'humaita', name: 'Humaitá', lat: -22.955, lng: -43.2 },
  { id: 'botafogo', name: 'Botafogo', lat: -22.951, lng: -43.184 },
  { id: 'urca', name: 'Urca', lat: -22.949, lng: -43.165 },
  { id: 'flamengo', name: 'Flamengo', lat: -22.933, lng: -43.175 },
  { id: 'laranjeiras', name: 'Laranjeiras', lat: -22.935, lng: -43.187 },
  { id: 'cosme-velho', name: 'Cosme Velho', lat: -22.941, lng: -43.199 },
  { id: 'catete', name: 'Catete', lat: -22.926, lng: -43.177 },
  { id: 'gloria', name: 'Glória', lat: -22.92, lng: -43.176 },
  { id: 'santa-teresa', name: 'Santa Teresa', lat: -22.921, lng: -43.188 },
  { id: 'lapa', name: 'Lapa', lat: -22.913, lng: -43.18 },
  { id: 'centro', name: 'Centro', lat: -22.904, lng: -43.178 },
  { id: 'tijuca', name: 'Tijuca', lat: -22.925, lng: -43.233 },
  { id: 'barra', name: 'Barra da Tijuca', lat: -23.0, lng: -43.35 },
  { id: 'recreio', name: 'Recreio', lat: -23.02, lng: -43.465 },
] as const;

/** Choices without a location, so no distance is shown for them. */
export const NEIGHBORHOOD_FALLBACKS = ['other', 'undecided'] as const;

/** Where meetups happen. Change this when they move. */
export const MEETUP_NEIGHBORHOOD = 'ipanema';

export const findNeighborhood = (id: string | null) => NEIGHBORHOODS.find((n) => n.id === id);

/** Straight-line distance in km between two neighborhoods, or null if either has no location. */
export const neighborhoodDistance = (from: string | null, to: string | null): number | null => {
  const a = findNeighborhood(from);
  const b = findNeighborhood(to);
  if (!a || !b) return null;
  // Flat-earth approximation: plenty accurate across one city.
  const kmPerDegree = 111.2;
  const dLat = (a.lat - b.lat) * kmPerDegree;
  const dLng = (a.lng - b.lng) * kmPerDegree * Math.cos((a.lat * Math.PI) / 180);
  return Math.hypot(dLat, dLng);
};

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
  | { kind: 'past' }
  | { kind: 'unknown' };

const DAY_MS = 86_400_000;
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

export const getRioTime = (
  member: { rio_status: 'lives' | 'visiting' | null; visit_start: string | null; visit_end: string | null },
  today = todayInRio()
): RioTime => {
  if (!member.rio_status) return { kind: 'unknown' };
  if (member.rio_status === 'lives' || !member.visit_start || !member.visit_end) return { kind: 'lives' };
  if (today < member.visit_start) return { kind: 'upcoming', days: daysBetween(today, member.visit_start) };
  if (today > member.visit_end) return { kind: 'past' };
  return { kind: 'here', days: daysBetween(today, member.visit_end) };
};
