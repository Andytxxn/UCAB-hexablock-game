import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { Language } from './language';
import en from './locales/en.json';
import es from './locales/es.json';

const i18n = createInstance();

/** Sets up i18next for React with the given language; Spanish fills any missing key. */
export function initI18n(language: Language): void {
  void i18n.use(initReactI18next).init({
    resources: {
      [Language.Spanish]: { translation: es },
      [Language.English]: { translation: en },
    },
    lng: language,
    fallbackLng: Language.Spanish,
    interpolation: { escapeValue: false }, // React already escapes
  });
}
