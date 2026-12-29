import type { Orientation, RelationshipStatus } from '../data/communityOptions';

const ENDPOINT = '/api/community';
const TOKEN_KEY = 'ccc_community_token';

export interface CommunityMember {
  id: string;
  name: string;
  /** Null details were missing from an imported intro */
  age: number | null;
  relationship_status: RelationshipStatus;
  languages: string[];
  fun_fact: string | null;
  photo_url: string | null;
  rio_status: 'lives' | 'visiting' | null;
  visit_start: string | null;
  visit_end: string | null;
  neighborhood: string | null;
}

export interface DatingProfile extends CommunityMember {
  sexual_orientation: Orientation;
}

export interface UnlockedProfile extends DatingProfile {
  instagram: string;
}

export interface Me {
  name: string;
  status: 'pending' | 'approved';
  dating_opt_in: boolean;
  neighborhood: string | null;
}

export interface IntroInput {
  name: string;
  age: number;
  relationshipStatus: string;
  orientation: string;
  languages: string[];
  funFact: string;
  instagram: string;
  /** Base64 JPEG, without the data: prefix */
  photo: string | null;
  rioStatus: 'lives' | 'visiting';
  visitStart: string;
  visitEnd: string;
  neighborhood: string;
  datingOptIn: boolean;
  gender: string;
  interestedIn: string[];
  instagramReveal: string;
  consent: boolean;
  /** Token of the imported intro this one updates, from a personal link */
  importKey?: string;
  website: string;
}

/** `code` matches a key under community.errors in the locale files. */
export class CommunityError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

export const errorCode = (error: unknown) => (error instanceof CommunityError ? error.code : 'server');

// Storage can throw in private browsing / locked-down WebViews; keep the token in memory then.
let memoryToken: string | null = null;

const getToken = () => {
  try {
    return window.localStorage.getItem(TOKEN_KEY) ?? memoryToken;
  } catch {
    return memoryToken;
  }
};

const setToken = (token: string | null) => {
  memoryToken = token;
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // memoryToken covers this visit
  }
};

/** Signs in from a personal link, unless this device already belongs to a member. */
export const adoptToken = (token: string) => {
  if (!getToken()) setToken(token);
};

const request = async <T>(method: string, query = '', body?: unknown): Promise<T> => {
  const token = getToken();
  let response: Response;
  let data: T & { error?: string };
  try {
    response = await fetch(`${ENDPOINT}${query}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    data = await response.json();
  } catch {
    throw new CommunityError('server');
  }
  if (!response.ok) throw new CommunityError(data.error || 'server');
  return data;
};

export const fetchDirectory = () => request<{ members: CommunityMember[]; me: Me | null }>('GET');

export const fetchDating = () =>
  request<{ deck: DatingProfile[]; unlocked: UnlockedProfile[] }>('GET', '?view=dating');

export const submitIntro = async (intro: IntroInput) => {
  const { token } = await request<{ token: string }>('POST', '', { action: 'submit', ...intro });
  setToken(token);
};

export const sendSwipe = (targetId: string, direction: 'left' | 'right') =>
  request<{ instagram?: string; waiting?: boolean }>('POST', '', { action: 'swipe', targetId, direction });

export const deleteIntro = async () => {
  await request('DELETE');
  setToken(null);
};

/**
 * Shrinks a photo to a web-sized JPEG. Re-encoding also strips EXIF data,
 * so the GPS location phones embed in photos is never uploaded.
 */
export const preparePhoto = async (file: File, maxSide = 1080): Promise<string> => {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new CommunityError('photo'));
      img.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new CommunityError('photo');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, 0, 0, canvas.width, canvas.height);
    const base64 = canvas.toDataURL('image/jpeg', 0.82).split(',')[1];
    if (!base64) throw new CommunityError('photo');
    return base64;
  } finally {
    URL.revokeObjectURL(url);
  }
};
