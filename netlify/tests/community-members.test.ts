import assert from 'node:assert/strict';
import { afterEach, beforeEach, mock, test } from 'node:test';
import handler from '../functions/community-members';
import { diagnose, getServiceConfig } from '../lib/supabaseAdmin';

const jwt = (role: string) =>
  ['{"alg":"HS256"}', JSON.stringify({ role }), 'signature'].map((p) => Buffer.from(p).toString('base64url')).join('.');
const SERVICE_KEY = jwt('service_role');
const ANON_KEY = jwt('anon');
const URL_VALUE = 'https://project.supabase.co';
const CONFIGURED = { VITE_SUPABASE_URL_PROD: URL_VALUE, SUPABASE_SERVICE_ROLE_KEY: SERVICE_KEY };

const originalEnv = process.env;
let logged: string[];

beforeEach(() => {
  logged = [];
  mock.method(console, 'error', (...args: unknown[]) => logged.push(args.map(String).join(' ')));
});

afterEach(() => {
  mock.restoreAll();
  process.env = originalEnv;
});

/** Loads the directory with the given settings and database reply. */
const visit = async (env: Record<string, string>, reply?: () => Response | Promise<Response>) => {
  process.env = { PATH: originalEnv.PATH, ...env };
  const fetchMock = mock.method(globalThis, 'fetch', async () => {
    if (!reply) throw new Error('The database should not be called');
    return reply();
  });
  const response = await handler(new Request('https://site.test/api/community'));
  return { status: response.status, body: await response.json(), log: logged.join('\n'), calls: fetchMock.mock.calls };
};

const dbError = (status: number, body: object) => () => Response.json(body, { status });

const assertUnavailable = (result: Awaited<ReturnType<typeof visit>>, expectedLog: RegExp) => {
  assert.equal(result.status, 503);
  assert.deepEqual(result.body, { error: 'unavailable' });
  assert.match(result.log, expectedLog);
  assert.ok(!result.log.includes(SERVICE_KEY) && !result.log.includes(ANON_KEY), 'a key was logged');
};

test('works with only the production URL name the site already uses', async () => {
  const result = await visit(CONFIGURED, () => Response.json([]));
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { members: [], me: null });
  assert.ok(String(result.calls[0].arguments[0]).startsWith(URL_VALUE));
});

test('resolves the URL in order, and never crosses environments', () => {
  const key = { SUPABASE_SERVICE_ROLE_KEY: SERVICE_KEY };
  const all = { ...key, SUPABASE_URL: 'https://a.co', VITE_SUPABASE_URL_PROD: 'https://b.co', VITE_SUPABASE_URL: 'https://c.co' };
  assert.equal(getServiceConfig(all).url, 'https://a.co');
  assert.equal(getServiceConfig({ ...all, SUPABASE_URL: '' }).url, 'https://b.co');
  assert.equal(getServiceConfig({ ...all, SUPABASE_URL: '', VITE_APP_ENV: 'qa' }).url, 'https://c.co');
  assert.equal(getServiceConfig({ ...CONFIGURED, VITE_APP_ENV: 'production', NETLIFY_DEV: 'true' }).url, URL_VALUE);
  assert.throws(() => getServiceConfig({ ...CONFIGURED, VITE_APP_ENV: 'dev' }), /VITE_SUPABASE_URL_DEV/);
  assert.throws(() => getServiceConfig({ ...CONFIGURED, NETLIFY_DEV: 'true' }), /VITE_SUPABASE_URL_DEV/);
});

test('missing URL', async () => {
  const result = await visit({ SUPABASE_SERVICE_ROLE_KEY: SERVICE_KEY });
  assertUnavailable(result, /URL is missing.*SUPABASE_URL, VITE_SUPABASE_URL_PROD, VITE_SUPABASE_URL/);
  assert.doesNotMatch(result.log, /SERVICE_ROLE_KEY is missing/);
});

test('invalid URL', async () => {
  assertUnavailable(await visit({ ...CONFIGURED, SUPABASE_URL: 'project' }), /SUPABASE_URL is not a valid URL/);
});

test('missing service role key does not fall back to the anon key', async () => {
  const env = { SUPABASE_URL: URL_VALUE, SUPABASE_ANON_KEY: ANON_KEY, VITE_SUPABASE_ANON_KEY: ANON_KEY };
  assertUnavailable(await visit(env), /SUPABASE_SERVICE_ROLE_KEY is missing/);
});

test('public key pasted as the service role key', async () => {
  for (const key of [ANON_KEY, 'sb_publishable_example']) {
    logged = [];
    assertUnavailable(await visit({ ...CONFIGURED, SUPABASE_SERVICE_ROLE_KEY: key }), /holds a public \(anon\) key/);
    mock.restoreAll();
    mock.method(console, 'error', (...args: unknown[]) => logged.push(args.map(String).join(' ')));
  }
});

test('key rejected by Supabase', async () => {
  const reply = dbError(401, { message: 'Invalid API key', hint: 'Double check your API key.' });
  assertUnavailable(await visit(CONFIGURED, reply), /rejected SUPABASE_SERVICE_ROLE_KEY/);
});

test('missing table', async () => {
  const reply = dbError(404, { code: 'PGRST205', message: "Could not find the table 'public.community_members'" });
  assertUnavailable(await visit(CONFIGURED, reply), /table is missing; run the migrations/);
});

test('missing column from a later migration', async () => {
  const reply = dbError(400, { code: '42703', message: 'column community_members.neighborhood does not exist' });
  assertUnavailable(await visit(CONFIGURED, reply), /column is missing.*neighborhood/);
});

test('missing table permission', async () => {
  const reply = dbError(403, { code: '42501', message: 'permission denied for table community_members' });
  assertUnavailable(await visit(CONFIGURED, reply), /permission denied; the service role needs/);
});

test('unexpected errors stay generic and keep member data out of the log', async () => {
  const reply = dbError(400, { code: '23514', message: 'violates check constraint', details: 'Failing row contains (Ana, ana.rio)' });
  const result = await visit(CONFIGURED, reply);
  assert.equal(result.status, 500);
  assert.deepEqual(result.body, { error: 'server' });
  assert.match(result.log, /unexpected \[23514: violates check constraint\]/);
  assert.doesNotMatch(result.log, /ana/i);
});

test('unreachable project', () => {
  const { isSetup, log } = diagnose({ message: 'TypeError: fetch failed', code: '' }, {});
  assert.ok(isSetup);
  assert.match(log, /could not reach Supabase/);
});

test('secrets quoted in an error are redacted', () => {
  const { log } = diagnose(new TypeError(`"${SERVICE_KEY}" is an invalid header value`), { SUPABASE_SERVICE_ROLE_KEY: `${SERVICE_KEY}\n` });
  assert.match(log, /\[redacted\]/);
  assert.ok(!log.includes(SERVICE_KEY));
});
