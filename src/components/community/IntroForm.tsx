import React, { useRef, useState } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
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
  normalizeInstagram,
  todayInRio,
} from '../../data/communityOptions';
import { errorCode, preparePhoto, submitIntro } from '../../services/communityService';
import { trackEvent } from '../../services/posthogAnalyticsService';
import { introPrefill } from '../../utils/introPrefill';

// Only ever send anonymous facts here: no names, handles, orientation or dating preferences.
const track = (name: string, extra: Record<string, unknown> = {}) =>
  trackEvent(name, { ...extra, category: 'Community Members' });

const inputClass =
  'w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-base text-gray-900 focus:border-beach-500 focus:outline-none focus:ring-2 focus:ring-beach-200';
const labelClass = 'mb-1.5 block text-sm font-semibold text-gray-800';

const toggleClass = (selected: boolean) =>
  `rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
    selected ? 'border-beach-500 bg-beach-50 text-beach-800' : 'border-gray-300 bg-white text-gray-700'
  }`;

const IntroForm: React.FC<{ onSubmitted: () => void }> = ({ onSubmitted }) => {
  const { t } = useTranslation();
  const today = todayInRio();
  const started = useRef(false);
  const handleStart = () => {
    if (started.current) return;
    started.current = true;
    track('community_intro_started');
  };
  const [form, setForm] = useState({
    name: introPrefill?.name ?? '',
    age: introPrefill?.age ?? '',
    relationshipStatus: introPrefill?.relationshipStatus ?? '',
    orientation: '',
    funFact: introPrefill?.funFact ?? '',
    instagram: introPrefill?.instagram ?? '',
    visitStart: '',
    visitEnd: '',
    neighborhood: introPrefill?.neighborhood ?? '',
    website: '',
  });
  const [languages, setLanguages] = useState<string[]>(introPrefill?.languages ?? []);
  const [rioStatus, setRioStatus] = useState<'lives' | 'visiting' | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [datingOptIn, setDatingOptIn] = useState(false);
  const [gender, setGender] = useState('');
  const [interestedIn, setInterestedIn] = useState<string[]>([]);
  const [instagramReveal, setInstagramReveal] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const field = (key: keyof typeof form) => ({
    id: `intro-${key}`,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((current) => ({ ...current, [key]: e.target.value })),
  });

  const toggle = (value: string) => (current: string[]) =>
    current.includes(value) ? current.filter((v) => v !== value) : [...current, value];

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      setPhoto(await preparePhoto(file));
    } catch {
      setError('photo');
    } finally {
      setBusy(false);
    }
  };

  const fail = (code: string) => {
    track('community_intro_failed', { reason: code });
    setError(code);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Native validation covers the inputs; these are the custom controls.
    if (!languages.length) return fail('languages');
    if (!rioStatus) return fail('rio');
    if (rioStatus === 'visiting' && (form.visitStart > form.visitEnd || form.visitEnd < today)) return fail('dates');
    if (!normalizeInstagram(form.instagram)) return fail('instagram');
    if (datingOptIn) {
      if (!gender) return fail('gender');
      if (!interestedIn.length) return fail('interested_in');
      if (!instagramReveal) return fail('reveal');
    }

    setBusy(true);
    setError(null);
    try {
      await submitIntro({
        ...form,
        age: Number(form.age),
        languages,
        photo,
        rioStatus,
        datingOptIn,
        gender,
        interestedIn,
        instagramReveal,
        consent,
        importKey: introPrefill?.key,
      });
      track('community_intro_submitted', { joined_dating: datingOptIn, has_photo: !!photo, rio_status: rioStatus });
      onSubmitted();
    } catch (err) {
      fail(errorCode(err));
      setBusy(false);
    }
  };

  const optional = <span className="font-normal text-gray-500"> ({t('community.form.optional')})</span>;

  return (
    <form onSubmit={handleSubmit} onFocus={handleStart} className="ph-no-capture sentry-block mx-auto max-w-lg space-y-6">
      {introPrefill && (
        <p className="rounded-2xl bg-white p-4 text-sm">{t('community.form.prefilled')}</p>
      )}
      <div className="grid grid-cols-[1fr_6rem] gap-3">
        <div>
          <label htmlFor="intro-name" className={labelClass}>{t('community.form.name')}</label>
          <input {...field('name')} required maxLength={MAX_NAME} autoComplete="given-name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="intro-age" className={labelClass}>{t('community.form.age')}</label>
          <input {...field('age')} required type="number" inputMode="numeric" min={MIN_AGE} max={MAX_AGE} step={1} className={inputClass} />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 sm:gap-3">
        <div>
          <label htmlFor="intro-relationshipStatus" className={labelClass}>{t('community.form.relationship')}</label>
          <select {...field('relationshipStatus')} required className={inputClass}>
            <option value="" disabled>{t('community.form.choose')}</option>
            {RELATIONSHIP_STATUSES.map((value) => (
              <option key={value} value={value}>{t(`community.relationship.${value}`)}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="intro-orientation" className={labelClass}>{t('community.form.orientation')}</label>
          <select {...field('orientation')} required className={inputClass}>
            <option value="" disabled>{t('community.form.choose')}</option>
            {ORIENTATIONS.map((value) => (
              <option key={value} value={value}>{t(`community.orientation.${value}`)}</option>
            ))}
          </select>
          <p className="mt-1 text-xs text-gray-500">{t('community.form.orientationHint')}</p>
        </div>
      </div>

      <fieldset>
        <legend className={labelClass}>{t('community.form.languages')}</legend>
        <div className="flex flex-wrap gap-2">
          {SPOKEN_LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              aria-pressed={languages.includes(l.code)}
              onClick={() => setLanguages(toggle(l.code))}
              className={toggleClass(languages.includes(l.code))}
            >
              <span aria-hidden="true">{l.flag}</span> {l.name}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={labelClass}>{t('community.form.rio')}</legend>
        <div className="grid grid-cols-2 gap-2">
          {(['lives', 'visiting'] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={rioStatus === value}
              onClick={() => setRioStatus(value)}
              className={toggleClass(rioStatus === value)}
            >
              {t(`community.form.${value}`)}
            </button>
          ))}
        </div>
        {rioStatus === 'visiting' && (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <label htmlFor="intro-visitStart" className={labelClass}>{t('community.form.start')}</label>
              <input {...field('visitStart')} required type="date" className={inputClass} />
            </div>
            <div className="min-w-0">
              <label htmlFor="intro-visitEnd" className={labelClass}>{t('community.form.end')}</label>
              <input {...field('visitEnd')} required type="date" min={form.visitStart > today ? form.visitStart : today} className={inputClass} />
            </div>
          </div>
        )}
      </fieldset>

      <div>
        <label htmlFor="intro-neighborhood" className={labelClass}>{t('community.form.neighborhood')}</label>
        <select {...field('neighborhood')} required className={inputClass}>
          <option value="" disabled>{t('community.form.choose')}</option>
          {NEIGHBORHOODS.map((n) => (
            <option key={n.id} value={n.id}>{n.name}</option>
          ))}
          {NEIGHBORHOOD_FALLBACKS.map((value) => (
            <option key={value} value={value}>{t(`community.neighborhood.${value}`)}</option>
          ))}
        </select>
        <p className="mt-1 text-xs text-gray-500">{t('community.form.neighborhoodHint')}</p>
      </div>

      <div>
        <label htmlFor="intro-funFact" className={labelClass}>{t('community.form.funFact')}</label>
        <textarea {...field('funFact')} required rows={3} maxLength={MAX_FUN_FACT} className={inputClass} />
      </div>

      <div>
        <label htmlFor="intro-instagram" className={labelClass}>Instagram</label>
        <input {...field('instagram')} required placeholder="@" autoCapitalize="none" autoCorrect="off" spellCheck={false} className={inputClass} />
        <p className="mt-1 text-xs text-gray-500">{t('community.form.instagramHint')}</p>
      </div>

      <div>
        <span className={labelClass}>{t('community.form.photo')}{optional}</span>
        <div className="flex items-center gap-4">
          {photo && <img src={`data:image/jpeg;base64,${photo}`} alt="" className="h-20 w-20 rounded-xl object-cover" />}
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-gray-400 bg-white px-4 py-3 text-sm font-medium text-gray-700 focus-within:ring-2 focus-within:ring-beach-300">
            <Camera className="h-5 w-5" />
            {t(photo ? 'community.form.changePhoto' : 'community.form.addPhoto')}
            <input type="file" accept="image/*" onChange={handlePhoto} className="sr-only" />
          </label>
          {photo && (
            <button type="button" onClick={() => setPhoto(null)} className="py-2 text-sm text-gray-600 underline">
              {t('community.form.removePhoto')}
            </button>
          )}
        </div>
      </div>

      {/* Honeypot for bots */}
      <div className="hidden" aria-hidden="true">
        <input {...field('website')} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="space-y-3">
        <label className="flex cursor-pointer gap-3 rounded-xl border border-beach-200 bg-beach-50 p-4">
          <input type="checkbox" checked={datingOptIn} onChange={(e) => setDatingOptIn(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-beach-600" />
          <span>
            <span className="block font-semibold text-gray-900">{t('community.form.dating')}</span>
            <span className="text-sm text-gray-700">{t('community.form.datingHint')}</span>
          </span>
        </label>
        {datingOptIn && (
          <div className="space-y-5 rounded-xl border border-beach-200 p-4">
            <fieldset>
              <legend className={labelClass}>{t('community.form.gender')}</legend>
              <div className="flex flex-wrap gap-2">
                {GENDERS.map((value) => (
                  <button key={value} type="button" aria-pressed={gender === value} onClick={() => setGender(value)} className={toggleClass(gender === value)}>
                    {t(`community.gender.${value}`)}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className={labelClass}>{t('community.form.interestedIn')}</legend>
              <div className="flex flex-wrap gap-2">
                {GENDERS.map((value) => (
                  <button key={value} type="button" aria-pressed={interestedIn.includes(value)} onClick={() => setInterestedIn(toggle(value))} className={toggleClass(interestedIn.includes(value))}>
                    {t(`community.interestedIn.${value}`)}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-xs text-gray-500">{t('community.form.interestedInHint')}</p>
            </fieldset>
            <fieldset>
              <legend className={labelClass}>{t('community.form.reveal')}</legend>
              <div className="grid gap-2">
                {INSTAGRAM_REVEALS.map((value) => (
                  <button key={value} type="button" aria-pressed={instagramReveal === value} onClick={() => setInstagramReveal(value)} className={`text-left ${toggleClass(instagramReveal === value)}`}>
                    {t(`community.reveal.${value}`)}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        )}
        <label className="flex cursor-pointer gap-3 px-4 text-sm text-gray-700">
          <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-beach-600" />
          {t('community.form.consent')}
        </label>
      </div>

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{t(`community.errors.${error}`)}</p>}

      <button
        type="submit"
        disabled={busy}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-beach-600 px-5 py-4 font-semibold text-white transition-colors hover:bg-beach-700 disabled:opacity-60"
      >
        {busy && <Loader2 className="h-5 w-5 animate-spin" />}
        {t('community.form.submit')}
      </button>
    </form>
  );
};

export default IntroForm;
