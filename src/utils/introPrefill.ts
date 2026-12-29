/**
 * Personal intro links: /community/join#i=<base64url JSON>. The details travel only in the link's
 * hash, which browsers never send to a server. `key` is the token of their imported intro, so the
 * link also lets them manage it. Links come from scripts/import-community-intros.ts. main.tsx imports this first so the hash is gone from the address before analytics start.
 */
import { adoptToken } from '../services/communityService';
import {
  MAX_FUN_FACT,
  MAX_NAME,
  NEIGHBORHOODS,
  RELATIONSHIP_STATUSES,
  SPOKEN_LANGUAGES,
} from '../data/communityOptions';

export interface IntroPrefill {
  key: string;
  name: string;
  age: string;
  relationshipStatus: string;
  instagram: string;
  neighborhood: string;
  funFact: string;
  languages: string[];
}

const HASH = '#i=';

const parse = (encoded: string): IntroPrefill | null => {
  try {
    const bytes = Uint8Array.from(atob(encoded.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
    const text = (key: string, max: number) => (typeof data[key] === 'string' ? data[key].slice(0, max) : '');
    const option = (key: string, options: readonly string[]) => options.find((o) => o === data[key]) ?? '';
    const spoken = Array.isArray(data.languages) ? data.languages : [];
    return {
      key: text('key', 64),
      name: text('name', MAX_NAME),
      age: typeof data.age === 'number' ? String(data.age) : '',
      relationshipStatus: option('relationshipStatus', RELATIONSHIP_STATUSES),
      instagram: text('instagram', 60),
      neighborhood: option('neighborhood', NEIGHBORHOODS.map((n) => n.id)),
      funFact: text('funFact', MAX_FUN_FACT),
      languages: SPOKEN_LANGUAGES.map((l) => l.code as string).filter((code) => spoken.includes(code)),
    };
  } catch {
    return null;
  }
};

const readHash = () => {
  const { hash, pathname, search } = window.location;
  if (!hash.startsWith(HASH)) return null;
  window.history.replaceState(window.history.state, '', pathname + search);
  const prefill = parse(hash.slice(HASH.length));
  if (prefill?.key) adoptToken(prefill.key);
  return prefill;
};

export const introPrefill = readHash();
