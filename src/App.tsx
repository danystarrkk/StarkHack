// Root layout for the real router (replaces the old activeTab state machine).
// The screen a URL shows is decided by the route table in src/app/router.tsx
// and rendered through <Outlet />; this component keeps the shell exactly as
// it was: background layers, Navbar, Footer and the Mainframe terminal modal.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { MainframeTerminalModal } from './components/MainframeTerminalModal';
import { GlobalErrorBoundary } from './components/GlobalErrorBoundary';
import { ConstellationBackground } from './components/ConstellationBackground';
import { TerminalContext } from './app/terminal';
import { initReveal } from './lib/reveal';

export default function App() {
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const location = useLocation();
  const shellRef = useRef<HTMLDivElement | null>(null);

  // Motion CORE (site-motion): único punto de cableado del reveal progresivo.
  // initReveal no hace nada sin IntersectionObserver, así que sin JS/soporte
  // el contenido queda visible (regla de degradación).
  useEffect(() => initReveal(shellRef.current ?? document.body), []);

  // Preserves the old handleNavigate behaviour: every navigation returns to
  // the top of the page.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  const terminal = useMemo(
    () => ({ openTerminal: () => setIsTerminalOpen(true) }),
    []
  );

  return (
    <TerminalContext.Provider value={terminal}>
      <div ref={shellRef} className="min-h-screen bg-[#05070a] text-[#e1e1e1] font-mono selection:bg-[#60a7bf]/30 selection:text-[#8cc6dd] flex flex-col justify-between relative overflow-x-hidden">
        {/* Fondo: solo la Red de Constelación — única capa decorativa,
            pointer-events-none y sin texto interactivo. */}
        <div className="pointer-events-none fixed inset-0 z-0">
          {/* Red de Constelación: grafo de subnet determinista (doble de densidad) bajo un blur estático de 1.5px, la capa más profunda. */}
          <ConstellationBackground />
        </div>

        <div className="relative z-10 flex flex-col min-h-screen">
          {/* Navigation Bar */}
          <Navbar onOpenTerminal={() => setIsTerminalOpen(true)} />

          {/* Routed screen (Home, Writeups, Projects, Certifications, About,
              detail pages or the 404 state) — a render crash anywhere below
              becomes the honest global fallback, never a white screen.
              T1 (animation-pass): keyed by pathname, so every route change
              remounts this wrapper and the new screen plays a single fade +
              12px slide-up entrance (280ms, ease-elegant curve, transform +
              opacity only — .route-enter in src/index.css). flex-1 flex
              flex-col keeps the shell contract: routed `flex-1` roots still
              stretch and the footer stays pinned at the bottom of the column. */}
          <GlobalErrorBoundary>
            <div key={location.pathname} className="route-enter flex flex-1 flex-col">
              <Outlet />
            </div>
          </GlobalErrorBoundary>

          {/* Bottom Telemetry Bar */}
          <Footer />
        </div>

        <MainframeTerminalModal
          isOpen={isTerminalOpen}
          onClose={() => setIsTerminalOpen(false)}
        />
      </div>
    </TerminalContext.Provider>
  );
}
