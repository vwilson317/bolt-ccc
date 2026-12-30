/**
 * Service-role Supabase client for functions that read private tables, plus
 * diagnostics that name the setting or migration to fix.
 *
 * Diagnostics go to the function log only. They never contain secret values, and
 * visitors never see them.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

type Env = Record<string, string | undefined>;

const KEY_NAME = 'SUPABASE_SERVICE_ROLE_KEY';

/** The site can't reach its database until someone fixes the setup. The message is safe to log. */
export class SupabaseSetupError extends Error {}

const read = (env: Env, name: string) => env[name]?.trim() || undefined;

/** Same environment names as src/lib/runtimeEnv.ts: deployed sites default to prod. */
const getAppEnv = (env: Env) => {
  const value = (env.VITE_APP_ENV ?? '').trim().toLowerCase();
  if (value === 'development') return 'dev';
  if (['dev', 'qa', 'uat', 'prod'].includes(value)) return value;
  return env.NETLIFY_DEV === 'true' && value !== 'production' ? 'dev' : 'prod';
};

/**
 * SUPABASE_URL first, then the same order the website uses (src/lib/supabase.ts).
 * Only the current environment's URL is considered, so a dev or QA site never
 * reaches the production database by accident.
 */
export const supabaseUrlNames = (env: Env = process.env) => [
  'SUPABASE_URL',
  `VITE_SUPABASE_URL_${getAppEnv(env).toUpperCase()}`,
  'VITE_SUPABASE_URL',
];

/** True for the publishable/anon key, which must never stand in for the service role key. */
const isPublicKey = (key: string) => {
  if (key.startsWith('sb_publishable_')) return true;
  try {
    const { role } = JSON.parse(Buffer.from(key.split('.')[1] ?? '', 'base64url').toString());
    return role !== 'service_role';
  } catch {
    return false; // Not a JWT, e.g. an sb_secret_ key
  }
};

export const getServiceConfig = (env: Env = process.env) => {
  const urlNames = supabaseUrlNames(env);
  const urlName = urlNames.find((name) => read(env, name));
  const key = read(env, KEY_NAME);

  const problems: string[] = [];
  if (!urlName) problems.push(`the Supabase URL is missing (set one of ${urlNames.join(', ')})`);
  else if (!/^https?:\/\/[^\s/]+/i.test(read(env, urlName)!)) problems.push(`${urlName} is not a valid URL`);
  if (!key) problems.push(`${KEY_NAME} is missing`);
  else if (isPublicKey(key)) problems.push(`${KEY_NAME} holds a public (anon) key instead of the service role key`);
  if (problems.length) throw new SupabaseSetupError(problems.join('; '));

  return { url: read(env, urlName!)!, key: key! };
};

export const createServiceClient = (): SupabaseClient => {
  const { url, key } = getServiceConfig();
  return createClient(url, key, { auth: { persistSession: false } });
};

/** What to fix, when a database error means the setup is wrong rather than the request. */
const setupProblem = (code: string, message: string): string | null => {
  if (/invalid api key|no api key/i.test(message) || /^PGRST30[0-3]$/.test(code)) {
    return `Supabase rejected ${KEY_NAME}; check that it is current and from the same project as the URL`;
  }
  if (code === '42P01' || code === 'PGRST205') return 'a table is missing; run the migrations in supabase/migrations';
  if (code === '42703' || code === 'PGRST204') return 'a column is missing; run the newest migrations in supabase/migrations';
  if (code === '42501') return 'permission denied; the service role needs the GRANTs in supabase/migrations';
  if (/fetch failed/i.test(message)) return 'could not reach Supabase; check the URL and that the project is not paused';
  return null;
};

/** Removes every configured secret from text, in case a library quotes one in its error. */
const redact = (text: string, env: Env) =>
  Object.entries(env)
    .filter(([name, value]) => /KEY|SECRET|TOKEN|PASSWORD/i.test(name) && value && value.trim().length >= 8)
    .reduce((result, [, value]) => result.replaceAll(value!.trim(), '[redacted]'), text);

/**
 * Splits an error into whether it is a setup problem, and a line that is safe to log.
 * `details` and `hint` are left out on purpose: Postgres can put a member's row in them.
 */
export const diagnose = (error: unknown, env: Env = process.env): { isSetup: boolean; log: string } => {
  if (error instanceof SupabaseSetupError) return { isSetup: true, log: `setup: ${error.message}` };
  const { code, message, name } = (error ?? {}) as { code?: unknown; message?: unknown; name?: unknown };
  const codeText = typeof code === 'string' ? code : '';
  const text = typeof message === 'string' ? message : 'no message';
  const problem = setupProblem(codeText, text);
  const label = codeText || (typeof name === 'string' && name) || 'error';
  return { isSetup: !!problem, log: redact(`${problem ? `setup: ${problem}` : 'unexpected'} [${label}: ${text}]`, env) };
};
