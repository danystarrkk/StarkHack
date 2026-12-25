import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { MicroToast } from '../components/MicroToast';

interface UiChromeController {
  showToast: (message: string) => void;
  readingProgress: number | undefined;
  setReadingProgress: (progress: number | undefined) => void;
}

const DEFAULT_UI_CHROME: UiChromeController = {
  showToast: () => {},
  readingProgress: undefined,
  setReadingProgress: () => {},
};

const UiChromeContext = createContext<UiChromeController>(DEFAULT_UI_CHROME);

export const UiChromeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [readingProgress, setReadingProgress] = useState<number | undefined>(undefined);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const toastHideTimerRef = useRef<number | null>(null);
  const toastClearTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    if (toastHideTimerRef.current !== null) {
      window.clearTimeout(toastHideTimerRef.current);
    }
    if (toastClearTimerRef.current !== null) {
      window.clearTimeout(toastClearTimerRef.current);
    }

    setToastMessage(message);
    window.requestAnimationFrame(() => {
      setToastVisible(true);
    });

    toastHideTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
      toastHideTimerRef.current = null;
    }, 2100);

    toastClearTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastClearTimerRef.current = null;
    }, 2350);
  }, []);

  useEffect(() => {
    return () => {
      if (toastHideTimerRef.current !== null) window.clearTimeout(toastHideTimerRef.current);
      if (toastClearTimerRef.current !== null) window.clearTimeout(toastClearTimerRef.current);
    };
  }, []);

  const value = useMemo<UiChromeController>(
    () => ({ showToast, readingProgress, setReadingProgress }),
    [showToast, readingProgress]
  );

  return (
    <UiChromeContext.Provider value={value}>
      {children}
      <MicroToast message={toastMessage} visible={toastVisible} />
    </UiChromeContext.Provider>
  );
};

export const useUiChrome = (): UiChromeController => useContext(UiChromeContext);
