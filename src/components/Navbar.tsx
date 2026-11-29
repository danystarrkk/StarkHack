import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Terminal, Code, FileText, Award, User } from 'lucide-react';

interface NavbarProps {
  onOpenTerminal: () => void;
}

// Router-driven navigation: every item is a real URL (NavLink gives the same
// active-state styling the tabbed shell had). Paths match the route table in
// src/app/router.tsx.
const navItems = [
  { id: 'home', label: 'Home', to: '/', icon: Terminal },
  { id: 'writeups', label: 'Writeups', to: '/writeups', icon: FileText },
  { id: 'projects', label: 'Projects', to: '/projects', icon: Code },
  { id: 'certifications', label: 'Certifications', to: '/certifications', icon: Award },
  { id: 'about', label: 'About', to: '/about', icon: User },
] as const;

export const Navbar: React.FC<NavbarProps> = ({ onOpenTerminal }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileMenuEntered, setMobileMenuEntered] = useState(false);
  const navigate = useNavigate();

  // Mobile dropdown entrance (animation-pass T3): the menu mounts in its
  // hidden position and only flips to rest after the first painted frame, so
  // the browser has a start style for the tiny slide (transform only). The
  // fade comes from the existing `motion-modal-in` primitive, which also sits
  // in the prefers-reduced-motion guard of index.css — that guard neutralizes
  // both the fade and the slide for reduced-motion users.
  useEffect(() => {
    if (!mobileMenuOpen) {
      setMobileMenuEntered(false);
      return;
    }
    let innerFrame = 0;
    const outerFrame = requestAnimationFrame(() => {
      innerFrame = requestAnimationFrame(() => setMobileMenuEntered(true));
    });
    return () => {
      cancelAnimationFrame(outerFrame);
      cancelAnimationFrame(innerFrame);
    };
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#1b1f29] bg-[#05070a]/90 backdrop-blur-md">
      {/* Full-bleed bar: no max-width cap, the header spans the whole viewport. */}
      <div className="flex h-16 w-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left Zone: brand logo (console easter egg) + wordmark (home) */}
        <div className="flex shrink-0 items-center gap-3">
          {/* Fun bit: the ×͜× mascot deploys the interactive shell. */}
          <button
            onClick={onOpenTerminal}
            className="group flex h-8 w-8 items-center justify-center rounded border border-[#60a7bf]/40 bg-[#10141c] font-mono text-sm font-bold text-[#60a7bf] shadow-glow-accent transition-all duration-350 ease-elegant hover:-translate-y-0.5 hover:border-[#60a7bf] focus:outline-none focus-visible:-translate-y-0.5 focus-visible:border-[#60a7bf]"
            title="Abrir Shell Interactivo"
            aria-label="Abrir Shell Interactivo"
          >
            <span className="-translate-y-px">×͜×</span>
          </button>

          <button
            onClick={() => navigate('/')}
            className="group font-mono text-base font-bold tracking-wider text-[#e1e1e1] transition-colors duration-350 ease-elegant hover:text-[#8cc6dd] focus:outline-none focus-visible:text-[#8cc6dd]"
            title="Ir al inicio"
          >
            STARK<span className="text-[#60a7bf]">HACK</span>
          </button>
        </div>

        {/* Right Zone: nav links + online badge + mobile hamburger */}
        <div className="flex min-w-0 items-center justify-end gap-6">
          <nav className="hidden items-center gap-7 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.id}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `group relative py-1 font-mono text-xs tracking-wider transition-colors duration-350 ease-elegant hover:text-[#8cc6dd] focus-visible:text-[#60a7bf] ${
                    isActive ? 'font-medium text-[#60a7bf]' : 'text-[#879299]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    {/* Animated underline: always mounted so the active
                        state slides it in (scale-x 0 → 1) instead of popping
                        in with the conditional render; inactive links reveal
                        it subtly on hover/keyboard focus. */}
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-[#60a7bf] transition-transform duration-350 ease-elegant ${
                        isActive
                          ? 'scale-x-100'
                          : 'scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100'
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center md:flex">
            <div className="flex items-center gap-2 rounded border border-[#1b1f29] bg-[#10141c] px-3 py-1 font-mono text-[11px] text-[#91c48b]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#91c48b] shadow-[0_0_6px_#91c48b]" />
              <span className="font-semibold tracking-wider">STARK</span>
              <span className="text-[#3d484e]">•</span>
              <span className="font-semibold tracking-wider text-[#91c48b]">ONLINE</span>
            </div>
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded border border-[#1b1f29] p-2 text-[#bdc8cf] transition-colors duration-350 ease-elegant hover:text-[#60a7bf] focus-visible:border-[#60a7bf] focus-visible:text-[#60a7bf] md:hidden"
            aria-label="Abrir menú"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div
          className={`motion-modal-in border-b border-[#1b1f29] bg-[#10141c] shadow-elevated px-4 py-3 transition-transform duration-300 ease-elegant md:hidden ${
            mobileMenuEntered ? 'translate-y-0' : '-translate-y-1'
          }`}
        >
          <div className="flex flex-col gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.id}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded px-3 py-2 text-left font-mono text-xs tracking-wider transition-colors duration-350 ease-elegant ${
                      isActive
                        ? 'bg-[#1b1f29] text-[#60a7bf]'
                        : 'text-[#bdc8cf] hover:bg-[#141821] hover:text-white focus-visible:bg-[#141821] focus-visible:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            <div className="flex items-center justify-between border-t border-[#1b1f29] pt-2 mt-1 px-3 text-xs text-[#91c48b]">
              <span>• STARK • ONLINE</span>
              <button
                onClick={() => {
                  onOpenTerminal();
                  setMobileMenuOpen(false);
                }}
                className="text-[#60a7bf] font-bold transition-colors duration-350 ease-elegant hover:text-[#8cc6dd] focus-visible:text-[#8cc6dd]"
              >
                &gt;_ PTY/0
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
