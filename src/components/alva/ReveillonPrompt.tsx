import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { trackCTAClick } from '../../services/posthogAnalyticsService';
import { EVENT_END, EVENT_FLYER, EVENT_PATH } from '../../lib/reveillon';

/** Homepage prompt for the New Year's Eve singles meetup. Hides itself once the day is over. */
const ReveillonPrompt: React.FC = () => {
  const { t } = useTranslation();

  const [isOver] = useState(() => Date.now() >= EVENT_END);

  if (isOver) return null;

  return (
    <Link
      to={EVENT_PATH}
      onClick={() => trackCTAClick('reveillon_prompt', 'Réveillon singles meetup', '/')}
      className="relative z-10 mx-auto flex w-[calc(100%-2rem)] max-w-2xl items-center gap-4 overflow-hidden rounded-2xl bg-slate-950 pr-4 text-left text-white shadow-xl transition-transform active:scale-[0.98] sm:gap-6 sm:pr-6 sm:hover:scale-[1.01]"
    >
      <img src={EVENT_FLYER} alt="" width={1080} height={1440} className="h-auto w-32 flex-shrink-0 self-center sm:w-48" />
      <div className="py-4">
        <p className="font-display text-sm font-extrabold text-sunset-300">Réveillon</p>
        <h2 className="font-display text-xl font-extrabold leading-tight sm:text-3xl">{t('reveillon.title')}</h2>
        <p className="mt-1.5 text-sm text-white/80 sm:text-base">{t('reveillon.details')}</p>
        <span className="mt-3 inline-block rounded-full bg-beach-600 px-4 py-2 text-sm font-semibold sm:text-base">
          {t('reveillon.cta')}
        </span>
      </div>
    </Link>
  );
};

export default ReveillonPrompt;
