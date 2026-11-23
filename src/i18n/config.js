import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enTranslations from './locales/en.json';
import esTranslations from './locales/es.json';
import zhTranslations from './locales/zh.json';
import deTranslations from './locales/de.json';
import frTranslations from './locales/fr.json';
import arTranslations from './locales/ar.json';

const SUPPORTED_LANGUAGES = ['en', 'es', 'zh', 'de', 'fr', 'ar'];

const getInitialLanguage = () => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('glp_language') || localStorage.getItem('i18nextLng');
    if (saved && SUPPORTED_LANGUAGES.includes(saved)) {
      return saved;
    }
  }
  return 'en';
};

const initialLang = getInitialLanguage();

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enTranslations },
      es: { translation: esTranslations },
      zh: { translation: zhTranslations },
      de: { translation: deTranslations },
      fr: { translation: frTranslations },
      ar: { translation: arTranslations }
    },
    lng: initialLang,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // React already safes from xss
    }
  });

if (typeof window !== 'undefined') {
  document.documentElement.lang = initialLang;
  document.documentElement.dir = initialLang === 'ar' ? 'rtl' : 'ltr';

  i18n.on('languageChanged', (lng) => {
    localStorage.setItem('glp_language', lng);
    localStorage.setItem('i18nextLng', lng);
    document.documentElement.lang = lng;
    document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr';
  });
}

export default i18n;
