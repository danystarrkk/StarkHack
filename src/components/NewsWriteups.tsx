import React from 'react';
import { Writeup } from '../types';
import { Terminal } from 'lucide-react';

interface NewsWriteupsProps {
  writeups: Writeup[];
  onSelectWriteup: (writeup: Writeup) => void;
  onExploreAll: () => void;
}

export const NewsWriteups: React.FC<NewsWriteupsProps> = ({
  writeups,
  onSelectWriteup,
  onExploreAll,
}) => {
  const renderIcon = (type: Writeup['iconType']) => {
    switch (type) {
      case 'wave':
        return (
          <div className="flex h-12 w-12 items-center justify-center rounded border border-[#60a7bf]/30 bg-[#0d1017] text-[#60a7bf]">
            <svg
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 12c1.5-3 3-4.5 4.5-4.5 3 0 3 9 6 9s3-9 6-9 3 4.5 4.5 4.5" />
              <path d="M2 17c1.5-3 3-4.5 4.5-4.5 3 0 3 9 6 9s3-9 6-9 3 4.5 4.5 4.5" opacity="0.4" />
            </svg>
          </div>
        );
      case 'bug':
        return (
          <div className="flex h-12 w-12 items-center justify-center rounded border border-[#d6a543]/30 bg-[#0d1017] text-[#c4a972]">
            <svg
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect width="8" height="12" x="8" y="8" rx="4" />
              <path d="m19 7-3 2" />
              <path d="m5 7 3 2" />
              <path d="m19 19-3-2" />
              <path d="m5 19 3-2" />
              <path d="M20 13h-4" />
              <path d="M4 13h4" />
              <path d="M10 4 8 2" />
              <path d="m14 4 2-2" />
            </svg>
          </div>
        );
      case 'network':
      default:
        return (
          <div className="flex h-12 w-12 items-center justify-center rounded border border-[#bdc8cf]/30 bg-[#0d1017] text-[#bdc8cf]">
            <svg
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="18" cy="5" r="2.5" />
              <circle cx="6" cy="12" r="2.5" />
              <circle cx="18" cy="19" r="2.5" />
              <line x1="8.5" y1="13.5" x2="15.5" y2="17.5" />
              <line x1="15.5" y1="6.5" x2="8.5" y2="10.5" />
            </svg>
          </div>
        );
    }
  };

  const getDifficultyColor = (diff: NonNullable<Writeup['difficulty']>) => {
    switch (diff) {
      case 'FÁCIL':
        return {
          text: 'text-[#91c48b]',
          dot: 'bg-[#91c48b]',
          border: 'border-[#91c48b]/30',
          bg: 'bg-[#91c48b]/10',
        };
      case 'MEDIO':
        return {
          text: 'text-[#c4a972]',
          dot: 'bg-[#c4a972]',
          border: 'border-[#c4a972]/30',
          bg: 'bg-[#c4a972]/10',
        };
      case 'DIFÍCIL':
      case 'INSANE':
        return {
          text: 'text-[#d38e91]',
          dot: 'bg-[#d38e91]',
          border: 'border-[#d38e91]/30',
          bg: 'bg-[#d38e91]/10',
        };
      default:
        return null;
    }
  };

  return (
    <section id="writeups" className="w-full space-y-6 pt-4">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1b1f29] pb-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-base font-bold text-[#60a7bf]">//</span>
          <h2 className="font-mono text-base font-bold uppercase tracking-wider text-[#e1e1e1]">
            NEWS WRITEUPS
          </h2>
        </div>

        <div className="flex items-center gap-2 rounded border border-[#1b1f29] bg-[#10141c] px-2.5 py-1 text-[11px] font-mono text-[#879299]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#60a7bf]" />
          <span>FEED: {String(writeups.length).padStart(2, '0')} ENTRIES</span>
        </div>
      </div>

      {/* Cards Grid (honest empty state when the pipeline has no writeups) */}
      {writeups.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#1b1f29] bg-[#10141c]/60 px-6 py-10 text-center shadow-card">
          <p className="font-mono text-xs text-[#879299]">
            <span className="text-[#60a7bf]">&gt;</span> getRecentWriteups() → 0 entradas
          </p>
          <p className="mt-2 text-[11px] font-mono text-[#5a6673]">
            SIN WRITEUPS PUBLICADOS // EL ÍNDICE DE CONTENIDO AÚN NO TIENE ENTRADAS
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {writeups.map((w) => {
          const diffStyle = w.difficulty ? getDifficultyColor(w.difficulty) : null;
          // Real pipeline writeups carry tags, not template-only vulnerability
          // lists: show vulnerabilities when they exist, else the real tags.
          const chips = w.vulnerabilities?.length ? w.vulnerabilities : w.tags ?? [];
          return (
            <div
              key={w.id}
              data-reveal
              className="group relative flex flex-col justify-between overflow-hidden rounded-lg border border-[#1b1f29] bg-[#10141c] p-4 shadow-card transition-all duration-450 ease-elegant hover:-translate-y-1 hover:border-[#242936] hover:bg-[#141821] hover:shadow-card-hover"
            >
              {/* Graphic Banner Top Box */}
              <div className="relative mb-4 flex h-32 w-full flex-col items-center justify-center overflow-hidden rounded border border-[#1b1f29] bg-[#0d1017] bg-blueprint-grid">
                {/* Readability scrim over the cover */}
                {w.image && <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e15]/70 via-transparent to-transparent" />}
                {/* Top Right OS Tag (only when the data exists) */}
                {w.os && (
                  <div className="absolute top-2 right-2 flex items-center gap-1.5 rounded border border-[#1b1f29] bg-[#10141c]/90 px-2 py-0.5 text-[10px] font-mono text-[#879299]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#60a7bf]" />
                    <span>{w.os}</span>
                  </div>
                )}

                {/* Cover image (level-derived generic cover) — icon fallback
                    for entries that carry neither level nor pipeline cover */}
                {w.image ? (
                  <img
                    src={w.image}
                    alt={w.title}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="transition-transform duration-300 group-hover:scale-105">
                    {renderIcon(w.iconType)}
                  </div>
                )}

                {/* Bottom Center Port Badge (only when the data exists) */}
                {w.ports && (
                  <div className="absolute bottom-2 flex items-center justify-center rounded border border-[#1b1f29] bg-[#0b0e15]/90 px-2.5 py-0.5 text-[10px] font-mono text-[#60a7bf]">
                    <span>{w.ports}</span>
                  </div>
                )}
              </div>

              {/* Title & Difficulty Row */}
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-sans text-lg font-semibold tracking-tight text-[#e1e1e1] group-hover:text-white transition-colors">
                  {w.title}
                </h3>
                {/* Difficulty chip (only when the data exists) */}
                {w.difficulty && diffStyle && (
                  <div
                    className={`flex items-center gap-1.5 rounded border ${diffStyle.border} ${diffStyle.bg} px-2 py-0.5 text-[10px] font-mono font-medium ${diffStyle.text}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${diffStyle.dot}`} />
                    <span>{w.difficulty}</span>
                  </div>
                )}
              </div>

              {/* Content chips (vulnerabilities when present, else real tags) */}
              {chips.length > 0 && (
                <div className="mb-5 flex flex-1 flex-col gap-1.5">
                  {chips.map((chip, idx) => (
                    <div
                      key={idx}
                      className="truncate rounded border border-[#1b1f29] bg-[#0d1017]/70 px-2.5 py-1 text-[11px] font-mono text-[#bdc8cf] transition-colors hover:border-[#242936]"
                      title={chip}
                    >
                      {chip}
                    </div>
                  ))}
                </div>
              )}

              {/* Action Button: LEER WRITEUP */}
              <button
                onClick={() => onSelectWriteup(w)}
                className="group/btn mt-auto flex w-full items-center justify-center gap-2 rounded border border-[#242936] bg-[#0d1017] py-2 text-xs font-mono font-semibold text-[#bdc8cf] transition-all duration-350 ease-elegant hover:border-[#60a7bf] hover:bg-[#10141c] hover:text-[#8cc6dd] hover:shadow-card-hover active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd]"
              >
                <Terminal className="h-3.5 w-3.5 text-[#60a7bf] transition-transform group-hover/btn:translate-x-0.5" />
                <span>LEER WRITEUP</span>
              </button>
            </div>
          );
        })}
      </div>
      )}

      {/* Bottom Exploration CTA */}
      <div className="flex flex-col items-center justify-center pt-3 pb-2 text-center">
        <button
          onClick={onExploreAll}
          className="group inline-flex items-center gap-2 rounded border border-[#1b1f29] bg-[#10141c] px-6 py-2.5 font-mono text-xs font-semibold tracking-wider text-[#bdc8cf] transition-all duration-350 ease-elegant hover:border-[#60a7bf] hover:bg-[#141821] hover:text-[#60a7bf] hover:shadow-card-hover active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#60a7bf]" />
          <span>EXPLORAR TODOS LOS WRITEUPS [ -&gt; ]</span>
        </button>

        <p className="mt-2 text-[11px] font-mono text-[#5a6673]">
          • {writeups.length} WRITEUPS RECIENTES // ARCHIVO DE AUDITORÍAS CTF •
        </p>
      </div>
    </section>
  );
};
