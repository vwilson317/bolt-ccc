/**
 * /api/feedback — visitor feedback, stored in Netlify Blobs.
 *
 * POST   public: save feedback. Bugs and feature requests also get a Claude Code prompt.
 * GET    admin:  list the newest entries.
 * PATCH  admin:  { id, status } marks an entry open or done.
 *
 * Admin requests need `Authorization: Bearer <ADMIN_API_KEY>`.
 */
import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { getDeployStore, getStore } from '@netlify/blobs';
import type { Config, Context } from '@netlify/functions';
import {
  CONTACT_MAX,
  FEEDBACK_TYPES,
  MESSAGE_MAX,
  MESSAGE_MIN,
  buildFeedbackPrompt,
  type FeedbackEntry,
  type FeedbackReport,
} from '../../src/lib/feedback';

const MAX_LISTED = 200;

const json = (status: number, body: unknown) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

// Previews get their own storage, so test entries never reach the real inbox
const openStore = (context: Context) =>
  context.deploy?.context === 'production'
    ? getStore({ name: 'feedback', consistency: 'strong' })
    : getDeployStore('feedback');

const sha256 = (value: string) => createHash('sha256').update(value).digest();

function checkAdmin(req: Request): Response | null {
  const adminKey = process.env.ADMIN_API_KEY;
  if (!adminKey) return json(503, { error: 'ADMIN_API_KEY is not set' });
  const given = req.headers.get('authorization') ?? '';
  return timingSafeEqual(sha256(given), sha256(`Bearer ${adminKey}`)) ? null : json(401, { error: 'Unauthorized' });
}

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
const matching = (value: unknown, pattern: RegExp) => (pattern.test(text(value)) ? text(value) : 'unknown');

async function submit(req: Request, context: Context, body: Record<string, unknown>) {
  // Hidden field that only bots fill in
  if (text(body.website)) return json(201, { ok: true });

  const type = FEEDBACK_TYPES.find((t) => t === body.type);
  const message = text(body.message);
  const contact = text(body.contact);
  if (!type) return json(400, { error: 'Invalid type' });
  if (message.length < MESSAGE_MIN || message.length > MESSAGE_MAX) return json(400, { error: 'Invalid message length' });
  if (contact.length > CONTACT_MAX) return json(400, { error: 'Contact is too long' });

  const report: FeedbackReport = {
    type,
    message,
    page: matching(body.page, /^\/[\w\-/.%]{0,200}$/),
    language: matching(body.language, /^[a-z]{2}$/),
    screen: matching(body.screen, /^\d{1,5}x\d{1,5}$/),
    userAgent: (req.headers.get('user-agent') ?? 'unknown').slice(0, 400),
  };
  const createdAt = new Date().toISOString();
  const entry: FeedbackEntry = {
    ...report,
    id: `${createdAt}_${randomUUID()}`,
    createdAt,
    status: 'open',
    contact: contact || undefined,
    prompt: buildFeedbackPrompt(report),
  };
  await openStore(context).setJSON(entry.id, entry);
  return json(201, { ok: true });
}

async function list(context: Context) {
  const store = openStore(context);
  const { blobs } = await store.list();
  // Ids start with the date, so sorting them sorts by time
  const newest = blobs.map((blob) => blob.key).sort().reverse().slice(0, MAX_LISTED);
  const entries = await Promise.all(newest.map((key) => store.get(key, { type: 'json' })));
  return json(200, { entries: entries.filter(Boolean) });
}

async function setStatus(context: Context, body: Record<string, unknown>) {
  const id = text(body.id);
  if (!id || (body.status !== 'open' && body.status !== 'done')) return json(400, { error: 'Invalid update' });
  const store = openStore(context);
  const entry: FeedbackEntry | null = await store.get(id, { type: 'json' });
  if (!entry) return json(404, { error: 'Not found' });
  await store.setJSON(id, { ...entry, status: body.status });
  return json(200, { ok: true });
}

export default async (req: Request, context: Context) => {
  if (req.method !== 'POST') {
    const denied = checkAdmin(req);
    if (denied) return denied;
  }

  try {
    if (req.method === 'GET') return await list(context);

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') return json(400, { error: 'Invalid JSON' });
    return req.method === 'POST' ? await submit(req, context, body) : await setStatus(context, body);
  } catch (err) {
    console.error('feedback error:', err);
    return json(500, { error: 'Internal server error' });
  }
};

export const config: Config = {
  path: '/api/feedback',
  method: ['GET', 'POST', 'PATCH'],
  // Per visitor: enough for the inbox, too few to flood it
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
