// Copy for /community, added to the shared i18n instance only when that page loads.
import i18n from './landing';
import en from './locales/community/en.json';
import es from './locales/community/es.json';
import fr from './locales/community/fr.json';
import pt from './locales/community/pt.json';

Object.entries({ en, es, fr, pt }).forEach(([language, copy]) =>
  i18n.addResourceBundle(language, 'translation', copy, true, true)
);
