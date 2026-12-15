import { updateMetadata, updateOrganizationMetadata } from './metadata';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enTranslations from './locales/en.json';
import esTranslations from './locales/es.json';
import zhTranslations from './locales/zh.json';
import deTranslations from './locales/de.json';
import frTranslations from './locales/fr.json';
import arTranslations from './locales/ar.json';

import ptTranslations from './locales/pt.json';
import koTranslations from './locales/ko.json';
import itTranslations from './locales/it.json';
import trTranslations from './locales/tr.json';

const resources = {
  en: { translation: enTranslations },
  es: { translation: esTranslations },
  zh: { translation: zhTranslations },
  de: { translation: deTranslations },
  fr: { translation: frTranslations },
  ar: { translation: arTranslations },
  pt: { translation: ptTranslations },
  ko: { translation: koTranslations },
  it: { translation: itTranslations },
  tr: { translation: trTranslations },
};
const SUPPORTED_LANGUAGES = Object.keys(resources);

const getInitialLanguage = () => {
  try {
    const saved = localStorage.getItem('glp_language') || localStorage.getItem('i18nextLng');
    if (saved && SUPPORTED_LANGUAGES.includes(saved)) {
      return saved;
    }
  } catch { /* Storage can be unavailable in private browsing. */ }
  return 'en';
};

const initialLang = getInitialLanguage();

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: initialLang,
    fallbackLng: 'en',
    supportedLngs: SUPPORTED_LANGUAGES,
    returnEmptyString: false,
    parseMissingKeyHandler: (_key, fallback) => fallback || '',
    interpolation: {
      escapeValue: false // React already safes from xss
    }
  });

if (typeof window !== 'undefined') {
  const applyLanguage = lng => {
    document.documentElement.lang = lng;
    document.documentElement.dir = 'ltr';
    const t = i18n.getFixedT(lng);
    updateMetadata(t);
    updateOrganizationMetadata(t);
  };
  applyLanguage(initialLang);
  i18n.on('languageChanged', lng => {
    applyLanguage(lng);
    try {
      localStorage.setItem('glp_language', lng);
      localStorage.setItem('i18nextLng', lng);
    } catch { /* Keep the selection in memory if storage is unavailable. */ }
  });

  // Native validation follows the browser's locale unless a localized message is supplied.
  function translateValidity(input) {
    if (!input.validity || !input.setCustomValidity) return;
    input.setCustomValidity('');
    if (i18n.resolvedLanguage === 'en') return;
    const key = input.validity.valueMissing
      ? input.type === 'checkbox' ? 'checkBox' : input.tagName === 'SELECT' ? 'chooseOption' : 'fillField'
      : input.validity.typeMismatch && input.type === 'email' ? 'emailAddress' : null;
    if (key) input.setCustomValidity(i18n.t('validation.' + key));
  }
  document.addEventListener('invalid', event => translateValidity(event.target), true);
  document.addEventListener('input', event => {
    if (event.target.validity?.customError) event.target.setCustomValidity('');
  });
  i18n.on('languageChanged', () => {
    document.querySelectorAll('input:invalid, select:invalid, textarea:invalid').forEach(translateValidity);
  });
}

export default i18n;
