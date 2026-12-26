import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, Globe, Menu, Search, X } from 'lucide-react';
import { useI18n } from '../app/i18n';

interface NavbarProps {
  onOpenTerminal: () => void;
  onOpenSearch?: () => void;
  readingProgress?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenTerminal,
  onOpenSearch,
  readingProgress,
}) => {
  const { lang, setLang, ui } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setLangMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!langMenuOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [langMenuOpen]);

  const pathname = location.pathname;
  const isActive = (section: 'home' | 'writeups' | 'projects' | 'certifications' | 'about') => {
    if (section === 'home') return pathname === '/';
    if (section === 'writeups') return pathname === '/writeups' || pathname.startsWith('/writeups/');
    if (section === 'projects') return pathname === '/projects' || pathname.startsWith('/projects/');
    if (section === 'certifications') return pathname === '/certifications';
    return pathname === '/about';
  };

  const navItems: Array<{
    key: 'home' | 'writeups' | 'projects' | 'certifications' | 'about';
    label: string;
    path: string;
  }> = [
    { key: 'home', label: ui.nav.home, path: '/' },
    { key: 'writeups', label: ui.nav.writeups, path: '/writeups' },
    { key: 'projects', label: ui.nav.projects, path: '/projects' },
    { key: 'certifications', label: ui.nav.certifications, path: '/certifications' },
    { key: 'about', label: ui.nav.about, path: '/about' },
  ];

  const handleNavClick = (path: string) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-16 bg-[#0C0F14]/85 backdrop-blur-md border-b border-[#232A36]">
        <div className="max-w-[1120px] mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-4 md:gap-6">
          {/* Brand: logo opens terminal, STARKHACK goes Home */}
          <div className="inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap">
            <button
              type="button"
              onClick={onOpenTerminal}
              title={ui.nav.terminalAria}
              aria-label={ui.nav.terminalAria}
              className="inline-flex items-center justify-center shrink-0 cursor-pointer opacity-95 hover:opacity-100 hover:brightness-110 transition-[opacity,filter] duration-[120ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] rounded-[6px]"
            >
              <img
                src="/ui/logoStarkHack.svg"
                alt=""
                aria-hidden="true"
                className="w-12 h-12 block object-contain shrink-0"
              />
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('/')}
              className="inline-flex items-center text-[#EAECEF] hover:text-[#60A7BF] transition-colors duration-[120ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] rounded-[6px] cursor-pointer"
            >
              <span className="font-semibold text-[16px] leading-none tracking-wider text-[#EAECEF]">
                STARKHACK
              </span>
            </button>
          </div>

          {/* Desktop Navigation */}
          <nav
            aria-label={lang === 'es' ? 'Navegación principal' : 'Primary navigation'}
            className="hidden md:flex items-center gap-7 lg:gap-8"
          >
            {navItems.map((item) => {
              const active = isActive(item.key);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNavClick(item.path)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative inline-flex items-center py-1.5 text-[14px] font-medium whitespace-nowrap shrink-0 rounded-[6px] transition-colors duration-[120ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] cursor-pointer ${
                    active ? 'text-[#EAECEF]' : 'text-[#94A0B2] hover:text-[#EAECEF]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-[#60A7BF]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Desktop Quick Search */}
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label={ui.nav.searchAria}
              className="hidden sm:inline-flex items-center gap-2 h-9 px-2.5 rounded-[6px] bg-[#13171F] border border-[#232A36] text-[#94A0B2] hover:bg-[#1A202B] hover:text-[#EAECEF] hover:border-[#60A7BF]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] transition-colors duration-[120ms] ease-out whitespace-nowrap cursor-pointer"
            >
              <Search className="w-4 h-4 shrink-0 text-[#778191]" aria-hidden="true" />
              <span className="font-mono text-[12px]">{ui.nav.searchPlaceholder}</span>
              <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded-[6px] bg-[#1A202B] border border-[#232A36] text-[#778191]">
                Ctrl+K
              </kbd>
            </button>

            {/* Mobile Search Icon */}
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label={ui.nav.searchAria}
              className="sm:hidden inline-flex items-center justify-center w-9 h-9 rounded-[6px] bg-[#13171F] border border-[#232A36] text-[#94A0B2] hover:bg-[#1A202B] hover:text-[#EAECEF] hover:border-[#60A7BF]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] transition-colors duration-[120ms] ease-out"
            >
              <Search className="w-[17px] h-[17px]" aria-hidden="true" />
            </button>

            {/* Compact Globe Language Dropdown (Desktop) */}
            <div ref={langMenuRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setLangMenuOpen((prev) => !prev)}
                aria-label={ui.nav.langAria}
                aria-haspopup="menu"
                aria-expanded={langMenuOpen}
                title={ui.nav.langAria}
                className={`inline-flex items-center justify-center w-9 h-9 rounded-[6px] bg-[#13171F] border text-[#94A0B2] hover:bg-[#1A202B] hover:text-[#EAECEF] hover:border-[#60A7BF]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] transition-colors duration-[120ms] ease-out cursor-pointer ${
                  langMenuOpen ? 'border-[#60A7BF]/55 bg-[#1A202B] text-[#EAECEF]' : 'border-[#232A36]'
                }`}
              >
                <Globe className="w-4 h-4" aria-hidden="true" />
              </button>

              <div
                role="menu"
                aria-label={ui.nav.langAria}
                className={`absolute right-0 top-full mt-2 w-40 p-1 rounded-[8px] matte-aluminum border border-[#232A36] shadow-[0_12px_28px_-8px_rgba(0,0,0,0.5)] origin-top-right transition-[opacity,transform] duration-[120ms] ease-out z-50 ${
                  langMenuOpen
                    ? 'opacity-100 scale-100 pointer-events-auto'
                    : 'opacity-0 scale-95 pointer-events-none'
                }`}
              >
                <button
                  role="menuitemradio"
                  aria-checked={lang === 'es'}
                  type="button"
                  onClick={() => {
                    setLang('es');
                    setLangMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-[6px] font-mono text-[12px] transition-colors duration-[120ms] ease-out cursor-pointer ${
                    lang === 'es'
                      ? 'bg-[#1A202B] text-[#EAECEF]'
                      : 'text-[#94A0B2] hover:bg-[#1A202B] hover:text-[#EAECEF]'
                  }`}
                >
                  <span>Español (ES)</span>
                  {lang === 'es' && (
                    <Check className="w-3.5 h-3.5 text-[#60A7BF] shrink-0" aria-hidden="true" />
                  )}
                </button>
                <button
                  role="menuitemradio"
                  aria-checked={lang === 'en'}
                  type="button"
                  onClick={() => {
                    setLang('en');
                    setLangMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-[6px] font-mono text-[12px] transition-colors duration-[120ms] ease-out cursor-pointer ${
                    lang === 'en'
                      ? 'bg-[#1A202B] text-[#EAECEF]'
                      : 'text-[#94A0B2] hover:bg-[#1A202B] hover:text-[#EAECEF]'
                  }`}
                >
                  <span>English (EN)</span>
                  {lang === 'en' && (
                    <Check className="w-3.5 h-3.5 text-[#60A7BF] shrink-0" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? ui.nav.closeMenuAria : ui.nav.menuAria}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-[6px] bg-[#13171F] border border-[#232A36] text-[#94A0B2] hover:bg-[#1A202B] hover:text-[#EAECEF] hover:border-[#60A7BF]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] transition-colors duration-[120ms] ease-out"
            >
              {mobileMenuOpen ? (
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              ) : (
                <Menu className="w-[18px] h-[18px]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Reading Progress Bar on Detail Views (2px GPU-composited scaleX) */}
        {typeof readingProgress === 'number' && (
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-0 right-0 h-[2px] bg-transparent pointer-events-none overflow-hidden"
          >
            <div
              className="h-full w-full bg-[#60A7BF] origin-left will-change-transform transition-transform duration-75 ease-out"
              style={{ transform: `scaleX(${Math.max(0, Math.min(1, readingProgress / 100))})` }}
            />
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-16 z-30 bg-[#0C0F14]/95 backdrop-blur-md border-b border-[#232A36] px-4 py-4">
          <nav
            aria-label={lang === 'es' ? 'Navegación móvil' : 'Mobile navigation'}
            className="flex flex-col gap-1"
          >
            {navItems.map((item) => {
              const active = isActive(item.key);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNavClick(item.path)}
                  className={`w-full text-left px-3 py-2.5 rounded-[6px] text-[15px] font-medium transition-colors duration-[120ms] ease-out ${
                    active
                      ? 'bg-[#1A202B] text-[#60A7BF] border border-[#60A7BF]/35'
                      : 'text-[#94A0B2] hover:bg-[#13171F] hover:text-[#EAECEF] border border-transparent'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-4 pt-4 border-t border-[#232A36] flex items-center justify-between">
            <span className="font-mono text-[12px] text-[#778191]">{ui.nav.langAria}</span>
            <div className="inline-flex items-center p-0.5 rounded-[6px] bg-[#13171F] border border-[#232A36]">
              <button
                type="button"
                onClick={() => setLang('es')}
                className={`px-3 py-1 rounded-[6px] font-mono text-[12px] transition-colors duration-[120ms] ease-out ${
                  lang === 'es' ? 'bg-[#1A202B] text-[#EAECEF]' : 'text-[#778191]'
                }`}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded-[6px] font-mono text-[12px] transition-colors duration-[120ms] ease-out ${
                  lang === 'en' ? 'bg-[#1A202B] text-[#EAECEF]' : 'text-[#778191]'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
