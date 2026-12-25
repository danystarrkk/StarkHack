import esLocale from '../locales/es.json';
import enLocale from '../locales/en.json';

export type Language = 'es' | 'en';

export type UiDictionary = typeof esLocale & {
  projects: typeof esLocale.projects & { categories: Record<string, string> };
  certs: typeof esLocale.certs & { categories: Record<string, string> };
};

export const UI_TEXT: Record<Language, UiDictionary> = {
  es: esLocale as UiDictionary,
  en: enLocale as UiDictionary,
};

export function getUi(lang: Language): UiDictionary {
  return UI_TEXT[lang];
}
