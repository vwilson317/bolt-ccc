import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Ticket } from 'lucide-react';
import FaqContent from '../components/FaqContent';
import LanguageSelect from '../components/LanguageSelect';
import SEOHead from '../components/SEOHead';
import SiteHeader from '../components/alva/SiteHeader';
import { FAQ_COPY } from '../data/faqCopy';
import { LOCALES, type SupportedLanguage } from '../i18n/landing';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, WHATSAPP_URL, handleCTAClick } from '../lib/alva';
import { EVENT_PATH, EVENT_SHARE_IMAGE } from '../lib/reveillon';
import { trackCTAClick } from '../services/posthogAnalyticsService';

const PATH = '/faq';

export default function Faq() {
  const { i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage ?? 'en') as SupportedLanguage;
  const t = FAQ_COPY[lang];

  // Braces matter: newer browsers return a promise from scrollTo, which React would treat as a cleanup function
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <SEOHead title={t.seoTitle} description={t.seoDescription} image={EVENT_SHARE_IMAGE} imageWidth={1200} imageHeight={630} locale={LOCALES[lang]} />

      <div className="bg-slate-950 text-white">
        <div className="relative mx-auto max-w-5xl">
          <SiteHeader variant="minimal" />
          <LanguageSelect />
        </div>
        <div className="mx-auto max-w-2xl px-4 pt-4 pb-12">
          <h1 className="font-display font-black text-4xl sm:text-5xl mb-3">{t.title}</h1>
          <p className="text-lg text-white/80">{t.intro}</p>
        </div>
      </div>

      <main className="mx-auto max-w-2xl px-4 py-12">
        <FaqContent page={PATH}>
          <Link
            to={`${EVENT_PATH}#ingresso`}
            onClick={() => trackCTAClick('faq_ticket', 'Get ticket', PATH)}
            className="-mt-4 mb-14 flex items-center justify-center gap-2 rounded-2xl bg-pink-600 px-6 py-4 font-display text-lg font-black text-white transition-colors hover:bg-pink-700"
          >
            <Ticket className="w-5 h-5" />
            {t.ticket}
          </Link>
        </FaqContent>

        <div className="text-center">
          <button
            onClick={() => handleCTAClick('faq_whatsapp_group', 'WhatsApp group', PATH, WHATSAPP_URL)}
            className="mt-3 w-full rounded-2xl border border-green-200 bg-green-50 px-4 py-3.5 font-semibold text-green-800 transition-colors hover:bg-green-100"
          >
            {t.group}
          </button>
          <button
            onClick={() => handleCTAClick('faq_instagram', 'Instagram', PATH, INSTAGRAM_URL)}
            className="mt-3 px-4 py-3 font-semibold text-pink-700 underline underline-offset-4"
          >
            {INSTAGRAM_HANDLE}
          </button>
        </div>
      </main>
    </div>
  );
}
