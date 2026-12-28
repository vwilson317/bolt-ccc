import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Check, Copy } from 'lucide-react';
import { FEEDBACK_API, type FeedbackEntry, type FeedbackStatus } from '../lib/feedback';

const KEY_STORAGE = 'ccc_feedback_admin_key';
const TYPE_LABELS = { bug: 'Bug', feature: 'Feature request', other: 'Other' };
const ERRORS: Record<string, string> = {
  401: 'That key is not right.',
  429: 'Too many requests. Wait a minute and try again.',
  503: 'Set ADMIN_API_KEY in the Netlify environment variables, then redeploy.',
};

const request = async (key: string, init: RequestInit = {}) => {
  const res = await fetch(FEEDBACK_API, {
    ...init,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
  });
  if (!res.ok) throw new Error(ERRORS[res.status] ?? `Request failed (${res.status}).`);
  return res.json();
};

/** Private page (admin key) listing feedback, with a prompt to copy for each bug and feature request. */
export default function FeedbackInbox() {
  const [key, setKey] = useState(() => localStorage.getItem(KEY_STORAGE) ?? '');
  const [entries, setEntries] = useState<FeedbackEntry[] | null>(null);
  const [filter, setFilter] = useState<FeedbackStatus>('open');
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState('');

  useEffect(() => {
    if (!key) return;
    let ignore = false;
    request(key)
      .then((data) => {
        if (ignore) return;
        localStorage.setItem(KEY_STORAGE, key);
        setEntries(data.entries);
      })
      .catch((err: Error) => {
        if (ignore) return;
        setError(err.message);
        setKey('');
      });
    return () => { ignore = true; };
  }, [key]);

  const signIn = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setKey(String(new FormData(e.currentTarget).get('key')).trim());
  };

  const signOut = () => {
    localStorage.removeItem(KEY_STORAGE);
    setEntries(null);
    setKey('');
  };

  const copy = async (entry: FeedbackEntry) => {
    try {
      await navigator.clipboard.writeText(entry.prompt ?? '');
      setCopiedId(entry.id);
    } catch {
      setError('Could not copy. Open the prompt and copy it by hand.');
    }
  };

  const update = async (id: string, status: FeedbackStatus) => {
    setError('');
    try {
      await request(key, { method: 'PATCH', body: JSON.stringify({ id, status }) });
      setEntries((all) => all?.map((entry) => (entry.id === id ? { ...entry, status } : entry)) ?? null);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const shown = entries?.filter((entry) => entry.status === filter);

  return (
    <div className="ph-no-capture mx-auto min-h-screen max-w-3xl px-4 py-10 text-gray-900">
      <Helmet>
        <title>Feedback inbox</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="font-display font-black text-3xl">Feedback inbox</h1>
        {entries && <button onClick={signOut} className="py-2 text-sm font-semibold underline">Sign out</button>}
      </div>
      {error && <p role="alert" className="mb-4 font-semibold text-red-700">{error}</p>}

      {!key && (
        <form onSubmit={signIn} className="flex max-w-md flex-col gap-3">
          <label className="font-semibold">
            Admin key
            <input name="key" type="password" required autoComplete="current-password" className="mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-base" />
          </label>
          <button className="rounded-2xl bg-pink-600 px-4 py-3 font-bold text-white hover:bg-pink-700">Open inbox</button>
        </form>
      )}
      {key && !entries && <p>Loading…</p>}

      {shown && (
        <>
          <div className="mb-6 flex gap-2">
            {(['open', 'done'] as const).map((status) => (
              <button
                key={status}
                aria-pressed={filter === status}
                onClick={() => setFilter(status)}
                className={`rounded-full px-4 py-2 text-sm font-bold ${filter === status ? 'bg-slate-950 text-white' : 'bg-gray-200 text-gray-800'}`}
              >
                {status === 'open' ? 'Open' : 'Done'} ({entries?.filter((entry) => entry.status === status).length})
              </button>
            ))}
          </div>
          {shown.length === 0 && <p className="text-gray-700">Nothing here.</p>}
          <ul className="space-y-4">
            {shown.map((entry) => (
              <li key={entry.id} className="rounded-2xl border border-gray-200 bg-white p-5">
                <p className="text-sm text-gray-600">
                  <strong className="text-gray-900">{TYPE_LABELS[entry.type]}</strong> · {entry.page} · {new Date(entry.createdAt).toLocaleString()}
                </p>
                <p className="mt-2 whitespace-pre-wrap break-words">{entry.message}</p>
                {entry.contact && <p className="mt-2 break-words text-sm text-gray-600">Contact: {entry.contact}</p>}
                {entry.prompt && (
                  <details className="mt-3 text-sm">
                    <summary className="cursor-pointer font-semibold">View prompt</summary>
                    <pre className="mt-2 whitespace-pre-wrap break-words rounded-xl bg-gray-100 p-3 text-xs">{entry.prompt}</pre>
                  </details>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  {entry.prompt && (
                    <button onClick={() => copy(entry)} className="flex items-center gap-2 rounded-xl bg-pink-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-pink-700">
                      {copiedId === entry.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copiedId === entry.id ? 'Copied' : 'Copy prompt'}
                    </button>
                  )}
                  <button onClick={() => update(entry.id, entry.status === 'open' ? 'done' : 'open')} className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-bold hover:bg-gray-100">
                    {entry.status === 'open' ? 'Mark as done' : 'Reopen'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
