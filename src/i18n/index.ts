import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ku from './ku';
import ar from './ar';

// Initialize i18next
i18n
  .use(initReactI18next)
  .init({
    resources: {
      ku,
      ar,
    },
    lng: 'ku', // default language
    fallbackLng: 'ku',
    interpolation: {
      escapeValue: false, // React already escapes values
    },
  });

export default i18n;
