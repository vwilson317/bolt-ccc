import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';
import type { SupportedLanguage } from '../i18n/landing';
import { trackCTAClick } from '../services/posthogAnalyticsService';

const NAMES: Record<SupportedLanguage, string> = { pt: 'Português', en: 'English', es: 'Español', fr: 'Français' };

/** Language picker for dark page headers. Sits just left of the SiteHeader menu button. */
const LanguageSelect: React.FC = () => {
  const { i18n } = useTranslation();

  return (
    <label className="absolute right-16 top-1/2 z-20 flex -translate-y-1/2 items-center gap-1.5 text-white">
      <Globe className="w-4 h-4" aria-hidden="true" />
      <span className="sr-only">Language</span>
      <select
        data-lang-switch
        value={i18n.resolvedLanguage}
        onChange={(e) => {
          trackCTAClick('language_switch', e.target.value, window.location.pathname);
          i18n.changeLanguage(e.target.value);
        }}
        className="cursor-pointer bg-slate-950 py-2 text-base font-semibold text-white"
      >
        {Object.entries(NAMES).map(([code, name]) => (
          <option key={code} value={code}>{name}</option>
        ))}
      </select>
    </label>
  );
};

export default LanguageSelect;
