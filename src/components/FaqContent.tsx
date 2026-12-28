import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { FAQ_COPY, type FaqItem } from '../data/faqCopy';
import type { SupportedLanguage } from '../i18n/landing';
import { handleCTAClick } from '../lib/alva';
import { CONTACT_WHATSAPP, EVENT_END } from '../lib/reveillon';
import { trackEvent } from '../services/posthogAnalyticsService';

const FaqSection: React.FC<{ heading: string; items: FaqItem[]; page: string }> = ({ heading, items, page }) => (
  <section className="mb-12">
    <h3 className="font-display font-black text-2xl mb-3">{heading}</h3>
    <div className="divide-y divide-gray-200 border-y border-gray-200">
      {items.map(({ id, q, a }) => (
        <details
          key={id}
          className="group"
          onToggle={(e) => {
            if (e.currentTarget.open) trackEvent('faq_opened', { question: id, page, category: 'FAQ' });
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

interface FaqContentProps {
  /** Path of the page showing the FAQ, for analytics. */
  page: string;
  /** Shown between the event and community questions while the event is on. */
  children?: React.ReactNode;
}

/** The questions and contact button. Used by the homepage (#faq) and the /faq page. */
const FaqContent: React.FC<FaqContentProps> = ({ page, children }) => {
  const { i18n } = useTranslation();
  const t = FAQ_COPY[(i18n.resolvedLanguage ?? 'en') as SupportedLanguage];
  const [eventIsOn] = useState(() => Date.now() < EVENT_END);
  const contactUrl = `https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(t.contactMessage)}`;

  return (
    <>
      {eventIsOn && (
        <>
          <FaqSection heading={t.eventHeading} items={t.event} page={page} />
          {children}
        </>
      )}
      <FaqSection heading={t.communityHeading} items={t.community} page={page} />
      <div className="text-center">
        <p className="font-display font-black text-2xl mb-5">{t.moreTitle}</p>
        <button
          onClick={() => handleCTAClick('faq_contact', 'Message us', page, contactUrl)}
          className="w-full flex items-center justify-center gap-2 rounded-2xl bg-green-700 px-4 py-3.5 font-bold text-white transition-colors hover:bg-green-800"
        >
          <MessageCircle className="w-5 h-5 flex-shrink-0" />
          {t.contact}
        </button>
      </div>
    </>
  );
};

export default FaqContent;
