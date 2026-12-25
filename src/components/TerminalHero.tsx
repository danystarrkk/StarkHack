import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Terminal } from 'lucide-react';
import { useI18n } from '../app/i18n';
import { usePrefersReducedMotion } from './MotionPrimitives';

interface TerminalHeroProps {
  onOpenTerminal?: () => void;
  writeupCount?: number;
  projectCount?: number;
  certificateCount?: number;
}

function formatQuitoTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/Guayaquil',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }
}

const WHOAMI_CMD = 'whoami';
const WHOAMI_OUT = 'stark — red team & offensive security';
const FOCUS_CMD = 'cat focus.txt';

const CHAR_DELAY_MS = 70;
const ENTER_PAUSE_MS = 250;
const NEXT_CMD_PAUSE_MS = 550;
const HOLD_DURATION_MS = 35_000;
const FADE_DURATION_MS = 200;

type TerminalPhase =
  | 'typing-whoami'
  | 'pause-whoami'
  | 'typing-focus'
  | 'pause-focus'
  | 'idle'
  | 'fading';

interface TerminalPlaybackState {
  phase: TerminalPhase;
  whoamiTyped: string;
  showWhoamiOut: boolean;
  showFocusPrompt: boolean;
  focusTyped: string;
  showFocusOut: boolean;
  showIdlePrompt: boolean;
}

const INITIAL_TERMINAL_STATE: TerminalPlaybackState = {
  phase: 'typing-whoami',
  whoamiTyped: '',
  showWhoamiOut: false,
  showFocusPrompt: false,
  focusTyped: '',
  showFocusOut: false,
  showIdlePrompt: false,
};

const COMPLETED_TERMINAL_STATE: TerminalPlaybackState = {
  phase: 'idle',
  whoamiTyped: WHOAMI_CMD,
  showWhoamiOut: true,
  showFocusPrompt: true,
  focusTyped: FOCUS_CMD,
  showFocusOut: true,
  showIdlePrompt: true,
};

const ShellPrompt: React.FC = () => (
  <span className="select-none">
    <span className="text-[#60A7BF]">stark@workspace</span>
    <span className="text-[#778191]">:</span>
    <span className="text-[#94A0B2]">~</span>
    <span className="text-[#778191]">$ </span>
  </span>
);

export const TerminalHero: React.FC<TerminalHeroProps> = ({
  onOpenTerminal,
  writeupCount = 0,
  projectCount = 0,
  certificateCount = 0,
}) => {
  const { ui } = useI18n();
  const navigate = useNavigate();
  const reducedMotion = usePrefersReducedMotion();

  const dotGridRef = useRef<HTMLDivElement>(null);
  const [quitoTime, setQuitoTime] = useState<string>(() => formatQuitoTime());

  useEffect(() => {
    setQuitoTime(formatQuitoTime());
    const intervalId = window.setInterval(() => {
      setQuitoTime(formatQuitoTime());
    }, 15_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const [terminal, setTerminal] = useState<TerminalPlaybackState>(() =>
    reducedMotion ? COMPLETED_TERMINAL_STATE : INITIAL_TERMINAL_STATE
  );

  const [metricCounts, setMetricCounts] = useState<[number, number, number]>(
    reducedMotion
      ? [writeupCount, projectCount, certificateCount]
      : [0, 0, 0]
  );

  // Realistic Linux shell playback + 35s loop
  useEffect(() => {
    if (reducedMotion) {
      setTerminal(COMPLETED_TERMINAL_STATE);
      return;
    }

    let active = true;
    let timerId = 0;

    const schedule = (fn: () => void, delayMs: number) => {
      timerId = window.setTimeout(() => {
        if (active) fn();
      }, delayMs);
    };

    const runCycle = () => {
      setTerminal(INITIAL_TERMINAL_STATE);

      let whoamiIdx = 0;
      let focusIdx = 0;

      const typeWhoami = () => {
        whoamiIdx += 1;
        setTerminal((prev) => ({
          ...prev,
          phase: 'typing-whoami',
          whoamiTyped: WHOAMI_CMD.slice(0, whoamiIdx),
        }));

        if (whoamiIdx < WHOAMI_CMD.length) {
          schedule(typeWhoami, CHAR_DELAY_MS);
        } else {
          setTerminal((prev) => ({ ...prev, phase: 'pause-whoami' }));
          schedule(() => {
            setTerminal((prev) => ({
              ...prev,
              showWhoamiOut: true,
            }));

            schedule(() => {
              setTerminal((prev) => ({
                ...prev,
                phase: 'typing-focus',
                showFocusPrompt: true,
              }));
              schedule(typeFocus, CHAR_DELAY_MS);
            }, NEXT_CMD_PAUSE_MS);
          }, ENTER_PAUSE_MS);
        }
      };

      const typeFocus = () => {
        focusIdx += 1;
        setTerminal((prev) => ({
          ...prev,
          phase: 'typing-focus',
          focusTyped: FOCUS_CMD.slice(0, focusIdx),
        }));

        if (focusIdx < FOCUS_CMD.length) {
          schedule(typeFocus, CHAR_DELAY_MS);
        } else {
          setTerminal((prev) => ({ ...prev, phase: 'pause-focus' }));
          schedule(() => {
            setTerminal({
              phase: 'idle',
              whoamiTyped: WHOAMI_CMD,
              showWhoamiOut: true,
              showFocusPrompt: true,
              focusTyped: FOCUS_CMD,
              showFocusOut: true,
              showIdlePrompt: true,
            });

            schedule(() => {
              setTerminal((prev) => ({ ...prev, phase: 'fading' }));
              schedule(runCycle, FADE_DURATION_MS);
            }, HOLD_DURATION_MS);
          }, ENTER_PAUSE_MS);
        }
      };

      schedule(typeWhoami, 180);
    };

    runCycle();

    return () => {
      active = false;
      window.clearTimeout(timerId);
    };
  }, [reducedMotion]);

  // 600ms metric count-up driven by real counts from public/index.json
  useEffect(() => {
    const targets: [number, number, number] = [writeupCount, projectCount, certificateCount];

    if (reducedMotion || typeof requestAnimationFrame === 'undefined') {
      setMetricCounts(targets);
      return;
    }

    const duration = 600;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);

      setMetricCounts([
        Math.round(targets[0] * eased),
        Math.round(targets[1] * eased),
        Math.round(targets[2] * eased),
      ]);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setMetricCounts(targets);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, writeupCount, projectCount, certificateCount]);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion || !dotGridRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    const moveX = -(normX * 10);
    const moveY = -(normY * 10);
    dotGridRef.current.style.transform = `translate3d(${moveX.toFixed(2)}px, ${moveY.toFixed(2)}px, 0)`;
  };

  const handleHeroMouseLeave = () => {
    if (!dotGridRef.current) return;
    dotGridRef.current.style.transform = 'translate3d(0px, 0px, 0)';
  };

  return (
    <section
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
      className="relative overflow-hidden"
    >
      <div
        ref={dotGridRef}
        className="absolute -inset-3 hero-dot-grid hero-dot-grid-mask opacity-65 pointer-events-none transition-transform duration-300 ease-out"
        aria-hidden="true"
      />
      <div className="absolute inset-0 hero-ambient-glow pointer-events-none" aria-hidden="true" />
      <div
        className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0C0F14] to-transparent pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-[1120px] mx-auto px-4 md:px-6 pt-10 pb-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column (7/12) */}
          <div className="lg:col-span-7 flex flex-col items-start gap-5 md:gap-6">
            <span className="font-mono text-[12px] leading-4 tracking-[0.25px] text-[#778191]">
              {ui.home.kicker}
            </span>

            <h1 className="font-bold text-[32px] leading-[36px] tracking-[-0.5px] md:text-[44px] md:leading-[48px] md:tracking-[-1px] text-[#EAECEF] text-balance">
              {ui.home.headlineLead}{' '}
              <span className="text-[#60A7BF] italic font-semibold">{ui.home.headlineAccent}</span>
            </h1>

            <p className="text-[14px] leading-[22px] md:text-[16px] md:leading-[26px] text-[#94A0B2] text-pretty max-w-[60ch]">
              {ui.home.subtitle}
            </p>

            <div className="w-full sm:w-auto grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-4 pt-1">
              <button
                type="button"
                onClick={() => navigate('/writeups')}
                className="btn-primary-sheen group inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-[6px] bg-[#60A7BF] text-[#001F28] text-[12px] sm:text-[14px] font-medium hover:bg-[#60A7BF]/92 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0F14] active:scale-[0.99] transition-colors duration-[120ms] ease-out whitespace-nowrap cursor-pointer"
              >
                <span>{ui.home.ctaWriteupsShort}</span>
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block transition-transform duration-[120ms] ease-out group-hover:translate-x-[4px]"
                >
                  →
                </span>
              </button>

              {onOpenTerminal && (
                <button
                  type="button"
                  onClick={onOpenTerminal}
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-[6px] bg-[#13171F] text-[#EAECEF] border border-[#232A36] text-[12px] sm:text-[14px] font-medium hover:border-[#60A7BF]/45 hover:bg-[#1A202B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C0F14] transition-colors duration-[120ms] ease-out whitespace-nowrap cursor-pointer"
                >
                  <Terminal className="w-4 h-4 text-[#60A7BF] shrink-0 hidden sm:block" aria-hidden="true" />
                  <span>{ui.home.ctaTerminal}</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Column (5/12): Matte Linux Terminal Window + Breathing Glow */}
          <div className="lg:col-span-5 relative">
            <div
              aria-hidden="true"
              className="dossier-ambient-glow absolute -inset-12 rounded-full blur-2xl pointer-events-none"
            />

            <aside
              aria-label={ui.home.dossierAria}
              className="relative matte-aluminum border border-[#232A36]/75 rounded-[12px] overflow-hidden"
            >
              {/* Slim 34px Linux Window Titlebar */}
              <div className="h-[34px] px-3.5 py-2 grid grid-cols-[1fr_auto_1fr] items-center border-b border-[#232A36] bg-[#13171F]">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-[8px] h-[8px] rounded-full bg-[#232A36]" />
                  <span className="w-[8px] h-[8px] rounded-full bg-[#232A36]/80" />
                  <span className="w-[8px] h-[8px] rounded-full bg-[#232A36]/60" />
                </div>
                <span className="font-mono text-[12px] leading-none text-[#94A0B2] tracking-[0.1px] select-none">
                  stark@workspace: ~
                </span>
                <div className="flex justify-end" aria-hidden="true">
                  <span className="font-mono text-[10px] leading-none text-[#778191] select-none">
                    &gt;_
                  </span>
                </div>
              </div>

              {/* Deep Matte Console Body (#090C10) */}
              <div className="bg-[#090C10] p-5 font-mono text-[13px] leading-[1.6]">
                <div
                  className={`flex flex-col gap-3.5 transition-opacity duration-200 ease-out ${
                    terminal.phase === 'fading' ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  <div className="flex flex-col gap-0.5">
                    <p className="min-h-[21px] text-[#EAECEF]">
                      <ShellPrompt />
                      <span>{terminal.whoamiTyped}</span>
                      {(terminal.phase === 'typing-whoami' ||
                        (terminal.phase === 'pause-whoami' && !terminal.showWhoamiOut)) && (
                        <span
                          aria-hidden="true"
                          className={`inline-block w-[2px] h-[14px] bg-[#60A7BF] align-[-2px] ${
                            terminal.phase === 'pause-whoami' ? 'terminal-cursor' : ''
                          }`}
                        />
                      )}
                    </p>
                    <p className="min-h-[21px] text-[#EAECEF]/90">
                      {terminal.showWhoamiOut ? WHOAMI_OUT : ''}
                    </p>
                  </div>

                  <div className="flex flex-col gap-0.5">
                    <p className="min-h-[21px] text-[#EAECEF]">
                      {terminal.showFocusPrompt && (
                        <>
                          <ShellPrompt />
                          <span>{terminal.focusTyped}</span>
                          {(terminal.phase === 'typing-focus' ||
                            (terminal.phase === 'pause-focus' && !terminal.showFocusOut)) && (
                            <span
                              aria-hidden="true"
                              className={`inline-block w-[2px] h-[14px] bg-[#60A7BF] align-[-2px] ${
                                terminal.phase === 'pause-focus' ? 'terminal-cursor' : ''
                              }`}
                            />
                          )}
                        </>
                      )}
                    </p>
                    <p className="min-h-[21px] text-[#EAECEF]/90">
                      {terminal.showFocusOut ? ui.home.dossierFocus : ''}
                    </p>
                  </div>

                  {/* Idle Prompt Line with Slim Vertical Line Cursor */}
                  <p className="min-h-[21px]">
                    {terminal.showIdlePrompt && (
                      <>
                        <ShellPrompt />
                        <span
                          aria-hidden="true"
                          className="terminal-cursor inline-block w-[2px] h-[14px] bg-[#60A7BF] align-[-2px]"
                        />
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Tmux-style Bottom Status Bar (real counts with 600ms count-up) */}
              <div className="grid grid-cols-3 divide-x divide-[#232A36] border-t border-[#232A36] bg-[#13171F]">
                <button
                  type="button"
                  onClick={() => navigate('/writeups')}
                  className="px-2 py-2.5 md:py-3 flex flex-col items-center text-center gap-0.5 min-w-0 hover:bg-[#1A202B] transition-colors duration-[120ms] ease-out cursor-pointer"
                >
                  <span className="font-mono text-[13px] text-[#EAECEF] tabular-nums">
                    {String(metricCounts[0]).padStart(2, '0')}
                  </span>
                  <span className="font-mono text-[12px] text-[#778191] truncate max-w-full">
                    {ui.home.metricWriteups}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/projects')}
                  className="px-2 py-2.5 md:py-3 flex flex-col items-center text-center gap-0.5 min-w-0 hover:bg-[#1A202B] transition-colors duration-[120ms] ease-out cursor-pointer"
                >
                  <span className="font-mono text-[13px] text-[#EAECEF] tabular-nums">
                    {String(metricCounts[1]).padStart(2, '0')}
                  </span>
                  <span className="font-mono text-[12px] text-[#778191] truncate max-w-full">
                    {ui.home.metricProjects}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/certifications')}
                  className="px-1.5 py-2.5 md:py-3 flex flex-col items-center text-center gap-0.5 min-w-0 hover:bg-[#1A202B] transition-colors duration-[120ms] ease-out cursor-pointer"
                >
                  <span className="font-mono text-[13px] text-[#EAECEF] tabular-nums">
                    {String(metricCounts[2]).padStart(2, '0')}
                  </span>
                  <span className="font-mono text-[12px] text-[#778191] truncate max-w-full">
                    {ui.home.metricCerts}
                  </span>
                </button>
              </div>
            </aside>

            {/* Subtle Live Presence Metadata (Quito, Ecuador) */}
            <div className="mt-2.5 flex items-center justify-end gap-1.5 font-mono text-[11px] leading-none text-[#778191] tabular-nums tracking-[0.02em] select-none">
              <span>UIO · ECU</span>
              <span aria-hidden="true" className="opacity-50">·</span>
              <time dateTime={quitoTime}>{quitoTime}</time>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
