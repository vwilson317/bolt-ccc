import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, Copy, ExternalLink, MessageCircle, Share2 } from 'lucide-react';
import LanguageSelect from '../components/LanguageSelect';
import SEOHead from '../components/SEOHead';
import SiteHeader from '../components/alva/SiteHeader';
import { FREE_TICKET_COPY } from '../data/freeTicketCopy';
import { LOCALES, type SupportedLanguage } from '../i18n/landing';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, WHATSAPP_URL, handleCTAClick } from '../lib/alva';
import { copyText } from '../lib/clipboard';
import {
  CONTACT_WHATSAPP, EVENT_END, EVENT_PATH, EVENT_SHARE_IMAGE, EVENT_STORY_IMAGE, FREE_TICKET_PATH, RAFFLE_END,
} from '../lib/reveillon';
import { trackCTAClick } from '../services/posthogAnalyticsService';

const BUTTON = 'flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 font-bold transition-colors';
const PRIMARY = `${BUTTON} bg-pink-600 text-white hover:bg-pink-700`;
const SECONDARY = `${BUTTON} border border-pink-200 bg-pink-50 text-pink-800 hover:bg-pink-100`;
const WHATSAPP = `${BUTTON} bg-green-700 text-white hover:bg-green-800`;
const FIELD = 'mt-1.5 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-base font-normal';

const whatsappLink = (text: string, number = '') => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
const withHandle = (text: string) => text.replace('HANDLE', INSTAGRAM_HANDLE);

const Step: React.FC<{ number: number; title: string; body: string; children: React.ReactNode }> = ({ number, title, body, children }) => (
  <li className="flex gap-4">
    <span aria-hidden="true" className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-slate-950 font-display font-black text-white">
      {number}
    </span>
    <div className="min-w-0 flex-1">
      <h2 className="font-display font-black text-2xl">{title}</h2>
      <p className="mt-1 mb-4 break-words text-gray-700">{withHandle(body)}</p>
      <div className="space-y-3">{children}</div>
    </div>
  </li>
);

/** Ticket raffle: steps to enter. Not linked from the site: the link is sent to people directly. */
export default function FreeTicket() {
  const { i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage ?? 'en') as SupportedLanguage;
  const t = FREE_TICKET_COPY[lang];
  const [eventIsOver] = useState(() => Date.now() >= EVENT_END);
  const [isClosed, setIsClosed] = useState(() => Date.now() >= RAFFLE_END);
  const [flyer, setFlyer] = useState<File | null>(null);
  const [copied, setCopied] = useState(false);

  // Loaded early because phones only allow sharing right after the tap
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    fetch(EVENT_STORY_IMAGE)
      .then((res) => (res.ok ? res.blob() : Promise.reject(new Error(String(res.status)))))
      .then((blob) => {
        const file = new File([blob], 'reveillon-solteiros.jpg', { type: 'image/jpeg' });
        if (navigator.canShare?.({ files: [file] })) setFlyer(file);
      })
      .catch(() => { /* The image on the page can still be saved */ });
  }, []);

  if (eventIsOver) return <Navigate to="/" replace />;

  const shareFlyer = async () => {
    if (!flyer) return;
    trackCTAClick('free_ticket_flyer', 'Share flyer', FREE_TICKET_PATH);
    await navigator.share({ files: [flyer] }).catch(() => { /* The visitor closed the share menu */ });
  };

  const copyHandle = async () => {
    trackCTAClick('free_ticket_copy_handle', 'Copy handle', FREE_TICKET_PATH);
    setCopied(await copyText(INSTAGRAM_HANDLE));
  };

  const claim = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (Date.now() >= RAFFLE_END) {
      setIsClosed(true);
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    const form = new FormData(e.currentTarget);
    const user = `@${String(form.get('instagram')).trim().replace(/^@+/, '')}`;
    const friends = String(form.get('friends')).trim();
    const message = t.claim.message.replace('USER', () => user).replace('FRIEND', () => friends);
    handleCTAClick('free_ticket_claim', 'Enter raffle', FREE_TICKET_PATH, whatsappLink(message, CONTACT_WHATSAPP));
  };

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <SEOHead title={t.seoTitle} description={t.seoDescription} image={EVENT_SHARE_IMAGE} imageWidth={1200} imageHeight={630} locale={LOCALES[lang]} />
      <Helmet>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="bg-slate-950 text-white">
        <div className="relative mx-auto max-w-5xl">
          <SiteHeader variant="minimal" />
          <LanguageSelect />
        </div>
        <div className="mx-auto max-w-2xl px-4 pt-4 pb-12">
          <h1 className="mb-3 font-display font-black text-4xl sm:text-5xl">{t.title}</h1>
          <p className="text-lg text-white/80">{t.intro}</p>
          <p className="mt-4 font-bold text-yellow-300">{t.winners}</p>
          <p className="mt-1 text-white/80">{t.eventInfo}</p>
        </div>
      </div>

      <main className="mx-auto max-w-2xl px-4 pt-12 pb-28">
        {isClosed ? (
          <section>
            <h2 className="mb-2 font-display font-black text-2xl">{t.closed.title}</h2>
            <p className="text-gray-700">{t.closed.body}</p>
          </section>
        ) : (
        <>
        <ol className="space-y-12">
          <Step number={1} title={t.follow.title} body={t.follow.body}>
            <button onClick={() => handleCTAClick('free_ticket_follow', 'Follow', FREE_TICKET_PATH, INSTAGRAM_URL)} className={PRIMARY}>
              <ExternalLink className="w-5 h-5" />
              {t.follow.button}
            </button>
          </Step>

          <Step number={2} title={t.story.title} body={t.story.body}>
            <img src={EVENT_STORY_IMAGE} alt={t.story.imageAlt} width={1080} height={1920} className="mx-auto h-auto w-56 rounded-2xl" />
            <p className="text-center text-sm text-gray-600">{t.story.saveHint}</p>
            {flyer && (
              <button onClick={shareFlyer} className={PRIMARY}>
                <Share2 className="w-5 h-5" />
                {t.story.share}
              </button>
            )}
            <button onClick={copyHandle} className={SECONDARY}>
              {copied ? <Check className="w-5 h-5 flex-shrink-0" /> : <Copy className="w-5 h-5 flex-shrink-0" />}
              <span className="min-w-0 break-words">{copied ? t.story.copied : withHandle(t.story.copy)}</span>
            </button>
          </Step>

          <Step number={3} title={t.invite.title} body={t.invite.body}>
            <button
              onClick={() => handleCTAClick('free_ticket_invite', 'Invite', FREE_TICKET_PATH, whatsappLink(t.invite.message.replace('GROUP', WHATSAPP_URL)))}
              className={WHATSAPP}
            >
              <MessageCircle className="w-5 h-5" />
              {t.invite.button}
            </button>
          </Step>

          <Step number={4} title={t.claim.title} body={t.claim.body}>
            <form onSubmit={claim} className="ph-no-capture space-y-4">
              <label className="block text-sm font-semibold">
                {t.claim.instagram}
                <input name="instagram" required maxLength={31} pattern="\s*@?[A-Za-z0-9._]+\s*" placeholder="@" autoCapitalize="none" autoCorrect="off" spellCheck={false} className={FIELD} />
              </label>
              <label className="block text-sm font-semibold">
                {t.claim.friend}
                <input name="friends" required maxLength={500} pattern=".*\S.*" autoComplete="off" className={FIELD} />
              </label>
              <p className="font-semibold">{t.claim.attach}</p>
              <button type="submit" className={WHATSAPP}>
                <MessageCircle className="w-5 h-5 flex-shrink-0" />
                {t.claim.button}
              </button>
            </form>
          </Step>
        </ol>

        <section className="mt-14 rounded-2xl bg-gray-100 p-5">
          <h2 className="mb-2 font-display font-black text-xl">{t.rulesTitle}</h2>
          <ul className="list-disc space-y-1.5 pl-5 text-gray-700">
            {t.rules.map((rule) => <li key={rule}>{rule}</li>)}
          </ul>
        </section>
        </>
        )}
        <Link
          to={`${EVENT_PATH}#ingresso`}
          onClick={() => trackCTAClick('free_ticket_buy', 'Buy instead', FREE_TICKET_PATH)}
          className="mt-8 block py-3 text-center font-semibold text-pink-700 underline underline-offset-4"
        >
          {t.buy}
        </Link>
      </main>
    </div>
  );
}
