/**
 * /api/community — intros, member directory and dating swipes
 *
 *  GET                    Public directory (approved members). Never includes
 *                         Instagram, orientation or whether someone is dating.
 *  GET ?view=dating       Swipe deck + Instagrams already unlocked. Requires an
 *                         approved intro with dating switched on.
 *  POST {action:'submit'} Create a pending intro. Returns the member's secret token.
 *  POST {action:'swipe'}  Record a swipe. Swiping right returns the Instagram, unless
 *                         that person only shares it on a mutual like.
 *  DELETE                 Remove your own intro, photo and swipes.
 *
 * Members authenticate with `Authorization: Bearer <token>`; only a hash is stored.
 *
 * Env: SUPABASE_SERVICE_ROLE_KEY, a Supabase URL (see netlify/lib/supabaseAdmin.ts for
 * the accepted names), and the VITE_CLOUDFLARE_* R2 variables that cloudflare-upload
 * already uses (photos).
 */
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import type { Config } from '@netlify/functions';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createServiceClient, diagnose } from '../lib/supabaseAdmin';
import {
  GENDERS,
  INSTAGRAM_REVEALS,
  MAX_AGE,
  MAX_FUN_FACT,
  MAX_NAME,
  MIN_AGE,
  NEIGHBORHOODS,
  NEIGHBORHOOD_FALLBACKS,
  ORIENTATIONS,
  RELATIONSHIP_STATUSES,
  SPOKEN_LANGUAGES,
  neighborhoodDistance,
  normalizeInstagram,
  todayInRio,
} from '../../src/data/communityOptions';

const IMAGE_BASE_URL = 'https://images.cariocacoastalclub.com';
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const UUID_RE = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// Columns that are safe for anyone to see.
const PUBLIC_COLUMNS =
  'id, name, age, relationship_status, languages, fun_fact, photo_key, rio_status, visit_start, visit_end, neighborhood';

/** An error whose code is safe to show; the client translates it. */
class ApiError extends Error {
  constructor(public statusCode: number, public code: string) {
    super(code);
  }
}

const respond = (status: number, body: unknown) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

const getBucket = () => ({
  bucket: process.env.VITE_CLOUDFLARE_R2_BUCKET_NAME || '',
  s3: new S3Client({
    region: 'auto',
    endpoint: process.env.VITE_CLOUDFLARE_R2_ENDPOINT || '',
    credentials: {
      accessKeyId: process.env.VITE_CLOUDFLARE_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.VITE_CLOUDFLARE_SECRET_ACCESS_KEY || '',
    },
  }),
});

const uploadPhoto = async (base64: string): Promise<string> => {
  const bytes = Buffer.from(base64, 'base64');
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (!isJpeg || bytes.length > MAX_PHOTO_BYTES) throw new ApiError(400, 'photo');
  const key = `community/${randomUUID()}.jpg`;
  const { s3, bucket } = getBucket();
  await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: bytes, ContentType: 'image/jpeg' }));
  return key;
};

const deletePhoto = async (key: string | null) => {
  if (!key) return;
  const { s3, bucket } = getBucket();
  await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
};

const withPhotoUrl = <T extends { photo_key: string | null }>({ photo_key, ...rest }: T) => ({
  ...rest,
  photo_url: photo_key ? `${IMAGE_BASE_URL}/${photo_key}` : null,
});

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

interface Me {
  id: string;
  name: string;
  status: 'pending' | 'approved';
  dating_opt_in: boolean;
  photo_key: string | null;
  gender: string | null;
  interested_in: string[] | null;
  neighborhood: string | null;
}

type Preferences = Pick<Me, 'gender' | 'interested_in'>;

const fits = (a: Preferences, b: Preferences) =>
  !!a.gender && !!b.gender && !!a.interested_in?.includes(b.gender) && !!b.interested_in?.includes(a.gender);

const getMe = async (db: SupabaseClient, req: Request): Promise<Me | null> => {
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer /, '');
  if (!token) return null;
  const { data, error } = await db
    .from('community_members')
    .select('id, name, status, dating_opt_in, photo_key, gender, interested_in, neighborhood')
    .eq('token_hash', hashToken(token))
    .in('status', ['pending', 'approved'])
    .maybeSingle();
  if (error) throw error;
  return data as Me | null;
};

const requireDater = async (db: SupabaseClient, req: Request): Promise<Me> => {
  const me = await getMe(db, req);
  if (!me) throw new ApiError(401, 'no_intro');
  if (me.status !== 'approved') throw new ApiError(403, 'pending');
  if (!me.dating_opt_in) throw new ApiError(403, 'not_dating');
  return me;
};

const isDate = (value: unknown): value is string => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
};

const includes = (options: readonly string[], value: unknown) =>
  typeof value === 'string' && options.includes(value);

const validateIntro = (body: Record<string, unknown>) => {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name || name.length > MAX_NAME) throw new ApiError(400, 'name');

  const age = body.age;
  if (typeof age !== 'number' || !Number.isInteger(age) || age < MIN_AGE || age > MAX_AGE) {
    throw new ApiError(400, 'age');
  }

  if (!includes(RELATIONSHIP_STATUSES, body.relationshipStatus)) throw new ApiError(400, 'relationship');
  if (!includes(ORIENTATIONS, body.orientation)) throw new ApiError(400, 'orientation');

  const known: string[] = SPOKEN_LANGUAGES.map((l) => l.code);
  const languages = Array.isArray(body.languages) ? [...new Set(body.languages)] : [];
  if (!languages.length || !languages.every((l) => includes(known, l))) throw new ApiError(400, 'languages');

  const funFact = typeof body.funFact === 'string' ? body.funFact.trim() : '';
  if (!funFact || funFact.length > MAX_FUN_FACT) throw new ApiError(400, 'fun_fact');

  const instagram = typeof body.instagram === 'string' ? normalizeInstagram(body.instagram) : null;
  if (!instagram) throw new ApiError(400, 'instagram');

  const { rioStatus, visitStart, visitEnd } = body;
  if (rioStatus !== 'lives' && rioStatus !== 'visiting') throw new ApiError(400, 'rio');
  const visiting = rioStatus === 'visiting';
  if (visiting && (!isDate(visitStart) || !isDate(visitEnd) || visitStart > visitEnd || visitEnd < todayInRio())) {
    throw new ApiError(400, 'dates');
  }

  const neighborhoods = [...NEIGHBORHOODS.map((n) => n.id), ...NEIGHBORHOOD_FALLBACKS];
  if (!includes(neighborhoods, body.neighborhood)) throw new ApiError(400, 'neighborhood');

  // Dating preferences are only asked for, and only stored, when joining Dating.
  const dating = body.datingOptIn === true;
  const interestedIn = Array.isArray(body.interestedIn) ? [...new Set(body.interestedIn)] : [];
  if (dating) {
    if (!includes(GENDERS, body.gender)) throw new ApiError(400, 'gender');
    if (!interestedIn.length || !interestedIn.every((g) => includes(GENDERS, g))) throw new ApiError(400, 'interested_in');
    if (!includes(INSTAGRAM_REVEALS, body.instagramReveal)) throw new ApiError(400, 'reveal');
  }

  if (body.consent !== true) throw new ApiError(400, 'consent');

  return {
    name,
    age,
    relationship_status: body.relationshipStatus,
    sexual_orientation: body.orientation,
    languages,
    fun_fact: funFact,
    instagram,
    rio_status: rioStatus,
    visit_start: visiting ? visitStart : null,
    visit_end: visiting ? visitEnd : null,
    neighborhood: body.neighborhood,
    dating_opt_in: dating,
    gender: dating ? body.gender : null,
    interested_in: dating ? interestedIn : null,
    instagram_reveal: dating ? body.instagramReveal : null,
  };
};

/** Best-effort: drop retired intros and their photos so we don't keep data nobody uses. */
const purgeRetired = async (db: SupabaseClient) => {
  try {
    const { data, error } = await db
      .from('community_members')
      .select('id, photo_key')
      .in('status', ['rejected', 'replaced'])
      .limit(20);
    if (error) throw error;
    for (const row of data ?? []) {
      await deletePhoto(row.photo_key);
      await db.from('community_members').delete().eq('id', row.id);
    }
  } catch (error) {
    console.error('community-members purge failed:', diagnose(error).log);
  }
};

const submitIntro = async (db: SupabaseClient, body: Record<string, unknown>) => {
  // Honeypot: real people never see this field. Pretend it worked.
  if (body.website) return respond(201, { token: randomBytes(32).toString('hex') });

  const intro = validateIntro(body);
  const photoKey = typeof body.photo === 'string' && body.photo ? await uploadPhoto(body.photo) : null;
  const token = randomBytes(32).toString('hex');

  // From a personal link: once approved, this intro takes the place of the imported one.
  let replaces: string | null = null;
  if (typeof body.importKey === 'string' && body.importKey) {
    const { data } = await db
      .from('community_members')
      .select('id')
      .eq('token_hash', hashToken(body.importKey))
      .not('import_key', 'is', null)
      .maybeSingle();
    replaces = data?.id ?? null;
  }

  const { error } = await db
    .from('community_members')
    .insert({ ...intro, replaces, photo_key: photoKey, token_hash: hashToken(token) });
  if (error) {
    await deletePhoto(photoKey);
    throw error;
  }
  await purgeRetired(db);
  return respond(201, { token });
};

const swipe = async (db: SupabaseClient, req: Request, body: Record<string, unknown>) => {
  const me = await requireDater(db, req);
  const { targetId, direction } = body;
  if (typeof targetId !== 'string' || !UUID_RE.test(targetId) || (direction !== 'left' && direction !== 'right')) {
    throw new ApiError(400, 'invalid');
  }

  const { data: target, error } = await db
    .from('community_members')
    .select('id, instagram, gender, interested_in, instagram_reveal')
    .eq('id', targetId)
    .neq('id', me.id)
    .eq('status', 'approved')
    .eq('dating_opt_in', true)
    .maybeSingle();
  if (error) throw error;
  if (!target || !fits(me, target)) throw new ApiError(404, 'gone');

  const { error: swipeError } = await db
    .from('community_swipes')
    .upsert({ swiper_id: me.id, target_id: target.id, direction }, { onConflict: 'swiper_id,target_id' });
  if (swipeError) throw swipeError;

  if (direction === 'left') return respond(200, {});
  if (target.instagram_reveal === 'instant') return respond(200, { instagram: target.instagram });

  // Checked after saving our own swipe, so two simultaneous likes can't both miss the match.
  const { data: likedBack, error: matchError } = await db
    .from('community_swipes')
    .select('swiper_id')
    .eq('swiper_id', target.id)
    .eq('target_id', me.id)
    .eq('direction', 'right')
    .maybeSingle();
  if (matchError) throw matchError;
  return respond(200, likedBack ? { instagram: target.instagram } : { waiting: true });
};

const getDating = async (db: SupabaseClient, req: Request) => {
  const me = await requireDater(db, req);
  const [people, swipes, likes] = await Promise.all([
    db
      .from('community_members')
      .select(`${PUBLIC_COLUMNS}, sexual_orientation, instagram, gender, interested_in, instagram_reveal`)
      .eq('status', 'approved')
      .eq('dating_opt_in', true)
      .neq('id', me.id)
      .order('created_at', { ascending: false }),
    db.from('community_swipes').select('target_id, direction').eq('swiper_id', me.id),
    db.from('community_swipes').select('swiper_id').eq('target_id', me.id).eq('direction', 'right'),
  ]);
  if (people.error) throw people.error;
  if (swipes.error) throw swipes.error;
  if (likes.error) throw likes.error;

  const swiped = new Map(swipes.data.map((s) => [s.target_id, s.direction]));
  const likedMe = new Set(likes.data.map((s) => s.swiper_id));
  const deck = [];
  const unlocked = [];
  for (const { instagram, gender, interested_in, instagram_reveal, ...person } of people.data) {
    if (!fits(me, { gender, interested_in })) continue;
    const direction = swiped.get(person.id);
    // Instagram only ever leaves the server for people this member swiped right on,
    // and if they chose 'match', only once they liked this member back.
    if (!direction) deck.push(withPhotoUrl(person));
    else if (direction === 'right' && (instagram_reveal === 'instant' || likedMe.has(person.id)))
      unlocked.push({ ...withPhotoUrl(person), instagram });
  }
  // Nearest first; people without a known neighborhood go last.
  const distance = (person: { neighborhood: string | null }) =>
    neighborhoodDistance(me.neighborhood, person.neighborhood) ?? Number.MAX_VALUE;
  deck.sort((a, b) => distance(a) - distance(b));
  return respond(200, { deck, unlocked });
};

const getDirectory = async (db: SupabaseClient, req: Request) => {
  const [members, me] = await Promise.all([
    db
      .from('community_members')
      .select(PUBLIC_COLUMNS)
      .eq('status', 'approved')
      .order('created_at', { ascending: false }),
    getMe(db, req),
  ]);
  if (members.error) throw members.error;
  return respond(200, {
    members: members.data.map(withPhotoUrl),
    me: me && { name: me.name, status: me.status, dating_opt_in: me.dating_opt_in, neighborhood: me.neighborhood },
  });
};

const handle = async (req: Request) => {
  if (req.method === 'GET') {
    const db = createServiceClient();
    return new URL(req.url).searchParams.get('view') === 'dating' ? getDating(db, req) : getDirectory(db, req);
  }
  if (req.method === 'DELETE') {
    const db = createServiceClient();
    const me = await getMe(db, req);
    if (!me) throw new ApiError(401, 'no_intro');
    await deletePhoto(me.photo_key);
    const { error } = await db.from('community_members').delete().eq('id', me.id);
    if (error) throw error;
    return respond(200, {});
  }
  const body = await req.json().catch(() => null);
  if (body?.action === 'submit') return submitIntro(createServiceClient(), body);
  if (body?.action === 'swipe') return swipe(createServiceClient(), req, body);
  throw new ApiError(400, 'invalid');
};

export default async (req: Request) => {
  try {
    return await handle(req);
  } catch (error) {
    if (error instanceof ApiError) return respond(error.statusCode, { error: error.code });
    // The log says what to fix; visitors only learn that the page is unavailable.
    const { isSetup, log } = diagnose(error);
    console.error('community-members error:', log);
    return isSetup ? respond(503, { error: 'unavailable' }) : respond(500, { error: 'server' });
  }
};

export const config: Config = {
  path: '/api/community',
  method: ['GET', 'POST', 'DELETE'],
  // Per visitor: plenty for fast swiping, too few to flood or scrape
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
