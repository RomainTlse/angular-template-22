export const APP_LANGUAGES = ['fr', 'en'] as const;
export type AppLanguage = (typeof APP_LANGUAGES)[number];

export const APP_TRANSLATION_CONFIG = {
  availableLangs: [...APP_LANGUAGES],
  defaultLang: 'fr',
  fallbackLang: 'fr',
  reRenderOnLangChange: true,
};

export const APP_LOCALE_CONFIG = {
  defaultLocale: 'fr-FR',
  defaultCurrency: 'EUR',
  langToLocaleMapping: { fr: 'fr-FR', en: 'en-GB' },
  localeToCurrencyMapping: { 'fr-FR': 'EUR', 'en-GB': 'GBP' },
};
