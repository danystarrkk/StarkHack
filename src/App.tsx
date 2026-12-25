import { useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { MainframeTerminalModal } from './components/MainframeTerminalModal';
import { SearchModal } from './components/SearchModal';
import { GlobalErrorBoundary } from './components/GlobalErrorBoundary';
import { TerminalContext } from './app/terminal';
import { I18nProvider } from './app/i18n';
import { UiChromeProvider, useUiChrome } from './app/uiChrome';

function AppShell() {
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const location = useLocation();
  const { readingProgress, setReadingProgress } = useUiChrome();

  const isDetailPage =
    location.pathname.startsWith('/writeups/') || location.pathname.startsWith('/projects/');

  useEffect(() => {
    window.scrollTo({ top: 0 });
    if (!isDetailPage) {
      setReadingProgress(undefined);
    }
  }, [location.pathname, isDetailPage, setReadingProgress]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsTerminalOpen(false);
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const terminal = useMemo(
    () => ({
      openTerminal: () => {
        setIsSearchOpen(false);
        setIsTerminalOpen(true);
      },
    }),
    []
  );

  return (
    <TerminalContext.Provider value={terminal}>
      <div className="min-h-screen flex flex-col bg-[#0C0F14] text-[#EAECEF]">
        {/* Fixed ultra-subtle anodized matte film grain overlay */}
        <div className="film-grain-overlay" aria-hidden="true" />

        <Navbar
          onOpenTerminal={() => {
            setIsSearchOpen(false);
            setIsTerminalOpen(true);
          }}
          onOpenSearch={() => {
            setIsTerminalOpen(false);
            setIsSearchOpen(true);
          }}
          readingProgress={isDetailPage ? readingProgress : undefined}
        />

        <GlobalErrorBoundary>
          <Outlet />
        </GlobalErrorBoundary>

        <Footer />

        <MainframeTerminalModal
          isOpen={isTerminalOpen}
          onClose={() => setIsTerminalOpen(false)}
        />

        <SearchModal open={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      </div>
    </TerminalContext.Provider>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <UiChromeProvider>
        <AppShell />
      </UiChromeProvider>
    </I18nProvider>
  );
}
