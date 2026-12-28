import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MessageSquarePlus, X } from 'lucide-react';
import type { SupportedLanguage } from '../i18n/landing';
import {
  CONTACT_MAX, FEEDBACK_API, FEEDBACK_TYPES, MESSAGE_MAX, MESSAGE_MIN, type FeedbackType,
} from '../lib/feedback';
import { trackEvent } from '../services/posthogAnalyticsService';

interface Copy {
  button: string;
  title: string;
  types: Record<FeedbackType, string>;
  message: string;
  placeholders: Record<FeedbackType, string>;
  contact: string;
  contactHint: string;
  send: string;
  sending: string;
  thanks: string;
  thanksBody: string;
  error: string;
  close: string;
}

const COPY: Record<SupportedLanguage, Copy> = {
  pt: {
    button: 'Feedback',
    title: 'Envie seu feedback',
    types: { bug: 'Problema', feature: 'Ideia', other: 'Outro' },
    message: 'Mensagem',
    placeholders: {
      bug: 'O que você tentou fazer e o que aconteceu?',
      feature: 'O que você gostaria de ver no site?',
      other: 'O que você quer nos contar?',
    },
    contact: 'WhatsApp ou e-mail (opcional)',
    contactHint: 'Só para a gente responder. Não fica público.',
    send: 'Enviar',
    sending: 'Enviando…',
    thanks: 'Obrigado!',
    thanksBody: 'Recebemos seu feedback.',
    error: 'Não foi possível enviar. Tente de novo em um minuto.',
    close: 'Fechar',
  },
  en: {
    button: 'Feedback',
    title: 'Send us feedback',
    types: { bug: 'Problem', feature: 'Idea', other: 'Other' },
    message: 'Message',
    placeholders: {
      bug: 'What were you trying to do, and what happened?',
      feature: 'What would you like to see on the site?',
      other: 'What would you like to tell us?',
    },
    contact: 'WhatsApp or email (optional)',
    contactHint: 'Only so we can reply. It stays private.',
    send: 'Send',
    sending: 'Sending…',
    thanks: 'Thank you!',
    thanksBody: 'We got your feedback.',
    error: "We couldn't send it. Try again in a minute.",
    close: 'Close',
  },
  es: {
    button: 'Feedback',
    title: 'Envíanos tu opinión',
    types: { bug: 'Problema', feature: 'Idea', other: 'Otro' },
    message: 'Mensaje',
    placeholders: {
      bug: '¿Qué intentabas hacer y qué pasó?',
      feature: '¿Qué te gustaría ver en el sitio?',
      other: '¿Qué nos quieres contar?',
    },
    contact: 'WhatsApp o correo (opcional)',
    contactHint: 'Solo para poder responderte. No se hace público.',
    send: 'Enviar',
    sending: 'Enviando…',
    thanks: '¡Gracias!',
    thanksBody: 'Recibimos tu mensaje.',
    error: 'No pudimos enviarlo. Inténtalo de nuevo en un minuto.',
    close: 'Cerrar',
  },
  fr: {
    button: 'Feedback',
    title: 'Donnez-nous votre avis',
    types: { bug: 'Problème', feature: 'Idée', other: 'Autre' },
    message: 'Message',
    placeholders: {
      bug: 'Que vouliez-vous faire, et que s’est-il passé ?',
      feature: 'Qu’aimeriez-vous voir sur le site ?',
      other: 'Que voulez-vous nous dire ?',
    },
    contact: 'WhatsApp ou e-mail (facultatif)',
    contactHint: 'Uniquement pour vous répondre. Cela reste privé.',
    send: 'Envoyer',
    sending: 'Envoi…',
    thanks: 'Merci !',
    thanksBody: 'Nous avons bien reçu votre message.',
    error: 'L’envoi a échoué. Réessayez dans une minute.',
    close: 'Fermer',
  },
};

const FIELD = 'mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-base text-gray-900 placeholder-gray-500';

/** Floating button that opens the feedback form. Entries are read at /feedback-inbox. */
const FeedbackButton: React.FC = () => {
  const { i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage ?? 'en') as SupportedLanguage;
  const t = COPY[lang];
  const dialog = useRef<HTMLDialogElement>(null);
  const [type, setType] = useState<FeedbackType>('bug');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const open = () => {
    if (status !== 'sending') setStatus('idle');
    dialog.current?.showModal();
    trackEvent('feedback_opened', { page: window.location.pathname, category: 'Feedback' });
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus('sending');
    const page = window.location.pathname;
    try {
      const res = await fetch(FEEDBACK_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          message: form.get('message'),
          contact: form.get('contact'),
          website: form.get('website'),
          page,
          language: lang,
          screen: `${window.innerWidth}x${window.innerHeight}`,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus('sent');
      trackEvent('feedback_submitted', { type, page, category: 'Feedback' });
    } catch (err) {
      setStatus('error');
      trackEvent('feedback_failed', { type, page, reason: err instanceof Error ? err.message : 'unknown', category: 'Feedback' });
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 flex items-center gap-2 rounded-full border border-white/20 bg-slate-950 px-4 py-3 text-sm font-bold text-white shadow-lg transition-colors hover:bg-slate-800"
      >
        <MessageSquarePlus className="w-5 h-5" aria-hidden="true" />
        {t.button}
      </button>

      {/* ph-no-capture keeps what people write out of session recordings */}
      <dialog
        ref={dialog}
        aria-labelledby="feedback-title"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="ph-no-capture m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-3xl bg-white p-0 text-gray-900 shadow-2xl backdrop:bg-black/60"
      >
        <div className="p-6">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 id="feedback-title" className="font-display font-black text-2xl">
              {status === 'sent' ? t.thanks : t.title}
            </h2>
            <button type="button" onClick={() => dialog.current?.close()} aria-label={t.close} className="-mr-2 rounded-full p-2 hover:bg-gray-100">
              <X className="w-5 h-5" />
            </button>
          </div>

          {status === 'sent' ? (
            <p role="status" className="text-gray-700">{t.thanksBody}</p>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="flex gap-2">
                {FEEDBACK_TYPES.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={type === option}
                    onClick={() => setType(option)}
                    className={`flex-1 rounded-xl px-2 py-2.5 text-sm font-bold transition-colors ${
                      type === option ? 'bg-pink-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {t.types[option]}
                  </button>
                ))}
              </div>
              <label className="block text-sm font-semibold">
                {t.message}
                <textarea name="message" required minLength={MESSAGE_MIN} maxLength={MESSAGE_MAX} rows={5} placeholder={t.placeholders[type]} className={`${FIELD} resize-none font-normal`} />
              </label>
              <label className="block text-sm font-semibold">
                {t.contact}
                <input name="contact" type="text" maxLength={CONTACT_MAX} aria-describedby="feedback-contact-hint" className={`${FIELD} font-normal`} />
              </label>
              <p id="feedback-contact-hint" className="!mt-1.5 text-sm text-gray-600">{t.contactHint}</p>
              <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              {status === 'error' && <p role="alert" className="text-sm font-semibold text-red-700">{t.error}</p>}
              <button type="submit" disabled={status === 'sending'} className="w-full rounded-2xl bg-pink-600 px-4 py-3.5 font-bold text-white transition-colors hover:bg-pink-700 disabled:opacity-60">
                {status === 'sending' ? t.sending : t.send}
              </button>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
};

export default FeedbackButton;
