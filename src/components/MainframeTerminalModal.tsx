import React, { useState, useRef, useEffect, useMemo } from 'react';
import { X, Terminal as TerminalIcon } from 'lucide-react';
import type { ContentIndexItem, WriteupIndexItem } from '../../types';
import { getCertificates, getProjects, getRecentWriteups } from '../../lib/content';
import {
  TERMINAL_WRITEUP_COUNT,
  buildTerminalCertificateLines,
  buildTerminalProjectLines,
  buildTerminalWriteupLines,
} from '../lib/terminalData';

interface MainframeTerminalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// The three real content datasets the terminal commands render (raw
// public/index.json entries via the lib/content.ts pipeline API).
interface TerminalContentEntries {
  writeups: WriteupIndexItem[];
  projects: ContentIndexItem[];
  certificates: ContentIndexItem[];
}

interface CommandHistoryItem {
  command: string;
  output: React.ReactNode;
}

export const MainframeTerminalModal: React.FC<MainframeTerminalModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [inputVal, setInputVal] = useState('');
  const [history, setHistory] = useState<CommandHistoryItem[]>([
    {
      command: 'banner',
      output: (
        <div className="text-[#60a7bf] space-y-1">
          <pre className="text-[10px] leading-tight font-mono">
{`   _____ _____ ___  ______ _   __ _   _   ___  _____ _   __
  /  ___|_   _/ _ \\ | ___ \\ | / /| | | | / _ \\/  __ \\ | / /
  \\ \`--.  | |/ /_\\ \\| |_/ / |/ / | |_| |/ /_\\ \\ /  \\/ |/ / 
   \`--. \\ | ||  _  ||    /|    \\ |  _  ||  _  | |   |    \\ 
  /\\__/ / | || | | || |\\ \\| |\\  \\| | | || | | | \\__/\\ |\\  \\
  \\____/  \\_/\\_| |_/\\_| \\_\\_| \\_/\\_| |_/\\_| |_/\\____/\\_| \\_/`}
          </pre>
          <p className="text-[#879299] text-xs">
            STARK MAINFRAME OS v4.19-RELEASE • TTY/pty0 • CONEXIÓN SEGURA TLS 1.3
          </p>
          <p className="text-[#5a6673] text-[11px]">
            Escribe <span className="text-[#8cc6dd] font-bold">help</span> para ver la lista de comandos disponibles o <span className="text-[#8cc6dd] font-bold">exit</span> para cerrar.
          </p>
        </div>
      ),
    },
  ]);

  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [isMatrixActive, setIsMatrixActive] = useState(false);
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Real content pipeline (public/index.json via lib/content.ts), no mock
  // data. Loaded ONCE on FIRST OPEN: the modal is mounted by the root layout
  // for the whole session, so deferring the fetch until the user really
  // opens the terminal keeps startup free of content requests; the ref guard
  // makes the load one-shot even under StrictMode's double-invoked effects.
  // The modal stays mounted when closed (it renders null below), so the load
  // always completes into live state.
  const [entries, setEntries] = useState<TerminalContentEntries | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [loadError, setLoadError] = useState('');
  const hasStartedLoading = useRef(false);

  useEffect(() => {
    if (!isOpen || hasStartedLoading.current) return;
    hasStartedLoading.current = true;
    setStatus('loading');

    const loadContent = async () => {
      try {
        const [writeups, projects, certificates] = await Promise.all([
          getRecentWriteups(TERMINAL_WRITEUP_COUNT),
          getProjects(),
          getCertificates(),
        ]);
        setEntries({ writeups, projects, certificates });
        setStatus('ready');
      } catch (error) {
        setLoadError(error instanceof Error ? error.message : String(error));
        setStatus('error');
      }
    };

    void loadContent();
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isMatrixActive]);

  // The three content commands render exclusively through the pure row
  // builders of src/lib/terminalData.ts (real fields or honest empty rows).
  const writeupLines = useMemo(
    () => buildTerminalWriteupLines(entries?.writeups ?? []),
    [entries]
  );
  const projectLines = useMemo(
    () => buildTerminalProjectLines(entries?.projects ?? []),
    [entries]
  );
  const certificateLines = useMemo(
    () => buildTerminalCertificateLines(entries?.certificates ?? []),
    [entries]
  );

  // Honest pipeline state shared by the three content commands.
  const pipelineStatusNode: React.ReactNode =
    status === 'error' ? (
      <p className="text-[11px] text-[#d38e91]">
        &gt; ERROR: NO SE PUDO CARGAR EL ÍNDICE DE CONTENIDO: {loadError}
      </p>
    ) : (
      <p className="text-[11px] text-[#879299]">&gt; CARGANDO CONTENIDO DESDE /index.json ...</p>
    );

  if (!isOpen) return null;

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = inputVal.trim();
    if (!raw) return;

    setCommandHistory((prev) => [...prev, raw]);
    setHistoryIndex(-1);

    const parts = raw.split(' ');
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    let resultNode: React.ReactNode = null;

    switch (cmd) {
      case 'help':
        resultNode = (
          <div className="space-y-1 text-xs text-[#bdc8cf]">
            <p className="text-[#60a7bf] font-semibold">// COMANDOS DEL SISTEMA:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] pt-1">
              <div><span className="text-[#8cc6dd] font-semibold">whoami</span> - Imprime identidad y privilegios</div>
              <div><span className="text-[#8cc6dd] font-semibold">cat bio.txt</span> - Muestra la biografía completa</div>
              <div><span className="text-[#8cc6dd] font-semibold">writeups</span> - Lista auditorías y máquinas pwned</div>
              <div><span className="text-[#8cc6dd] font-semibold">projects</span> - Muestra proyectos y repositorios</div>
              <div><span className="text-[#8cc6dd] font-semibold">certs</span> - Lista certificaciones de seguridad</div>
              <div><span className="text-[#8cc6dd] font-semibold">recon &lt;ip&gt;</span> - Escaneo de puertos simulado</div>
              <div><span className="text-[#8cc6dd] font-semibold">sudo su</span> - Intento de escalada de privilegios</div>
              <div><span className="text-[#8cc6dd] font-semibold">matrix</span> - Alternar lluvia digital Matrix</div>
              <div><span className="text-[#8cc6dd] font-semibold">clear</span> - Limpia la pantalla</div>
              <div><span className="text-[#8cc6dd] font-semibold">exit</span> - Cierra la terminal</div>
            </div>
          </div>
        );
        break;

      case 'whoami':
        resultNode = (
          <div className="text-xs text-[#bdc8cf] space-y-1">
            <p><span className="text-[#60a7bf]">USER:</span> Stark (UID: 1000, GID: 1000)</p>
            <p><span className="text-[#60a7bf]">ROL:</span> Security Researcher & CTF Pwnder</p>
            <p><span className="text-[#91c48b]">PRIVILEGES:</span> ELEVATED (cap_sys_admin, sudo nopasswd)</p>
            <p><span className="text-[#5a6673]">FINGERPRINT:</span> 0x9B4E281F0CA4881737461726B</p>
          </div>
        );
        break;

      case 'cat':
        if (arg === 'bio.txt' || arg === 'bio') {
          resultNode = (
            <p className="text-xs text-[#bdc8cf] leading-relaxed">
              Apasionado por la seguridad ofensiva, el análisis de vulnerabilidades y la resolución de máquinas (CTF). Aquí documento mi proceso de aprendizaje, técnicas de intrusión ética y metodologías de defensa en entornos modernos.
            </p>
          );
        } else if (arg === 'flag.txt' || arg === 'flag') {
          resultNode = (
            <p className="text-xs text-[#91c48b] font-bold">
              [+] HTB&#123;st4rk_m41nfr4m3_4cc3ss_gr4nt3d_2024&#125;
            </p>
          );
        } else {
          resultNode = <span className="text-[#d38e91]">cat: {arg}: No such file or directory</span>;
        }
        break;

      case 'writeups':
        resultNode = (
          <div className="space-y-1.5 text-xs">
            <p className="text-[#60a7bf] font-semibold">// ÚLTIMOS WRITEUPS AUDITADOS:</p>
            {status === 'ready'
              ? writeupLines.map((line) =>
                  line.kind === 'empty' ? (
                    <div key="empty" className="text-[11px] text-[#5a6673] italic">
                      &gt; {line.text}
                    </div>
                  ) : (
                    <div key={line.id} className="flex items-center justify-between text-[11px] text-[#bdc8cf]">
                      <span>• {line.title}{line.platform !== undefined ? ` (${line.platform})` : ''}{line.date !== undefined ? ` - ${line.date}` : ''}</span>
                      <span className="text-[#5a6673]">{(line.tags ?? []).join(' • ')}</span>
                    </div>
                  )
                )
              : pipelineStatusNode}
          </div>
        );
        break;

      case 'projects':
        resultNode = (
          <div className="space-y-1.5 text-xs">
            <p className="text-[#60a7bf] font-semibold">// REPOSITORIOS DESTACADOS:</p>
            {status === 'ready'
              ? projectLines.map((line) =>
                  line.kind === 'empty' ? (
                    <div key="empty" className="text-[11px] text-[#5a6673] italic">
                      &gt; {line.text}
                    </div>
                  ) : (
                    <div key={line.id} className="flex items-center justify-between text-[11px] text-[#bdc8cf]">
                      <span>• {line.title}{line.groupLabel !== undefined ? ` (${line.groupLabel})` : ''}</span>
                      <span className="text-[#c4a972]">{line.date ?? ''}</span>
                    </div>
                  )
                )
              : pipelineStatusNode}
          </div>
        );
        break;

      case 'certs':
        resultNode = (
          <div className="space-y-1.5 text-xs">
            <p className="text-[#60a7bf] font-semibold">// ACREDITACIONES:</p>
            {status === 'ready'
              ? certificateLines.map((line) =>
                  line.kind === 'empty' ? (
                    <div key="empty" className="text-[11px] text-[#5a6673] italic">
                      &gt; {line.text}
                    </div>
                  ) : (
                    <div key={line.id} className="text-[11px] text-[#bdc8cf]">
                      • <span className="text-white font-semibold">{line.title}</span>
                      {line.groupLabel !== undefined || line.date !== undefined
                        ? ` (${[line.groupLabel, line.date].filter(Boolean).join(' - ')})`
                        : ''}
                    </div>
                  )
                )
              : pipelineStatusNode}
          </div>
        );
        break;

      case 'recon':
        const target = arg || '10.10.11.234';
        resultNode = (
          <div className="space-y-1 text-xs font-mono">
            <p className="text-[#60a7bf]">Starting Nmap 7.94 ( https://nmap.org ) at {new Date().toLocaleTimeString()}</p>
            <p className="text-[#879299]">Nmap scan report for {target}</p>
            <p className="text-[#bdc8cf]">Host is up (0.042s latency).</p>
            <div className="rounded border border-[#1b1f29] bg-[#07090e] p-2 mt-1 text-[11px] space-y-0.5">
              <p className="text-[#5a6673]">PORT     STATE SERVICE VERSION</p>
              <p className="text-[#91c48b]">80/tcp   open  http    nginx 1.18.0</p>
              <p className="text-[#91c48b]">443/tcp  open  ssl/http nginx 1.18.0 (TLSv1.3)</p>
              <p className="text-[#91c48b]">8080/tcp open  http-proxy Node.js Express framework</p>
            </div>
            <p className="text-[#91c48b] pt-1">Nmap done: 1 IP address (1 host up) scanned in 1.45 seconds</p>
          </div>
        );
        break;

      case 'sudo':
        if (arg.includes('su') || arg.includes('root')) {
          resultNode = (
            <div className="text-xs text-[#c4a972]">
              <p>[i] stark ya posee privilegios de root en esta sesión (UID 0 interceptado).</p>
              <p className="text-[#91c48b]">Bienvenido a las profundidades de la matrix.</p>
            </div>
          );
        } else {
          resultNode = <span className="text-[#d38e91]">sudo: orden no reconocida</span>;
        }
        break;

      case 'matrix':
        setIsMatrixActive((prev) => !prev);
        resultNode = (
          <p className="text-xs text-[#91c48b]">
            {isMatrixActive ? '[-] Efecto Matrix desactivado.' : '[+] Modo Matrix activado. Hack the planet!'}
          </p>
        );
        break;

      case 'clear':
        setHistory([]);
        setInputVal('');
        return;

      case 'exit':
      case 'quit':
        onClose();
        return;

      default:
        resultNode = (
          <span className="text-[#d38e91] text-xs">
            zsh: command not found: {cmd}. Escribe 'help' para ver las órdenes válidas.
          </span>
        );
        break;
    }

    setHistory((prev) => [...prev, { command: raw, output: resultNode }]);
    setInputVal('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIdx = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInputVal(commandHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (commandHistory.length === 0 || historyIndex === -1) return;
      const nextIdx = historyIndex + 1;
      if (nextIdx >= commandHistory.length) {
        setHistoryIndex(-1);
        setInputVal('');
      } else {
        setHistoryIndex(nextIdx);
        setInputVal(commandHistory[nextIdx]);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-5 backdrop-blur-md shadow-elevated motion-modal-in">
      <div className="relative flex h-[80vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-[#60a7bf]/40 bg-[#07090e] shadow-elevated">
        {/* Title Bar */}
        <div className="flex items-center justify-between border-b border-[#1b1f29] bg-[#10141c] px-4 py-2.5">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
            </div>
            <div className="flex items-center gap-2 font-mono text-xs text-[#879299]">
              <TerminalIcon className="h-3.5 w-3.5 text-[#60a7bf]" />
              <span className="text-white font-semibold">stark@deep-sea:~ (interactive pty/0)</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setHistory([])}
              className="text-[10px] font-mono text-[#5a6673] hover:text-[#bdc8cf] px-1.5 py-0.5 rounded border border-[#1b1f29] transition-all duration-350 ease-elegant active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd]"
            >
              CLEAR
            </button>
            <button
              onClick={onClose}
              className="rounded p-1 text-[#879299] hover:bg-[#1b1f29] hover:text-white transition-all duration-350 ease-elegant active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Matrix Canvas Overlay if active */}
        {isMatrixActive && (
          <div className="pointer-events-none absolute inset-0 z-10 opacity-20 overflow-hidden font-mono text-[10px] text-[#91c48b] leading-none select-none">
            {Array.from({ length: 30 }).map((_, i) => (
              <div
                key={i}
                className="absolute top-0 animate-pulse"
                style={{
                  left: `${i * 3.3}%`,
                  animationDuration: `${1.5 + (i % 5) * 0.5}s`,
                }}
              >
                010101010010101010111010010101010101010101011101010101
              </div>
            ))}
          </div>
        )}

        {/* Console Body */}
        <div
          onClick={() => inputRef.current?.focus()}
          className="flex-1 overflow-y-auto p-4 sm:p-6 font-mono text-xs space-y-4"
        >
          {history.map((item, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center gap-2 text-[#879299]">
                <span className="text-[#60a7bf]">stark@deep-sea:~$</span>
                <span className="text-white font-semibold">{item.command}</span>
              </div>
              <div className="pl-4">{item.output}</div>
            </div>
          ))}

          {/* Active Input Line */}
          <form onSubmit={handleCommand} className="flex items-center gap-2 pt-1">
            <span className="text-[#60a7bf] shrink-0">stark@deep-sea:~$</span>
            <input
              ref={inputRef}
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 bg-transparent font-mono text-xs text-white outline-none caret-[#60a7bf] focus-visible:ring-1 focus-visible:ring-[#8cc6dd]"
              autoFocus
            />
          </form>

          <div ref={terminalEndRef} />
        </div>

        {/* Quick Suggestion Strip at bottom */}
        <div className="border-t border-[#1b1f29] bg-[#0d1017] px-4 py-2 font-mono text-[10px] text-[#5a6673] flex flex-wrap items-center gap-2">
          <span>SUGERENCIAS:</span>
          {['help', 'whoami', 'writeups', 'projects', 'recon 10.10.11.234', 'cat flag.txt', 'matrix'].map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => {
                setInputVal(suggestion);
                inputRef.current?.focus();
              }}
              className="rounded bg-[#10141c] border border-[#1b1f29] px-2 py-0.5 text-[#879299] hover:border-[#60a7bf] hover:text-[#8cc6dd] transition-all duration-350 ease-elegant active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd]"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
