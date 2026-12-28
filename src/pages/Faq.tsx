import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, MessageCircle, Ticket } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import LanguageSelect from '../components/LanguageSelect';
import SiteHeader from '../components/alva/SiteHeader';
import { LOCALES, type SupportedLanguage } from '../i18n/landing';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, WHATSAPP_URL, handleCTAClick } from '../lib/alva';
import { CONTACT_WHATSAPP, EVENT_END, EVENT_PATH, EVENT_SHARE_IMAGE } from '../lib/reveillon';
import { trackCTAClick, trackEvent } from '../services/posthogAnalyticsService';

const PATH = '/faq';

interface FaqItem {
  id: string;
  q: string;
  a: string;
}

const COPY = {
  pt: {
    seoTitle: 'Perguntas frequentes: Réveillon e comunidade | Carioca Coastal Club',
    seoDescription: 'Tudo sobre o Réveillon Encontro de Solteiros em Ipanema e a comunidade Carioca Coastal Club.',
    title: 'Perguntas frequentes',
    intro: 'O que você precisa saber sobre o Réveillon e sobre a nossa comunidade.',
    eventHeading: 'Réveillon Encontro de Solteiros',
    communityHeading: 'A comunidade',
    ticket: 'Garantir minha vaga',
    moreTitle: 'Ainda tem dúvidas?',
    contact: 'Falar com a gente no WhatsApp',
    group: 'Entrar no grupo do WhatsApp',
    contactMessage: 'Oi! Tenho uma dúvida sobre o Réveillon Encontro de Solteiros.',
    event: [
      { id: 'what', q: 'O que é o evento?', a: 'Um encontro de solteiros na praia para passar o último dia do ano em boa companhia e conhecer gente nova.' },
      { id: 'when_where', q: 'Quando e onde?', a: 'Quinta-feira, 31 de dezembro de 2026, a partir das 9h, no Posto 9, em Ipanema.' },
      { id: 'price', q: 'Quanto custa?', a: 'R$70 comprando até 30 de dezembro. No dia 31, o preço é R$100. O valor é por pessoa.' },
      { id: 'included', q: 'O que está incluído?', a: 'Um drink de boas-vindas e uma cadeira para o dia todo. O que você consumir além disso fica por sua conta.' },
      { id: 'pay', q: 'Como eu pago?', a: 'Por PIX ou cartão, na página do evento. No PIX, use o QR code ou o copia e cola e depois envie o comprovante pelo botão do WhatsApp. No cartão, a confirmação aparece na tela assim que o pagamento é aprovado.' },
      { id: 'alone', q: 'Posso ir sozinho(a)?', a: 'Pode. Fale com os anfitriões quando chegar: eles ajudam a apresentar as pessoas.' },
      { id: 'find', q: 'Como encontro o grupo na praia?', a: 'O encontro é no Posto 9. Entre no grupo do WhatsApp para acompanhar os avisos antes do evento. Se não encontrar a gente, mande uma mensagem.' },
      { id: 'changes', q: 'E se chover ou eu não puder mais ir?', a: 'Avisos sobre o evento saem no grupo do WhatsApp. Para qualquer questão com o seu ingresso, fale direto com a gente no WhatsApp.' },
    ] as FaqItem[],
    community: [
      { id: 'who', q: 'O que é o Carioca Coastal Club?', a: 'Uma comunidade de praia no Rio com mais de 700 membros. A gente se encontra na areia para curtir o dia, fazer amigos e viver a cidade em boa companhia.' },
      { id: 'meetups', q: 'Como são os encontros?', a: 'Acontecem em barracas diferentes e são organizados por anfitriões da própria comunidade. Eles recebem quem chega e apresentam as pessoas.' },
      { id: 'rsvp', q: 'Preciso confirmar presença?', a: 'Nos encontros normais, não: é só aparecer. O Réveillon é diferente porque tem ingresso.' },
      { id: 'cost', q: 'Quanto custa participar?', a: 'Entrar no grupo é grátis. Nos encontros, cada um paga o que consumir na barraca. Eventos especiais, como o Réveillon, podem ter ingresso.' },
      { id: 'join', q: 'Como eu entro?', a: 'Entre no grupo do WhatsApp pelo botão no fim desta página e siga a gente no Instagram.' },
      { id: 'group_closed', q: 'Por que não consigo mandar mensagem no grupo do WhatsApp?', a: 'O grupo fica fechado na maior parte do tempo e só abre para mensagens antes de um evento. Fazemos isso para evitar spam e excesso de notificações. Se estiver tudo quieto, é normal: você está no lugar certo.' },
    ] as FaqItem[],
  },
  en: {
    seoTitle: "FAQ: New Year's Eve and community | Carioca Coastal Club",
    seoDescription: "Everything about the New Year's Eve Singles Meetup in Ipanema and the Carioca Coastal Club community.",
    title: 'Frequently asked questions',
    intro: "What you need to know about New Year's Eve and our community.",
    eventHeading: "New Year's Eve Singles Meetup",
    communityHeading: 'The community',
    ticket: 'Get your ticket',
    moreTitle: 'Still have a question?',
    contact: 'Message us on WhatsApp',
    group: 'Join the WhatsApp group',
    contactMessage: "Hi! I have a question about the New Year's Eve Singles Meetup.",
    event: [
      { id: 'what', q: 'What is the event?', a: 'A singles meetup on the beach, to spend the last day of the year in good company and meet new people.' },
      { id: 'when_where', q: 'When and where is it?', a: 'Thursday, December 31, 2026, starting at 9 AM, at Posto 9 in Ipanema.' },
      { id: 'price', q: 'How much is it?', a: 'R$70 if you buy by December 30. On the 31st, the price is R$100. Prices are per person.' },
      { id: 'included', q: "What's included?", a: 'A welcome drink and a chair for the day. Anything else you order is on your own tab.' },
      { id: 'pay', q: 'How do I pay?', a: "By PIX or card on the event page. With PIX, scan the QR code or paste the code in your bank app, then send your receipt with the WhatsApp button. With a card, you'll see the confirmation on screen once the payment goes through." },
      { id: 'alone', q: 'Can I come alone?', a: 'Yes, you can. Say hi to the hosts when you arrive: they help introduce people.' },
      { id: 'find', q: 'How do I find the group on the beach?', a: "We meet at Posto 9. Join the WhatsApp group to follow announcements before the event. If you can't find us, send us a message." },
      { id: 'changes', q: "What if it rains or I can't make it?", a: 'News about the event is posted in the WhatsApp group. For anything about your ticket, message us directly on WhatsApp.' },
    ] as FaqItem[],
    community: [
      { id: 'who', q: 'What is Carioca Coastal Club?', a: 'A beach community in Rio with more than 700 members. We get together on the sand to enjoy the day, make friends and share the city in good company.' },
      { id: 'meetups', q: 'What are the meetups like?', a: 'They happen at different barracas (beach tents) and are run by hosts from the community, who welcome newcomers and introduce people.' },
      { id: 'rsvp', q: 'Do I need to RSVP?', a: "Not for regular meetups: just show up. New Year's Eve is different because it has a ticket." },
      { id: 'cost', q: 'What does it cost to take part?', a: "Joining the group is free. At meetups, everyone pays for what they order at the barraca. Special events like New Year's Eve may have a ticket." },
      { id: 'join', q: 'How do I join?', a: 'Join the WhatsApp group with the button at the bottom of this page, and follow us on Instagram.' },
      { id: 'group_closed', q: "Why can't I send messages in the WhatsApp group?", a: "The group is closed most of the time and only opens for messages before an event. We do this to prevent spam and too many notifications. If it's quiet, that's normal: you're in the right place." },
    ] as FaqItem[],
  },
  es: {
    seoTitle: 'Preguntas frecuentes: Fin de Año y comunidad | Carioca Coastal Club',
    seoDescription: 'Todo sobre el Encuentro de Solteros de Fin de Año en Ipanema y la comunidad Carioca Coastal Club.',
    title: 'Preguntas frecuentes',
    intro: 'Lo que necesitas saber sobre el Fin de Año y nuestra comunidad.',
    eventHeading: 'Encuentro de Solteros de Fin de Año',
    communityHeading: 'La comunidad',
    ticket: 'Reservar mi lugar',
    moreTitle: '¿Todavía tienes dudas?',
    contact: 'Escribirnos por WhatsApp',
    group: 'Unirme al grupo de WhatsApp',
    contactMessage: '¡Hola! Tengo una pregunta sobre el Encuentro de Solteros de Fin de Año.',
    event: [
      { id: 'what', q: '¿Qué es el evento?', a: 'Un encuentro de solteros en la playa para pasar el último día del año en buena compañía y conocer gente nueva.' },
      { id: 'when_where', q: '¿Cuándo y dónde es?', a: 'El jueves 31 de diciembre de 2026, desde las 9 h, en el Posto 9 de Ipanema.' },
      { id: 'price', q: '¿Cuánto cuesta?', a: 'R$70 si compras hasta el 30 de diciembre. El 31, el precio es R$100. El valor es por persona.' },
      { id: 'included', q: '¿Qué incluye?', a: 'Un trago de bienvenida y una silla para todo el día. Lo que consumas aparte corre por tu cuenta.' },
      { id: 'pay', q: '¿Cómo pago?', a: 'Con PIX o tarjeta en la página del evento. Con PIX, escanea el código QR o pega el código en la app de tu banco y luego envía el comprobante con el botón de WhatsApp. Con tarjeta, verás la confirmación en pantalla cuando se apruebe el pago.' },
      { id: 'alone', q: '¿Puedo ir por mi cuenta?', a: 'Sí. Habla con los anfitriones al llegar: ellos ayudan a presentar a la gente.' },
      { id: 'find', q: '¿Cómo encuentro al grupo en la playa?', a: 'Nos juntamos en el Posto 9. Únete al grupo de WhatsApp para seguir los avisos antes del evento. Si no nos encuentras, escríbenos.' },
      { id: 'changes', q: '¿Y si llueve o ya no puedo ir?', a: 'Los avisos sobre el evento se publican en el grupo de WhatsApp. Para cualquier tema con tu entrada, escríbenos directamente por WhatsApp.' },
    ] as FaqItem[],
    community: [
      { id: 'who', q: '¿Qué es Carioca Coastal Club?', a: 'Una comunidad de playa en Río con más de 700 miembros. Nos juntamos en la arena para disfrutar el día, hacer amigos y vivir la ciudad en buena compañía.' },
      { id: 'meetups', q: '¿Cómo son los encuentros?', a: 'Se hacen en distintas barracas (puestos de playa) y los organizan anfitriones de la propia comunidad, que reciben a quienes llegan y presentan a la gente.' },
      { id: 'rsvp', q: '¿Tengo que confirmar asistencia?', a: 'En los encuentros habituales, no: simplemente ven. El Fin de Año es diferente porque tiene entrada.' },
      { id: 'cost', q: '¿Cuánto cuesta participar?', a: 'Unirse al grupo es gratis. En los encuentros, cada persona paga lo que consume en la barraca. Los eventos especiales, como el Fin de Año, pueden tener entrada.' },
      { id: 'join', q: '¿Cómo me uno?', a: 'Entra al grupo de WhatsApp con el botón al final de esta página y síguenos en Instagram.' },
      { id: 'group_closed', q: '¿Por qué no puedo escribir en el grupo de WhatsApp?', a: 'El grupo está cerrado la mayor parte del tiempo y solo se abre para mensajes antes de un evento. Lo hacemos para evitar spam y demasiadas notificaciones. Si está en silencio, es normal: estás en el lugar correcto.' },
    ] as FaqItem[],
  },
  fr: {
    seoTitle: 'Questions fréquentes : Nouvel An et communauté | Carioca Coastal Club',
    seoDescription: 'Tout sur la rencontre de célibataires du Nouvel An à Ipanema et la communauté Carioca Coastal Club.',
    title: 'Questions fréquentes',
    intro: 'Ce qu’il faut savoir sur le Nouvel An et notre communauté.',
    eventHeading: 'Rencontre de célibataires du Nouvel An',
    communityHeading: 'La communauté',
    ticket: 'Réserver ma place',
    moreTitle: 'Encore une question ?',
    contact: 'Nous écrire sur WhatsApp',
    group: 'Rejoindre le groupe WhatsApp',
    contactMessage: 'Bonjour ! J’ai une question sur la rencontre de célibataires du Nouvel An.',
    event: [
      { id: 'what', q: 'Qu’est-ce que c’est ?', a: 'Une rencontre de célibataires à la plage, pour passer le dernier jour de l’année en bonne compagnie et faire de nouvelles rencontres.' },
      { id: 'when_where', q: 'Quand et où ?', a: 'Le jeudi 31 décembre 2026, à partir de 9 h, au Posto 9 à Ipanema.' },
      { id: 'price', q: 'Combien ça coûte ?', a: 'R$70 si vous achetez avant la fin du 30 décembre. Le 31, le prix est de R$100. Prix par personne.' },
      { id: 'included', q: 'Qu’est-ce qui est inclus ?', a: 'Une boisson de bienvenue et une chaise pour la journée. Le reste de vos consommations est à votre charge.' },
      { id: 'pay', q: 'Comment payer ?', a: 'Par PIX ou par carte sur la page de l’événement. Avec PIX, scannez le QR code ou collez le code dans l’application de votre banque, puis envoyez le reçu avec le bouton WhatsApp. Par carte, la confirmation s’affiche à l’écran dès que le paiement est accepté.' },
      { id: 'alone', q: 'Est-ce que je peux venir sans accompagnement ?', a: 'Oui. Allez voir les hôtes en arrivant : ils aident à faire les présentations.' },
      { id: 'find', q: 'Comment trouver le groupe sur la plage ?', a: 'Rendez-vous au Posto 9. Rejoignez le groupe WhatsApp pour suivre les annonces avant l’événement. Si vous ne nous trouvez pas, écrivez-nous.' },
      { id: 'changes', q: 'Et s’il pleut ou si je ne peux plus venir ?', a: 'Les annonces sur l’événement sont publiées dans le groupe WhatsApp. Pour toute question sur votre billet, écrivez-nous directement sur WhatsApp.' },
    ] as FaqItem[],
    community: [
      { id: 'who', q: 'Qu’est-ce que Carioca Coastal Club ?', a: 'Une communauté de plage à Rio, avec plus de 700 membres. On se retrouve sur le sable pour profiter de la journée, se faire des amis et vivre la ville en bonne compagnie.' },
      { id: 'meetups', q: 'Comment se passent les rencontres ?', a: 'Elles ont lieu dans différentes barracas (stands de plage) et sont organisées par des hôtes de la communauté, qui accueillent les nouveaux et font les présentations.' },
      { id: 'rsvp', q: 'Faut-il confirmer sa présence ?', a: 'Pas pour les rencontres habituelles : venez, tout simplement. Le Nouvel An est différent, car il y a un billet.' },
      { id: 'cost', q: 'Combien coûte la participation ?', a: 'Rejoindre le groupe est gratuit. Pendant les rencontres, chacun paie ses consommations à la barraca. Les événements spéciaux, comme le Nouvel An, peuvent avoir un billet.' },
      { id: 'join', q: 'Comment vous rejoindre ?', a: 'Rejoignez le groupe WhatsApp avec le bouton en bas de cette page et suivez-nous sur Instagram.' },
      { id: 'group_closed', q: 'Pourquoi est-ce que je ne peux pas écrire dans le groupe WhatsApp ?', a: 'Le groupe est fermé la plupart du temps et n’est ouvert aux messages qu’avant un événement. C’est pour éviter le spam et trop de notifications. Si le groupe est calme, c’est normal : vous êtes au bon endroit.' },
    ] as FaqItem[],
  },
};

const FaqSection: React.FC<{ heading: string; items: FaqItem[] }> = ({ heading, items }) => (
  <section className="mb-12">
    <h2 className="font-display font-black text-2xl mb-3">{heading}</h2>
    <div className="divide-y divide-gray-200 border-y border-gray-200">
      {items.map(({ id, q, a }) => (
        <details
          key={id}
          className="group"
          onToggle={(e) => {
            if (e.currentTarget.open) trackEvent('faq_opened', { question: id, category: 'FAQ' });
          }}
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-lg [&::-webkit-details-marker]:hidden">
            {q}
            <ChevronDown className="w-5 h-5 flex-shrink-0 text-pink-600 transition-transform group-open:rotate-180" />
          </summary>
          <p className="pb-5 pr-9 leading-relaxed text-gray-600">{a}</p>
        </details>
      ))}
    </div>
  </section>
);

export default function Faq() {
  const { i18n } = useTranslation();
  const lang = (i18n.resolvedLanguage ?? 'en') as SupportedLanguage;
  const t = COPY[lang];
  const [eventIsOn] = useState(() => Date.now() < EVENT_END);

  // Braces matter: newer browsers return a promise from scrollTo, which React would treat as a cleanup function
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const contactUrl = `https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(t.contactMessage)}`;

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
        {eventIsOn && (
          <>
            <FaqSection heading={t.eventHeading} items={t.event} />
            <Link
              to={`${EVENT_PATH}#ingresso`}
              onClick={() => trackCTAClick('faq_ticket', 'Get ticket', PATH)}
              className="-mt-4 mb-14 flex items-center justify-center gap-2 rounded-2xl bg-pink-600 px-6 py-4 font-display text-lg font-black text-white transition-colors hover:bg-pink-700"
            >
              <Ticket className="w-5 h-5" />
              {t.ticket}
            </Link>
          </>
        )}

        <FaqSection heading={t.communityHeading} items={t.community} />

        <section className="text-center">
          <h2 className="font-display font-black text-2xl mb-5">{t.moreTitle}</h2>
          <button
            onClick={() => handleCTAClick('faq_contact', 'Message us', PATH, contactUrl)}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-green-700 px-4 py-3.5 font-bold text-white transition-colors hover:bg-green-800"
          >
            <MessageCircle className="w-5 h-5 flex-shrink-0" />
            {t.contact}
          </button>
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
        </section>
      </main>
    </div>
  );
}
