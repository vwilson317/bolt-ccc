import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, Calendar, Clock, Ticket, Copy, CheckCircle2, MessageCircle, Users, Umbrella, ExternalLink } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { trackEvent, trackCTAClick } from '../services/posthogAnalyticsService';
import { buildPixCode } from '../utils/pixUtils';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, WHATSAPP_URL, handleCTAClick, openExternalLink } from '../lib/alva';
import { EVENT_FLYER, EVENT_ID, EVENT_PATH, EVENT_START } from '../lib/reveillon';
import SEOHead from '../components/SEOHead';
import SiteHeader from '../components/alva/SiteHeader';

const PRICE = 70;

const PIX_KEY = '+5521990532728';
const PIX_DISPLAY = '(21) 99053-2728';
const PIX_CODE = buildPixCode(PIX_KEY, PRICE, 'Carioca Coastal Club', 'Rio de Janeiro');
const WA_NUMBER = '5521990532728';

const MAPS_URL = 'https://maps.google.com/?q=Posto+9+Ipanema+Rio+de+Janeiro';

const COPY = {
  pt: {
    seoTitle: 'Réveillon Encontro de Solteiros · 31 de dezembro · Ipanema',
    seoDescription: 'Encontro de solteiros no Posto 9, Ipanema, dia 31 de dezembro às 8h. R$70 com drink de boas-vindas e cadeira para o dia todo.',
    flyerAlt: 'Flyer do Réveillon Encontro de Solteiros',
    title: 'Encontro de Solteiros',
    intro: 'Solteiro(a) no Réveillon? Venha passar o último dia do ano na praia e conhecer gente nova.',
    units: ['Dias', 'Horas', 'Min', 'Seg'],
    date: 'Quinta, 31 de dezembro',
    time: 'A partir das 8h',
    place: 'Posto 9, Ipanema',
    cta: 'Garantir minha vaga · R$70',
    ticketTitle: 'Garanta sua vaga',
    perPerson: 'por pessoa',
    includes: ['🍹 Drink de boas-vindas', '🏖️ Cadeira para o dia todo'],
    card: '💳 Cartão',
    copyKey: 'Copiar chave',
    copied: 'Copiado!',
    receipt: 'Enviar comprovante no WhatsApp',
    pixHelp: 'Pague R$70 no PIX e envie o comprovante pelo botão acima.',
    payCard: 'Pagar R$70 no cartão',
    redirecting: 'Redirecionando…',
    secure: 'Pagamento seguro via Stripe',
    checkoutError: 'Não foi possível abrir o pagamento. Tente novamente ou use o PIX.',
    paid: '🎉 Vaga garantida!',
    paidSub: 'Nos vemos no Posto 9, dia 31 às 8h.',
    cancelled: 'Pagamento cancelado. Você pode tentar de novo quando quiser.',
    share: 'Chamar um amigo',
    calendar: 'Salvar na agenda',
    community: {
      title: 'Quem somos',
      body: 'O Carioca Coastal Club é uma comunidade de praia no Rio. A gente se encontra na areia para curtir o dia, fazer amigos e viver a cidade em boa companhia.',
      members: 'Mais de 250 membros',
      meetups: 'Encontros em barracas diferentes, com anfitriões da própria comunidade',
      instagram: 'Veja como são nossos encontros no Instagram',
      whatsapp: 'Entrar no grupo do WhatsApp',
    },
    receiptMessage: 'Oi! Acabei de pagar R$70 via PIX para o Réveillon Encontro de Solteiros (31 de dezembro). Segue o comprovante 👇',
    shareMessage: '🎆 Réveillon Encontro de Solteiros! 31 de dezembro, 8h, Posto 9, Ipanema. R$70:',
  },
  en: {
    seoTitle: "New Year's Eve Singles Meetup · December 31 · Ipanema",
    seoDescription: 'Singles meetup at Posto 9, Ipanema, on December 31 at 8 AM. R$70 includes a welcome drink and a chair for the day.',
    flyerAlt: "Flyer for the New Year's Eve singles meetup",
    title: 'Singles Meetup',
    intro: "Single this New Year's Eve? Spend the last day of the year on the beach and meet new people.",
    units: ['Days', 'Hours', 'Min', 'Sec'],
    date: 'Thursday, December 31',
    time: 'Starts at 8 AM',
    place: 'Posto 9, Ipanema',
    cta: 'Get your ticket · R$70',
    ticketTitle: 'Secure your spot',
    perPerson: 'per person',
    includes: ['🍹 Welcome drink', '🏖️ Chair for the day'],
    card: '💳 Card',
    copyKey: 'Copy key',
    copied: 'Copied!',
    receipt: 'Send receipt on WhatsApp',
    pixHelp: 'Pay R$70 by PIX, then send your receipt with the button above.',
    payCard: 'Pay R$70 by card',
    redirecting: 'Redirecting…',
    secure: 'Secure checkout via Stripe',
    checkoutError: 'Could not open checkout. Please try again or use PIX.',
    paid: "🎉 You're in!",
    paidSub: 'See you at Posto 9 on the 31st at 8 AM.',
    cancelled: "Payment cancelled. Try again whenever you're ready.",
    share: 'Tell a friend',
    calendar: 'Add to calendar',
    community: {
      title: 'Who we are',
      body: 'Carioca Coastal Club is a beach community in Rio. We get together on the sand to enjoy the day, make friends and share the city in good company.',
      members: 'More than 250 members',
      meetups: 'Meetups at different barracas, hosted by people from the community',
      instagram: 'See what our meetups look like on Instagram',
      whatsapp: 'Join us on WhatsApp',
    },
    receiptMessage: "Hi! I just paid R$70 by PIX for the New Year's Eve Singles Meetup (December 31). Here is my receipt 👇",
    shareMessage: "🎆 New Year's Eve Singles Meetup! December 31, 8 AM, Posto 9, Ipanema. R$70:",
  },
};

// The async clipboard API can be missing or blocked in in-app browsers
const copyText = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const input = document.createElement('textarea');
    input.value = text;
    input.style.position = 'fixed';
    input.style.opacity = '0';
    document.body.appendChild(input);
    input.select();
    const ok = document.execCommand('copy');
    input.remove();
    return ok;
  }
};

const track = (name: string, extra = {}) =>
  trackEvent(name, { event_name: EVENT_ID, category: 'Event', ...extra });

const Countdown: React.FC<{ units: string[] }> = ({ units }) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const seconds = Math.floor((EVENT_START - now) / 1000);
  if (seconds <= 0) return null;

  const values = [
    Math.floor(seconds / 86400),
    Math.floor((seconds % 86400) / 3600),
    Math.floor((seconds % 3600) / 60),
    seconds % 60,
  ];

  return (
    <div className="flex justify-center lg:justify-start gap-6 mb-8">
      {values.map((value, i) => (
        <div key={units[i]} className="flex flex-col items-center">
          <span className="font-display font-black text-3xl tabular-nums text-yellow-300">
            {String(value).padStart(2, '0')}
          </span>
          <span className="text-xs text-white/70 mt-1">{units[i]}</span>
        </div>
      ))}
    </div>
  );
};

export default function ReveillonSingles() {
  const { i18n } = useTranslation();
  const isPt = Boolean(i18n.language?.startsWith('pt'));
  const t = isPt ? COPY.pt : COPY.en;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [payTab, setPayTab] = useState<'pix' | 'card'>('pix');
  const [pixCopied, setPixCopied] = useState(false);

  const params = new URLSearchParams(window.location.search);
  const success = params.get('success') === 'true';
  const cancelled = params.get('cancelled') === 'true';

  useEffect(() => {
    track('event_landing_page_viewed', { event_date: '2026-12-31' });
    if (success) track('ticket_purchase_success');
    if (cancelled) track('ticket_purchase_cancelled');
  }, [success, cancelled]);

  const handleCopyPix = async () => {
    if (!(await copyText(PIX_KEY))) return;
    setPixCopied(true);
    setTimeout(() => setPixCopied(false), 2000);
    track('pix_key_copied');
  };

  const handleReceipt = () => {
    track('whatsapp_receipt_clicked');
    openExternalLink(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(t.receiptMessage)}`);
  };

  const handleShare = () => {
    track('event_shared', { method: 'whatsapp' });
    const text = `${t.shareMessage} ${window.location.origin}${EVENT_PATH}`;
    openExternalLink(`https://wa.me/?text=${encodeURIComponent(text)}`);
  };

  const handleCalendar = () => {
    track('add_to_calendar_clicked');
    const query = new URLSearchParams({
      action: 'TEMPLATE',
      text: 'Réveillon Encontro de Solteiros',
      dates: '20261231T110000Z/20261231T210000Z', // 8:00 to 18:00 in Rio
      details: `${t.seoDescription} ${window.location.origin}${EVENT_PATH}`,
      location: 'Posto 9, Ipanema, Rio de Janeiro',
    });
    openExternalLink(`https://calendar.google.com/calendar/render?${query}`);
  };

  const handleCardCheckout = async () => {
    setLoading(true);
    setError(false);
    trackCTAClick('ticket_purchase', 'Pay by Card', EVENT_PATH);
    try {
      const res = await fetch('/.netlify/functions/create-reveillon-checkout', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || 'Could not start checkout');
      track('ticket_purchase_started');
      window.location.href = data.url;
    } catch (err) {
      console.error('Checkout error:', err);
      setError(true);
      setLoading(false);
    }
  };

  return (
    <>
      <SEOHead
        title={t.seoTitle}
        description={t.seoDescription}
        image={EVENT_FLYER}
        imageWidth={1080}
        imageHeight={1440}
      />

      <div className="min-h-screen bg-white text-gray-900">
        <section className="bg-slate-950 text-white">
          <div className="relative mx-auto max-w-5xl">
            <SiteHeader variant="minimal" />
            <button
              type="button"
              onClick={() => i18n.changeLanguage(isPt ? 'en' : 'pt')}
              className="absolute right-4 top-1/2 z-20 -translate-y-1/2 px-3 py-2 text-sm font-semibold text-white/80 hover:text-white"
            >
              {isPt ? 'English' : 'Português'}
            </button>
          </div>
          <div className="max-w-5xl mx-auto lg:grid lg:grid-cols-2 lg:gap-12 lg:items-center lg:px-6 lg:pt-4 lg:pb-12">
            <img
              src={EVENT_FLYER}
              alt={t.flyerAlt}
              width={1080}
              height={1440}
              className="w-full h-auto max-w-xl mx-auto lg:rounded-2xl"
            />
            <div className="px-4 py-10 text-center lg:text-left">
              <p className="font-display font-black text-xl text-yellow-300">Réveillon</p>
              <h1 className="font-display font-black text-4xl sm:text-5xl mb-4">{t.title}</h1>
              <p className="text-white/80 text-lg mb-6 max-w-md mx-auto lg:mx-0">{t.intro}</p>

              <ul className="inline-block text-left space-y-3 mb-8 font-semibold">
                <li className="flex items-center gap-3"><Calendar className="w-5 h-5 text-pink-400" />{t.date}</li>
                <li className="flex items-center gap-3"><Clock className="w-5 h-5 text-pink-400" />{t.time}</li>
                <li>
                  <button
                    onClick={() => openExternalLink(MAPS_URL)}
                    className="flex items-center gap-3 underline underline-offset-4 decoration-white/40 hover:decoration-white"
                  >
                    <MapPin className="w-5 h-5 text-pink-400" />{t.place}
                  </button>
                </li>
              </ul>

              <Countdown units={t.units} />

              <a
                href="#ingresso"
                onClick={() => trackCTAClick('ticket_scroll', 'Get ticket', EVENT_PATH)}
                className="inline-flex items-center gap-2 bg-pink-600 hover:bg-pink-700 text-white font-display font-black px-7 py-4 rounded-2xl text-lg transition-colors"
              >
                <Ticket className="w-5 h-5" />
                {t.cta}
              </a>
            </div>
          </div>
        </section>

        <section id="ingresso" className="py-14 px-4 bg-gray-50">
          <div className="max-w-md mx-auto">
            <h2 className="font-display font-black text-3xl text-center mb-8">{t.ticketTitle}</h2>

            <div className="bg-white rounded-3xl border border-gray-100 shadow-lg p-6 sm:p-8">
              <div className="text-center mb-6">
                <p className="font-display font-black text-6xl leading-none">
                  <span className="text-2xl text-gray-500 mr-1">R$</span>{PRICE}
                </p>
                <p className="text-sm text-gray-500 mt-2">{t.perPerson}</p>
              </div>

              <ul className="space-y-2 mb-6 pb-6 border-b border-gray-100 text-gray-700">
                {t.includes.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-pink-500 flex-shrink-0" />{item}
                  </li>
                ))}
              </ul>

              {success ? (
                <div className="py-4 px-3 rounded-2xl text-center bg-green-50 border border-green-200">
                  <p className="text-green-800 font-display font-bold text-lg">{t.paid}</p>
                  <p className="text-green-700 text-sm mt-1">{t.paidSub}</p>
                </div>
              ) : (
                <>
                  <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-5">
                    {(['pix', 'card'] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setPayTab(tab)}
                        aria-pressed={payTab === tab}
                        className={`flex-1 py-3 text-sm font-bold transition-colors ${payTab === tab ? 'bg-pink-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                      >
                        {tab === 'pix' ? '⚡ PIX' : t.card}
                      </button>
                    ))}
                  </div>

                  {payTab === 'pix' ? (
                    <div className="space-y-3">
                      <div className="flex justify-center py-2">
                        <QRCodeSVG value={PIX_CODE} size={192} level="M" />
                      </div>
                      <button
                        onClick={handleCopyPix}
                        className="w-full flex items-center justify-between gap-2 px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 hover:bg-pink-50 transition-colors text-sm"
                      >
                        <span className="text-gray-700 whitespace-nowrap">{PIX_DISPLAY}</span>
                        <span className="flex items-center gap-1.5 font-semibold text-pink-700 whitespace-nowrap">
                          {pixCopied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          {pixCopied ? t.copied : t.copyKey}
                        </span>
                      </button>
                      <button
                        onClick={handleReceipt}
                        className="w-full py-3.5 px-3 rounded-2xl font-bold text-white bg-green-700 hover:bg-green-800 flex items-center justify-center gap-2 transition-colors"
                      >
                        <MessageCircle className="w-5 h-5 flex-shrink-0" />
                        {t.receipt}
                      </button>
                      <p className="text-xs text-center text-gray-500">{t.pixHelp}</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <button
                        onClick={handleCardCheckout}
                        disabled={loading}
                        className="w-full py-4 rounded-2xl font-display font-black text-lg text-white bg-pink-600 hover:bg-pink-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {loading ? t.redirecting : t.payCard}
                      </button>
                      {error && <p role="alert" className="text-red-600 text-sm text-center">{t.checkoutError}</p>}
                      <p className="text-xs text-center text-gray-500">{t.secure}</p>
                    </div>
                  )}
                  {cancelled && <p className="mt-4 text-sm text-center text-gray-500">{t.cancelled}</p>}
                </>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <button
                onClick={handleShare}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-semibold text-sm border border-green-200 text-green-800 bg-green-50 hover:bg-green-100 transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> {t.share}
              </button>
              <button
                onClick={handleCalendar}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-semibold text-sm border border-pink-200 text-pink-700 bg-pink-50 hover:bg-pink-100 transition-colors"
              >
                <Calendar className="w-4 h-4" /> {t.calendar}
              </button>
            </div>
          </div>
        </section>

        <section className="py-14 px-4 bg-white">
          <div className="max-w-xl mx-auto text-center">
            <h2 className="font-display font-black text-3xl mb-4">{t.community.title}</h2>
            <p className="text-lg leading-relaxed text-gray-600 mb-6">{t.community.body}</p>
            <ul className="inline-block text-left space-y-3 mb-8 font-semibold text-gray-800">
              <li className="flex items-start gap-3">
                <Users className="w-5 h-5 mt-0.5 flex-shrink-0 text-pink-600" />{t.community.members}
              </li>
              <li className="flex items-start gap-3">
                <Umbrella className="w-5 h-5 mt-0.5 flex-shrink-0 text-pink-600" />{t.community.meetups}
              </li>
            </ul>
            <button
              onClick={() => handleCTAClick('community_instagram', 'Instagram', EVENT_PATH, INSTAGRAM_URL)}
              className="w-full flex items-center justify-between gap-3 text-left p-5 rounded-2xl bg-slate-950 text-white hover:bg-slate-800 transition-colors"
            >
              <span>
                <span className="block font-display font-black text-lg">{INSTAGRAM_HANDLE}</span>
                <span className="block text-sm text-white/80 mt-0.5">{t.community.instagram}</span>
              </span>
              <ExternalLink className="w-5 h-5 flex-shrink-0 text-pink-400" />
            </button>
            <button
              onClick={() => handleCTAClick('community_whatsapp', 'WhatsApp group', EVENT_PATH, WHATSAPP_URL)}
              className="w-full mt-3 py-3.5 px-3 rounded-2xl font-semibold border border-green-200 text-green-800 bg-green-50 hover:bg-green-100 flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-5 h-5 flex-shrink-0" />{t.community.whatsapp}
            </button>
          </div>
        </section>

        <footer className="py-10 px-4 text-center text-xs text-gray-500">
          © 2026 Carioca Coastal Club · Rio de Janeiro
        </footer>
      </div>
    </>
  );
}
