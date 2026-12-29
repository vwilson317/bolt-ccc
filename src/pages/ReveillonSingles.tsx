import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MapPin, Calendar, Clock, Gift, Ticket, Copy, CheckCircle2, MessageCircle, Users, Umbrella, ExternalLink } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { trackEvent, trackCTAClick } from '../services/posthogAnalyticsService';
import { buildPixCode } from '../utils/pixUtils';
import { copyText } from '../lib/clipboard';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, WHATSAPP_URL, handleCTAClick, openExternalLink } from '../lib/alva';
import { CONTACT_WHATSAPP, EVENT_FLYER, EVENT_ID, EVENT_PATH, EVENT_SHARE_IMAGE, EVENT_START, FREE_TICKET_PATH, PRICES, RAFFLE_END, getTicketTier, type TicketTier } from '../lib/reveillon';
import SEOHead from '../components/SEOHead';
import { LOCALES, type SupportedLanguage } from '../i18n/landing';
import FaqContent from '../components/FaqContent';
import LanguageSelect from '../components/LanguageSelect';
import SiteHeader from '../components/alva/SiteHeader';

const CHECKOUT_URL = '/.netlify/functions/create-reveillon-checkout';

// PIX "copia e cola" codes with the amount built in, both to the same PIX key.
const PIX_RECIPIENT = 'Vincent Jevon Wilson';
const PIX_CODES: Record<TicketTier, string> = {
  early_bird:
    '00020126580014BR.GOV.BCB.PIX01368926079f-493f-4ded-903a-f6b830622493520400005303986540570.005802BR5920Vincent Jevon Wilson6009SAO PAULO61080540900062250521l6xexOW4AMgw3Xc27ru1m63045C39',
  event_day: buildPixCode('8926079f-493f-4ded-903a-f6b830622493', PRICES.event_day, PIX_RECIPIENT, 'SAO PAULO'),
};

const MAPS_URL = 'https://maps.google.com/?q=Posto+9+Ipanema+Rio+de+Janeiro';

const COPY = {
  pt: {
    seoTitle: 'Réveillon de Solteiros em Ipanema, Rio 2026 | Carioca Coastal Club',
    seoDescription: 'Encontro de solteiros no Posto 9, Ipanema, dia 31 de dezembro às 9h. R$70 antecipado ou R$100 no dia, com drink de boas-vindas e cadeira para o dia todo.',
    flyerAlt: 'Flyer do Réveillon Encontro de Solteiros',
    title: 'Encontro de Solteiros',
    intro: 'Solteiro(a) no Réveillon? Venha passar o último dia do ano na praia e conhecer gente nova.',
    units: ['Dias', 'Horas', 'Min', 'Seg'],
    date: 'Quinta, 31 de dezembro',
    time: 'A partir das 9h',
    place: 'Posto 9, Ipanema',
    cta: 'Garantir minha vaga',
    raffle: 'Concorra a um ingresso grátis',
    ticketTitle: 'Garanta sua vaga',
    perPerson: 'por pessoa',
    priceNote: { early_bird: 'Preço antecipado até 30 de dezembro. No dia 31: R$100.', event_day: 'Preço do dia 31.' },
    pixTo: 'Recebedor',
    includes: ['🍹 Drink de boas-vindas', '🏖️ Cadeira para o dia todo'],
    card: '💳 Cartão',
    copyKey: 'Copiar código PIX',
    copied: 'Copiado!',
    receipt: 'Enviar comprovante no WhatsApp',
    pixHelp: 'Pague com o QR code ou o PIX copia e cola e envie o comprovante pelo botão acima.',
    payCard: 'Pagar com cartão',
    redirecting: 'Redirecionando…',
    secure: 'Pagamento seguro via Stripe',
    checkoutError: 'Não foi possível abrir o pagamento. Tente novamente ou use o PIX.',
    paid: '🎉 Vaga garantida!',
    paidSub: 'Nos vemos no Posto 9, dia 31 às 9h.',
    checking: 'Confirmando seu pagamento…',
    unverified: 'Ainda não conseguimos confirmar seu pagamento. Não pague de novo: fale com a gente no WhatsApp.',
    contact: 'Falar no WhatsApp',
    contactMessage: 'Oi! Paguei com cartão o Réveillon Encontro de Solteiros e quero confirmar minha vaga.',
    cancelled: 'Pagamento cancelado. Você pode tentar de novo quando quiser.',
    share: 'Chamar um amigo',
    calendar: 'Salvar na agenda',
    community: {
      title: 'Quem somos',
      body: 'O Carioca Coastal Club é uma comunidade de praia no Rio. A gente se encontra na areia para curtir o dia, fazer amigos e viver a cidade em boa companhia.',
      members: 'Mais de 700 membros',
      meetups: 'Encontros em barracas diferentes, com anfitriões da própria comunidade',
      instagram: 'Veja como são nossos encontros no Instagram',
      whatsapp: 'Entrar no grupo do WhatsApp',
      whatsappNote: 'O grupo só abre para mensagens antes dos eventos, para evitar spam e excesso de notificações.',
      faq: 'Perguntas frequentes',
    },
    receiptMessage: 'Oi! Acabei de pagar R$PRICE via PIX para o Réveillon Encontro de Solteiros (31 de dezembro). Segue o comprovante 👇',
    shareMessage: '🎆 Réveillon Encontro de Solteiros! 31 de dezembro, 9h, Posto 9, Ipanema. R$PRICE:',
  },
  en: {
    seoTitle: "New Year's Eve Singles Meetup in Ipanema, Rio 2026 | Carioca Coastal Club",
    seoDescription: 'Singles meetup at Posto 9, Ipanema, on December 31 at 9 AM. R$70 early bird or R$100 on the day, including a welcome drink and a chair for the day.',
    flyerAlt: "Flyer for the New Year's Eve singles meetup",
    title: 'Singles Meetup',
    intro: "Single this New Year's Eve? Spend the last day of the year on the beach and meet new people.",
    units: ['Days', 'Hours', 'Min', 'Sec'],
    date: 'Thursday, December 31',
    time: 'Starts at 9 AM',
    place: 'Posto 9, Ipanema',
    cta: 'Get your ticket',
    raffle: 'Enter to win a free ticket',
    ticketTitle: 'Secure your spot',
    perPerson: 'per person',
    priceNote: { early_bird: 'Early bird price until December 30. On the 31st: R$100.', event_day: 'Price on the 31st.' },
    pixTo: 'Recipient',
    includes: ['🍹 Welcome drink', '🏖️ Chair for the day'],
    card: '💳 Card',
    copyKey: 'Copy PIX code',
    copied: 'Copied!',
    receipt: 'Send receipt on WhatsApp',
    pixHelp: 'Scan the QR code or paste the PIX code in your bank app, then send your receipt with the button above.',
    payCard: 'Pay by card',
    redirecting: 'Redirecting…',
    secure: 'Secure checkout via Stripe',
    checkoutError: 'Could not open checkout. Please try again or use PIX.',
    paid: "🎉 You're in!",
    paidSub: 'See you at Posto 9 on the 31st at 9 AM.',
    checking: 'Confirming your payment…',
    unverified: "We couldn't confirm your payment yet. Please don't pay again: message us on WhatsApp.",
    contact: 'Message us on WhatsApp',
    contactMessage: "Hi! I paid by card for the New Year's Eve Singles Meetup and want to confirm my spot.",
    cancelled: "Payment cancelled. Try again whenever you're ready.",
    share: 'Tell a friend',
    calendar: 'Add to calendar',
    community: {
      title: 'Who we are',
      body: 'Carioca Coastal Club is a beach community in Rio. We get together on the sand to enjoy the day, make friends and share the city in good company.',
      members: 'More than 700 members',
      meetups: 'Meetups at different barracas, hosted by people from the community',
      instagram: 'See what our meetups look like on Instagram',
      whatsapp: 'Join us on WhatsApp',
      whatsappNote: 'The group only opens for messages before events, to prevent spam and too many notifications.',
      faq: 'Frequently asked questions',
    },
    receiptMessage: "Hi! I just paid R$PRICE by PIX for the New Year's Eve Singles Meetup (December 31). Here is my receipt 👇",
    shareMessage: "🎆 New Year's Eve Singles Meetup! December 31, 9 AM, Posto 9, Ipanema. R$PRICE:",
  },
  es: {
    seoTitle: 'Encuentro de Solteros de Fin de Año en Ipanema, Río 2026 | Carioca Coastal Club',
    seoDescription: 'Encuentro de solteros en el Posto 9, Ipanema, el 31 de diciembre a las 9 h. R$70 anticipado o R$100 el mismo día, con trago de bienvenida y silla para todo el día.',
    flyerAlt: 'Flyer del encuentro de solteros de Fin de Año',
    title: 'Encuentro de Solteros',
    intro: '¿Pasas el Fin de Año sin pareja? Ven a pasar el último día del año en la playa y a conocer gente nueva.',
    units: ['Días', 'Horas', 'Min', 'Seg'],
    date: 'Jueves, 31 de diciembre',
    time: 'Desde las 9 h',
    place: 'Posto 9, Ipanema',
    cta: 'Reservar mi lugar',
    raffle: 'Participa por una entrada gratis',
    ticketTitle: 'Reserva tu lugar',
    perPerson: 'por persona',
    priceNote: { early_bird: 'Precio anticipado hasta el 30 de diciembre. El 31: R$100.', event_day: 'Precio del día 31.' },
    pixTo: 'Destinatario',
    includes: ['🍹 Trago de bienvenida', '🏖️ Silla para todo el día'],
    card: '💳 Tarjeta',
    copyKey: 'Copiar código PIX',
    copied: '¡Copiado!',
    receipt: 'Enviar comprobante por WhatsApp',
    pixHelp: 'Escanea el código QR o pega el código PIX en la app de tu banco y envía el comprobante con el botón de arriba.',
    payCard: 'Pagar con tarjeta',
    redirecting: 'Redirigiendo…',
    secure: 'Pago seguro con Stripe',
    checkoutError: 'No pudimos abrir el pago. Inténtalo de nuevo o usa PIX.',
    paid: '🎉 ¡Lugar reservado!',
    paidSub: 'Nos vemos en el Posto 9 el 31 a las 9 h.',
    checking: 'Confirmando tu pago…',
    unverified: 'Todavía no pudimos confirmar tu pago. No pagues de nuevo: escríbenos por WhatsApp.',
    contact: 'Escribir por WhatsApp',
    contactMessage: '¡Hola! Pagué con tarjeta el Encuentro de Solteros de Fin de Año y quiero confirmar mi lugar.',
    cancelled: 'Pago cancelado. Puedes intentarlo de nuevo cuando quieras.',
    share: 'Invitar a un amigo',
    calendar: 'Guardar en el calendario',
    community: {
      title: 'Quiénes somos',
      body: 'Carioca Coastal Club es una comunidad de playa en Río. Nos juntamos en la arena para disfrutar el día, hacer amigos y vivir la ciudad en buena compañía.',
      members: 'Más de 700 miembros',
      meetups: 'Encuentros en distintas barracas, con anfitriones de la propia comunidad',
      instagram: 'Mira cómo son nuestros encuentros en Instagram',
      whatsapp: 'Unirme al grupo de WhatsApp',
      whatsappNote: 'El grupo solo se abre para mensajes antes de los eventos, para evitar spam y demasiadas notificaciones.',
      faq: 'Preguntas frecuentes',
    },
    receiptMessage: '¡Hola! Acabo de pagar R$PRICE por PIX para el Encuentro de Solteros de Fin de Año (31 de diciembre). Aquí va el comprobante 👇',
    shareMessage: '🎆 ¡Encuentro de Solteros de Fin de Año! 31 de diciembre, 9 h, Posto 9, Ipanema. R$PRICE:',
  },
  fr: {
    seoTitle: 'Rencontre de célibataires du Nouvel An à Ipanema, Rio 2026 | Carioca Coastal Club',
    seoDescription: 'Rencontre de célibataires au Posto 9, Ipanema, le 31 décembre à 9 h. R$70 en prévente ou R$100 le jour même, avec une boisson de bienvenue et une chaise pour la journée.',
    flyerAlt: 'Flyer de la rencontre de célibataires du Nouvel An',
    title: 'Rencontre de célibataires',
    intro: 'Célibataire pour le Nouvel An ? Venez passer le dernier jour de l’année à la plage et faire de nouvelles rencontres.',
    units: ['Jours', 'Heures', 'Min', 'Sec'],
    date: 'Jeudi 31 décembre',
    time: 'À partir de 9 h',
    place: 'Posto 9, Ipanema',
    cta: 'Réserver ma place',
    raffle: 'Tentez de gagner un billet',
    ticketTitle: 'Réservez votre place',
    perPerson: 'par personne',
    priceNote: { early_bird: 'Prix prévente jusqu’au 30 décembre. Le 31 : R$100.', event_day: 'Prix du 31.' },
    pixTo: 'Bénéficiaire',
    includes: ['🍹 Boisson de bienvenue', '🏖️ Chaise pour la journée'],
    card: '💳 Carte',
    copyKey: 'Copier le code PIX',
    copied: 'Copié !',
    receipt: 'Envoyer le reçu sur WhatsApp',
    pixHelp: 'Scannez le QR code ou collez le code PIX dans l’application de votre banque, puis envoyez le reçu avec le bouton ci-dessus.',
    payCard: 'Payer par carte',
    redirecting: 'Redirection…',
    secure: 'Paiement sécurisé par Stripe',
    checkoutError: 'Impossible d’ouvrir le paiement. Réessayez ou utilisez PIX.',
    paid: '🎉 Place réservée !',
    paidSub: 'Rendez-vous au Posto 9 le 31 à 9 h.',
    checking: 'Confirmation de votre paiement…',
    unverified: 'Nous n’avons pas encore pu confirmer votre paiement. Ne payez pas une deuxième fois : écrivez-nous sur WhatsApp.',
    contact: 'Nous écrire sur WhatsApp',
    contactMessage: 'Bonjour ! J’ai payé par carte la rencontre de célibataires du Nouvel An et je voudrais confirmer ma place.',
    cancelled: 'Paiement annulé. Vous pouvez réessayer quand vous voulez.',
    share: 'Inviter un ami',
    calendar: 'Ajouter au calendrier',
    community: {
      title: 'Qui sommes-nous',
      body: 'Carioca Coastal Club est une communauté de plage à Rio. On se retrouve sur le sable pour profiter de la journée, se faire des amis et vivre la ville en bonne compagnie.',
      members: 'Plus de 700 membres',
      meetups: 'Des rencontres dans différentes barracas, organisées par des membres de la communauté',
      instagram: 'Découvrez nos rencontres sur Instagram',
      whatsapp: 'Rejoindre le groupe WhatsApp',
      whatsappNote: 'Le groupe n’est ouvert aux messages qu’avant les événements, pour éviter le spam et trop de notifications.',
      faq: 'Questions fréquentes',
    },
    receiptMessage: 'Bonjour ! Je viens de payer R$PRICE par PIX pour la rencontre de célibataires du Nouvel An (31 décembre). Voici le reçu 👇',
    shareMessage: '🎆 Rencontre de célibataires du Nouvel An ! 31 décembre, 9 h, Posto 9, Ipanema. R$PRICE :',
  },
};

const track = (name: string, extra = {}) =>
  trackEvent(name, { event_name: EVENT_ID, category: 'Event', ...extra }, true);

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
  const lang = (i18n.resolvedLanguage ?? 'en') as SupportedLanguage;
  const t = COPY[lang];

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [payTab, setPayTab] = useState<'pix' | 'card'>('pix');
  const [pixCopied, setPixCopied] = useState(false);

  const [tier, setTier] = useState<TicketTier>(() => getTicketTier(Date.now()));
  const [raffleIsOpen, setRaffleIsOpen] = useState(() => Date.now() < RAFFLE_END);
  const price = PRICES[tier];
  const withPrice = (text: string) => text.replace('PRICE', String(price));

  const [params] = useState(() => new URLSearchParams(window.location.search));
  const returnedPaid = params.get('success') === 'true';
  const cancelled = params.get('cancelled') === 'true';
  const [payment, setPayment] = useState<'none' | 'checking' | 'paid' | 'unverified'>(returnedPaid ? 'checking' : 'none');

  // Switch to the event-day price at midnight even if the page was left open
  useEffect(() => {
    const id = setInterval(() => {
      setTier(getTicketTier(Date.now()));
      setRaffleIsOpen(Date.now() < RAFFLE_END);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Links such as /#faq and /reveillon-solteiros#ingresso: the browser can't scroll before this page has loaded
  // (location.key also covers choosing the same link again from the menu)
  const location = useLocation();
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [location.hash, location.key]);

  useEffect(() => {
    const current = getTicketTier(Date.now());
    track('event_landing_page_viewed', { event_date: '2026-12-31', ticket_tier: current, price: PRICES[current] });
    if (cancelled) track('ticket_purchase_cancelled', { payment_method: 'card' });
    if (!returnedPaid) return;

    // Only count a sale once Stripe confirms it, and only once per checkout
    const sessionId = params.get('session_id') || '';
    fetch(`${CHECKOUT_URL}?session_id=${encodeURIComponent(sessionId)}`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`Status ${res.status}`))))
      .then((data) => {
        if (!data.paid) throw new Error('Checkout not paid');
        setPayment('paid');
        const seenKey = `ticket_tracked_${sessionId}`;
        if (localStorage.getItem(seenKey)) return;
        localStorage.setItem(seenKey, '1');
        track('ticket_purchase_success', {
          payment_method: 'card', ticket_tier: data.tier, revenue: data.amount, currency: 'BRL',
        });
      })
      .catch((err) => {
        console.error('Payment confirmation error:', err);
        setPayment((state) => (state === 'paid' ? state : 'unverified'));
        track('ticket_purchase_unverified', { payment_method: 'card' });
      });
  }, [params, returnedPaid, cancelled]);

  const ticketProps = { ticket_tier: tier, price, currency: 'BRL' };

  const selectPayTab = (tab: 'pix' | 'card') => {
    setPayTab(tab);
    track('payment_method_selected', { payment_method: tab, ...ticketProps });
  };

  const handleCopyPix = async () => {
    if (!(await copyText(PIX_CODES[tier]))) return;
    setPixCopied(true);
    setTimeout(() => setPixCopied(false), 2000);
    track('pix_code_copied', { payment_method: 'pix', ...ticketProps });
  };

  const handleContact = () => {
    track('payment_help_clicked');
    openExternalLink(`https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(t.contactMessage)}`);
  };

  const handleReceipt = () => {
    track('whatsapp_receipt_clicked', { payment_method: 'pix', ...ticketProps });
    openExternalLink(`https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(withPrice(t.receiptMessage))}`);
  };

  const handleShare = () => {
    track('event_shared', { method: 'whatsapp' });
    const text = `${withPrice(t.shareMessage)} ${window.location.origin}${EVENT_PATH}`;
    openExternalLink(`https://wa.me/?text=${encodeURIComponent(text)}`);
  };

  const handleCalendar = () => {
    track('add_to_calendar_clicked');
    const query = new URLSearchParams({
      action: 'TEMPLATE',
      text: 'Réveillon Encontro de Solteiros',
      dates: '20261231T120000Z/20261231T210000Z', // 9:00 to 18:00 in Rio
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
      const res = await fetch(CHECKOUT_URL, { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || 'Could not start checkout');
      track('ticket_purchase_started', { payment_method: 'card', ...ticketProps });
      window.location.assign(data.url);
    } catch (err) {
      console.error('Checkout error:', err);
      track('ticket_checkout_failed', { payment_method: 'card', ...ticketProps });
      setError(true);
      setLoading(false);
    }
  };

  return (
    <>
      <SEOHead
        title={t.seoTitle}
        description={t.seoDescription}
        image={EVENT_SHARE_IMAGE}
        imageWidth={1200}
        imageHeight={630}
        url="https://cariocacoastalclub.com/"
        locale={LOCALES[lang]}
      />

      <div className="min-h-screen bg-white text-gray-900">
        <section className="bg-slate-950 text-white">
          <div className="relative mx-auto max-w-5xl">
            <SiteHeader variant="minimal" />
            <LanguageSelect />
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
                {t.cta} · R${price}
              </a>
              {raffleIsOpen && (
                <div className="mt-3">
                  <Link
                    to={FREE_TICKET_PATH}
                    onClick={() => trackCTAClick('raffle_link', 'Raffle', EVENT_PATH)}
                    className="inline-flex items-center gap-2 rounded-2xl border-2 border-yellow-300 px-6 py-3 font-bold text-yellow-300 transition-colors hover:bg-yellow-300 hover:text-slate-950"
                  >
                    <Gift className="w-5 h-5 flex-shrink-0" />
                    {t.raffle}
                  </Link>
                </div>
              )}
              <a
                href="#faq"
                onClick={() => trackCTAClick('faq_link', 'FAQ', EVENT_PATH)}
                className="mt-3 block py-3 font-semibold text-white/80 underline underline-offset-4 hover:text-white"
              >
                {t.community.faq}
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
                  <span className="text-2xl text-gray-500 mr-1">R$</span>{price}
                </p>
                <p className="text-sm text-gray-500 mt-2">{t.perPerson}</p>
                <p className="text-sm font-semibold text-pink-700 mt-2">{t.priceNote[tier]}</p>
              </div>

              <ul className="space-y-2 mb-6 pb-6 border-b border-gray-100 text-gray-700">
                {t.includes.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-pink-500 flex-shrink-0" />{item}
                  </li>
                ))}
              </ul>

              {payment === 'paid' ? (
                <div className="py-4 px-3 rounded-2xl text-center bg-green-50 border border-green-200">
                  <p className="text-green-800 font-display font-bold text-lg">{t.paid}</p>
                  <p className="text-green-700 text-sm mt-1">{t.paidSub}</p>
                </div>
              ) : payment === 'checking' ? (
                <p role="status" className="py-4 text-center font-semibold text-gray-700">{t.checking}</p>
              ) : payment === 'unverified' ? (
                <div className="text-center">
                  <p role="alert" className="text-gray-700 mb-4">{t.unverified}</p>
                  <button
                    onClick={handleContact}
                    className="w-full py-3.5 px-3 rounded-2xl font-bold text-white bg-green-700 hover:bg-green-800 transition-colors"
                  >
                    {t.contact}
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-5">
                    {(['pix', 'card'] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => selectPayTab(tab)}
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
                        <QRCodeSVG value={PIX_CODES[tier]} size={192} level="M" />
                      </div>
                      <p className="text-sm text-center text-gray-600">{t.pixTo}: {PIX_RECIPIENT}</p>
                      <button
                        onClick={handleCopyPix}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl border border-pink-200 bg-pink-50 hover:bg-pink-100 font-bold text-pink-700 transition-colors"
                      >
                        {pixCopied ? <CheckCircle2 className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                        {pixCopied ? t.copied : t.copyKey}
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
                        {loading ? t.redirecting : `${t.payCard} · R$${price}`}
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

        <section id="faq" className="py-14 px-4 bg-white">
          <div className="max-w-2xl mx-auto">
            <h2 className="font-display font-black text-3xl text-center mb-8">{t.community.faq}</h2>
            <FaqContent page={EVENT_PATH} />
          </div>
        </section>

        <section className="py-14 px-4 bg-gray-50">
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
            <p className="mt-2 text-sm text-gray-500">{t.community.whatsappNote}</p>
          </div>
        </section>

        <footer className="py-10 px-4 text-center text-xs text-gray-500">
          <Link to="/faq" className="inline-block px-3 py-2 text-sm underline underline-offset-4">{t.community.faq}</Link>
          <p className="mt-2">© 2026 Carioca Coastal Club · Rio de Janeiro</p>
        </footer>
      </div>
    </>
  );
}
