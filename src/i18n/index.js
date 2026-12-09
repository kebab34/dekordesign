import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import fr from './fr';

// Langue mémorisée (le stockage local peut être bloqué en navigation privée)
let savedLang = 'fr';
try { savedLang = localStorage.getItem('lang') || 'fr'; } catch { /* stockage indisponible */ }

i18n
  .use(initReactI18next)
  .init({
    // Anglais chargé à la demande (loadLanguage) : la plupart des visiteurs restent en français
    resources: { fr: { translation: fr } },
    partialBundledLanguages: true,
    lng: 'fr',
    fallbackLng: 'fr',
    interpolation: { escapeValue: false },
  });

// Garde <html lang> synchronisé avec la langue affichée (lecteurs d'écran, moteurs de recherche)
document.documentElement.lang = i18n.language;
i18n.on('languageChanged', lng => { document.documentElement.lang = lng; });

// Charge les textes d'une langue si besoin, puis l'affiche
export const loadLanguage = async lang => {
  if (lang !== 'fr' && !i18n.hasResourceBundle(lang, 'translation')) {
    const { default: texts } = await import(/* webpackChunkName: "i18n-en" */ './en');
    i18n.addResourceBundle(lang, 'translation', texts);
  }
  await i18n.changeLanguage(lang);
};

// Langue mémorisée autre que le français : l'application attend ses textes avant de s'afficher
export const i18nReady = savedLang === 'en' ? loadLanguage('en').catch(() => {}) : Promise.resolve();

export default i18n;
