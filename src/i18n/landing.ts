// Lightweight i18n setup for the live Alva site (landing page + language
// switcher). Deliberately separate from ./index.ts (the old, much larger
// CCC resource bundles) — the new site only needs a handful of short keys
// per language, not ~50KB of unused legacy translation data per locale.
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/landing/en.json';
import pt from './locales/landing/pt.json';
import es from './locales/landing/es.json';
import fr from './locales/landing/fr.json';

export const SUPPORTED_LANGUAGES = ['en', 'pt', 'es', 'fr'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

/** Open Graph / <html lang> codes. */
export const LOCALES: Record<SupportedLanguage, string> = { en: 'en_US', pt: 'pt_BR', es: 'es_ES', fr: 'fr_FR' };

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      pt: { translation: pt },
      es: { translation: es },
      fr: { translation: fr },
    },
    supportedLngs: SUPPORTED_LANGUAGES as unknown as string[],
    // Match regional codes such as pt-BR (the default on Brazilian phones) to 'pt'.
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    fallbackLng: 'en',
    // New storage key: 'i18nextLng' may hold an English value saved by an old bug, not by the visitor
    detection: { lookupLocalStorage: 'ccc_language' },
    debug: false,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
