import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { fetchIndex, getCertificates, getProjects } from '../../lib/content';
import type { ContentIndexItem, WriteupIndexItem } from '../../types';
import { useI18n } from '../app/i18n';
import { projectDetailPath, writeupDetailPath } from '../lib/paths';
import { usePrefersReducedMotion } from './MotionPrimitives';

interface MainframeTerminalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface LoadedCatalog {
  writeups: WriteupIndexItem[];
  projects: ContentIndexItem[];
  certificates: ContentIndexItem[];
}

interface EntryAction {
  label: string;
  path: string;
}

interface HelpRow {
  cmd: string;
  desc: string;
}

interface Entry {
  id: number;
  kind: 'cmd' | 'reply';
  text: string;
  secondary?: string;
  helpRows?: HelpRow[];
  accent?: boolean;
  isError?: boolean;
  action?: EntryAction;
}

const SUGGESTED_COMMANDS = ['help', 'writeups', 'proyectos', 'certs', 'whoami', 'clear'] as const;

function resolveRoutePath(rawTarget: string, catalog: LoadedCatalog | null): string | null {
  const cleaned = rawTarget.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
  if (!cleaned || cleaned === 'inicio' || cleaned === 'home') {
    return '/';
  }
  if (cleaned === 'writeups' || cleaned === 'directory') {
    return '/writeups';
  }
  if (cleaned === 'proyectos' || cleaned === 'projects') {
    return '/projects';
  }
  if (cleaned === 'certs' || cleaned === 'certificaciones' || cleaned === 'certifications') {
    return '/certifications';
  }
  if (cleaned === 'sobre-mi' || cleaned === 'about' || cleaned === 'perfil') {
    return '/about';
  }

  if (catalog) {
    const writeupCandidate = cleaned.startsWith('writeups/')
      ? cleaned.slice('writeups/'.length)
      : cleaned;
    const matchedWriteup = catalog.writeups.find(
      (w) =>
        w.slug.toLowerCase() === writeupCandidate ||
        `${w.platform.toLowerCase()}/${w.slug.toLowerCase()}` === writeupCandidate
    );
    if (matchedWriteup && matchedWriteup.platform) {
      return writeupDetailPath(matchedWriteup.platform, matchedWriteup.slug);
    }

    const projectCandidate = cleaned.startsWith('proyectos/')
      ? cleaned.slice('proyectos/'.length)
      : cleaned.startsWith('projects/')
      ? cleaned.slice('projects/'.length)
      : cleaned;
    const matchedProject = catalog.projects.find(
      (p) => p.slug.toLowerCase() === projectCandidate
    );
    if (matchedProject) {
      return projectDetailPath(matchedProject.slug);
    }
  }

  return null;
}

const ShellPrompt: React.FC = () => (
  <span className="select-none shrink-0 whitespace-pre">
    <span className="text-[#60A7BF]">stark@workspace</span>
    <span className="text-[#778191]">:</span>
    <span className="text-[#94A0B2]">~</span>
    <span className="text-[#778191]">$ </span>
  </span>
);

export const MainframeTerminalModal: React.FC<MainframeTerminalModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { lang, setLang, ui } = useI18n();
  const navigate = useNavigate();
  const reducedMotion = usePrefersReducedMotion();

  const [rendered, setRendered] = useState(isOpen);
  const [visible, setVisible] = useState(isOpen);
  const [input, setInput] = useState('');
  const [showBanner, setShowBanner] = useState(true);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [catalog, setCatalog] = useState<LoadedCatalog | null>(null);

  const nextId = useRef(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    if (!catalog) {
      Promise.all([fetchIndex(), getProjects(), getCertificates()])
        .then(([writeups, projects, certificates]) => {
          if (active) setCatalog({ writeups, projects, certificates });
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [isOpen, catalog]);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      if (reducedMotion) {
        setVisible(true);
        return;
      }
      const rafId = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setVisible(true));
      });
      return () => window.cancelAnimationFrame(rafId);
    }

    setVisible(false);
    if (reducedMotion) {
      setRendered(false);
      return;
    }
    const timer = window.setTimeout(() => setRendered(false), 200);
    return () => window.clearTimeout(timer);
  }, [isOpen, reducedMotion]);

  useEffect(() => {
    if (isOpen && rendered) {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 20);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, rendered]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries, showBanner, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const navigateAndClose = useCallback(
    (path: string) => {
      navigate(path);
      onClose();
    },
    [navigate, onClose]
  );

  const executeCommand = useCallback(
    (rawInput: string) => {
      const raw = rawInput.trim();
      if (!raw) return;

      const lower = raw.toLowerCase();
      const parts = lower.split(/\s+/);
      const cmd = parts[0];
      const arg = parts.slice(1).join(' ');

      setHistory((prev) => [raw, ...prev.slice(0, 29)]);
      setHistoryIdx(-1);
      setInput('');

      if (cmd === 'clear') {
        setShowBanner(false);
        setEntries([]);
        return;
      }

      if (cmd === 'exit' || cmd === 'quit') {
        onClose();
        return;
      }

      if (cmd.startsWith('/') && parts.length === 1) {
        const directPath = resolveRoutePath(cmd, catalog);
        if (directPath) {
          navigateAndClose(directPath);
          return;
        }
      }

      const cmdEntry: Entry = {
        id: nextId.current++,
        kind: 'cmd',
        text: raw,
      };

      const append = (reply?: Omit<Entry, 'id' | 'kind'>) => {
        setEntries((prev) =>
          reply
            ? [...prev, cmdEntry, { id: nextId.current++, kind: 'reply', ...reply }]
            : [...prev, cmdEntry]
        );
      };

      if (cmd === 'help') {
        append({
          text: '',
          helpRows:
            lang === 'es'
              ? [
                  { cmd: 'help', desc: 'Lista los comandos disponibles' },
                  { cmd: 'whoami', desc: 'Perfil de Daniel Estrella (Stark)' },
                  { cmd: 'writeups', desc: 'Resumen y acceso al archivo de writeups' },
                  { cmd: 'proyectos', desc: 'Resumen y acceso a repositorios y tooling' },
                  { cmd: 'certs', desc: 'Resumen y acceso a certificaciones' },
                  { cmd: 'open <ruta>', desc: 'Abre inicio, writeups, proyectos, certs o sobre-mi' },
                  { cmd: 'lang es|en', desc: 'Cambia el idioma de la interfaz' },
                  { cmd: 'clear / exit', desc: 'Limpia la consola o cierra el terminal' },
                ]
              : [
                  { cmd: 'help', desc: 'List available commands' },
                  { cmd: 'whoami', desc: 'Daniel Estrella (Stark) profile' },
                  { cmd: 'writeups', desc: 'Writeups archive summary & quick link' },
                  { cmd: 'proyectos', desc: 'Repositories & tooling summary' },
                  { cmd: 'certs', desc: 'Verifiable certifications summary' },
                  { cmd: 'open <route>', desc: 'Open home, writeups, projects, certs, or about' },
                  { cmd: 'lang es|en', desc: 'Switch interface language' },
                  { cmd: 'clear / exit', desc: 'Clear console or close terminal' },
                ],
        });
      } else if (cmd === 'whoami') {
        append({
          text:
            lang === 'es'
              ? 'Daniel Estrella (Stark) — Ciberseguridad ofensiva, Red Team y resolución de CTFs.'
              : 'Daniel Estrella (Stark) — Offensive cybersecurity, Red Team & CTF problem-solving.',
          secondary:
            lang === 'es'
              ? 'Estudiante de Ingeniería en TI enfocado en explotación web, entornos Linux y desarrollo de tooling.'
              : 'IT Engineering student focused on web exploitation, Linux environments, and security tooling.',
          action: {
            label: lang === 'es' ? 'Abrir /sobre-mi' : 'Open /about',
            path: '/about',
          },
        });
      } else if (cmd === 'ls') {
        append({
          text: ui.terminal.lsOutput,
        });
      } else if (cmd === 'writeups') {
        const writeups = catalog?.writeups ?? [];
        const hmvCount = writeups.filter((w) => w.platform.toLowerCase() === 'hackmyvm').length;
        const thmCount = writeups.filter((w) => w.platform.toLowerCase() === 'tryhackme').length;
        const recent = writeups
          .slice(0, 3)
          .map((w) => w.title)
          .join(', ');
        append({
          text:
            lang === 'es'
              ? `${writeups.length} writeups publicados (${hmvCount} HackMyVM · ${thmCount} TryHackMe).`
              : `${writeups.length} published writeups (${hmvCount} HackMyVM · ${thmCount} TryHackMe).`,
          secondary: recent
            ? lang === 'es'
              ? `Recientes: ${recent}.`
              : `Recent: ${recent}.`
            : undefined,
          action: {
            label: lang === 'es' ? 'Abrir /writeups' : 'Open /writeups',
            path: '/writeups',
          },
        });
      } else if (cmd === 'proyectos' || cmd === 'projects') {
        const projects = catalog?.projects ?? [];
        append({
          text:
            lang === 'es'
              ? `${String(projects.length).padStart(2, '0')} repositorios y utilidades de laboratorio.`
              : `${String(projects.length).padStart(2, '0')} lab repositories & utilities.`,
          secondary: projects.map((p) => p.title).join(' · ') || undefined,
          action: {
            label: lang === 'es' ? 'Abrir /proyectos' : 'Open /projects',
            path: '/projects',
          },
        });
      } else if (cmd === 'certs' || cmd === 'certificaciones' || cmd === 'certifications') {
        const certs = catalog?.certificates ?? [];
        const groups = Array.from(
          new Set(
            certs
              .map((c) => (c.group ? (ui.certs.categories[c.group] ?? c.group) : ''))
              .filter(Boolean)
          )
        ).join(' · ');
        append({
          text:
            lang === 'es'
              ? `${String(certs.length).padStart(2, '0')} certificaciones verificables.`
              : `${String(certs.length).padStart(2, '0')} verifiable certifications.`,
          secondary: groups
            ? lang === 'es'
              ? `Grupos: ${groups}.`
              : `Groups: ${groups}.`
            : undefined,
          action: {
            label: lang === 'es' ? 'Abrir /certificaciones' : 'Open /certifications',
            path: '/certifications',
          },
        });
      } else if (cmd === 'open' || cmd === 'abrir' || cmd === 'cd' || cmd === 'goto') {
        const targetPath = arg ? resolveRoutePath(arg, catalog) : null;
        if (targetPath) {
          navigateAndClose(targetPath);
        } else {
          append({
            text:
              lang === 'es'
                ? `Ruta no encontrada: ${arg || '(vacía)'}`
                : `Path not found: ${arg || '(empty)'}`,
            secondary:
              lang === 'es'
                ? 'Rutas válidas: inicio, writeups, proyectos, certs, sobre-mi.'
                : 'Valid routes: home, writeups, projects, certs, about.',
            isError: true,
          });
        }
      } else if (cmd === 'lang') {
        if (arg === 'es' || arg === 'en') {
          setLang(arg);
          append({
            text: arg === 'es' ? 'Idioma actualizado a Español.' : 'Language switched to English.',
            accent: true,
          });
        } else {
          append({
            text: ui.terminal.langUsage,
            isError: true,
          });
        }
      } else {
        append({
          text: `${ui.terminal.notFound} ${raw}`,
          secondary:
            lang === 'es'
              ? "Escribe 'help' para ver los comandos disponibles."
              : "Type 'help' to see available commands.",
          isError: true,
        });
      }
    },
    [
      catalog,
      lang,
      navigateAndClose,
      onClose,
      setLang,
      ui.certs.categories,
      ui.terminal.langUsage,
      ui.terminal.lsOutput,
      ui.terminal.notFound,
    ]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeCommand(input);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      if (history.length === 0) return;
      e.preventDefault();
      const next = Math.min(history.length - 1, historyIdx + 1);
      setHistoryIdx(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      if (historyIdx < 0) return;
      e.preventDefault();
      const next = historyIdx - 1;
      setHistoryIdx(next);
      setInput(next >= 0 ? history[next] : '');
    }
  };

  if (!rendered) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="terminal-modal-title"
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0C0F14]/80 backdrop-blur-sm transition-opacity duration-200 ease-out ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full max-w-[660px] border border-[#232A36] rounded-[12px] shadow-[0_18px_46px_-16px_rgba(0,0,0,0.6)] matte-aluminum overflow-hidden transition-[opacity,transform] duration-200 ease-out ${
          visible ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'
        }`}
      >
        <div className="h-[36px] px-3.5 grid grid-cols-[1fr_auto_1fr] items-center bg-[#13171F] border-b border-[#232A36]">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-[8px] h-[8px] rounded-full bg-[#232A36]" />
            <span className="w-[8px] h-[8px] rounded-full bg-[#232A36]/80" />
            <span className="w-[8px] h-[8px] rounded-full bg-[#232A36]/60" />
            <span className="ml-2 font-mono text-[10px] leading-none text-[#778191] select-none">
              &gt;_
            </span>
          </div>

          <span
            id="terminal-modal-title"
            className="font-mono text-[12px] leading-none text-[#94A0B2] tracking-[0.1px] select-none"
          >
            stark@workspace: ~
          </span>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              aria-label={ui.terminal.closeAria}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[6px] bg-[#0C0F14]/70 border border-[#232A36] font-mono text-[10px] leading-none text-[#778191] hover:text-[#EAECEF] hover:border-[#60A7BF]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] transition-colors duration-[120ms] ease-out cursor-pointer"
            >
              <span>Esc</span>
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          onClick={() => inputRef.current?.focus()}
          className="terminal-scrollbar bg-[#090C10] p-5 font-mono text-[13px] leading-[1.65] flex flex-col gap-3 h-[340px] max-h-[60vh] overflow-y-auto cursor-text"
        >
          {showBanner && (
            <div className="flex flex-col gap-0.5 pb-2.5 border-b border-[#232A36]">
              <p className="text-[#EAECEF]">
                {lang === 'es'
                  ? 'StarkHack Shell — Navegación rápida del portafolio'
                  : 'StarkHack Shell — Quick portfolio navigation'}
              </p>
              <p className="text-[#778191] text-[12px]">
                {lang === 'es'
                  ? "Escribe 'help' o pulsa un comando sugerido abajo."
                  : "Type 'help' or click a suggested command below."}
              </p>
            </div>
          )}

          {entries.map((entry) =>
            entry.kind === 'cmd' ? (
              <p key={entry.id} className="text-[#EAECEF] break-words">
                <ShellPrompt />
                <span>{entry.text}</span>
              </p>
            ) : (
              <div key={entry.id} className="flex flex-col gap-1 -mt-1.5 pl-0.5">
                {entry.helpRows ? (
                  <div className="flex flex-col gap-1 text-[12.5px]">
                    {entry.helpRows.map((row) => (
                      <div key={row.cmd} className="flex items-baseline gap-3">
                        <span className="text-[#EAECEF] w-[108px] shrink-0">{row.cmd}</span>
                        <span className="text-[#94A0B2]">{row.desc}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <>
                    <p
                      className={`text-pretty ${
                        entry.isError
                          ? 'text-[#C87F84]'
                          : entry.accent
                          ? 'text-[#60A7BF]'
                          : 'text-[#EAECEF]'
                      }`}
                    >
                      {entry.text}
                    </p>
                    {entry.secondary && (
                      <p className="text-[12px] text-[#94A0B2] text-pretty">{entry.secondary}</p>
                    )}
                  </>
                )}

                {entry.action && (
                  <div className="pt-0.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigateAndClose(entry.action!.path);
                      }}
                      className="group inline-flex items-center gap-1.5 font-mono text-[12px] text-[#60A7BF] hover:text-[#B5EBFF] hover:underline underline-offset-4 decoration-[#60A7BF]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] rounded-[6px] transition-colors duration-[120ms] ease-out cursor-pointer"
                    >
                      <span>{entry.action.label}</span>
                      <span
                        aria-hidden="true"
                        className="inline-block transition-transform duration-[120ms] ease-out group-hover:translate-x-[4px]"
                      >
                        →
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )
          )}

          <form onSubmit={handleSubmit} className="flex items-center flex-wrap sm:flex-nowrap gap-0">
            <ShellPrompt />
            <div className="relative flex-1 min-w-[120px] flex items-center">
              {input.length === 0 && (
                <span
                  aria-hidden="true"
                  className="terminal-cursor pointer-events-none absolute left-0 inline-block w-[2px] h-[14px] bg-[#60A7BF]"
                />
              )}
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleInputKeyDown}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-label={ui.terminal.ariaInput}
                className={`w-full bg-transparent border-0 p-0 font-mono text-[13px] leading-[1.65] text-[#EAECEF] focus:outline-none focus:ring-0 ${
                  input.length === 0 ? 'caret-transparent' : 'caret-[#60A7BF]'
                }`}
              />
            </div>
          </form>
        </div>

        <div className="px-4 py-2.5 bg-[#13171F] border-t border-[#232A36] flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center flex-wrap gap-1.5" role="group" aria-label={ui.terminal.quickCommandsAria}>
            {SUGGESTED_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => {
                  executeCommand(cmd);
                  inputRef.current?.focus();
                }}
                className="px-2 py-1 rounded-[6px] bg-[#1A202B]/70 border border-[#232A36] font-mono text-[12px] leading-none text-[#94A0B2] hover:text-[#60A7BF] hover:border-[#60A7BF]/45 hover:bg-[#1A202B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] active:scale-[0.98] transition-colors duration-[120ms] ease-out cursor-pointer"
              >
                {cmd}
              </button>
            ))}
          </div>
          <span className="hidden sm:inline font-mono text-[11px] text-[#778191] select-none">
            Enter ↵
          </span>
        </div>
      </div>
    </div>
  );
};
