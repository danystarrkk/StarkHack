import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getUi, type Language, type UiDictionary } from '../lib/i18n';

const STORAGE_KEY = 'starkhack_lang';

interface I18nController {
  lang: Language;
  setLang: (lang: Language) => void;
  ui: UiDictionary;
}

const DEFAULT_I18N: I18nController = {
  lang: 'es',
  setLang: () => {},
  ui: getUi('es'),
};

export const I18nContext = createContext<I18nController>(DEFAULT_I18N);

function readInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'es';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === 'en' ? 'en' : 'es';
  } catch {
    return 'es';
  }
}

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(readInitialLanguage);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors in restricted contexts.
      }
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const value = useMemo<I18nController>(
    () => ({
      lang,
      setLang,
      ui: getUi(lang),
    }),
    [lang, setLang]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = (): I18nController => useContext(I18nContext);
