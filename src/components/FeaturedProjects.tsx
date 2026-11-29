import React from 'react';
import { Project } from '../types';
import { Search, Terminal, Settings, ArrowRight } from 'lucide-react';

interface FeaturedProjectsProps {
  projects: Project[];
  // Real total of project entries in the index: the grid shows only the
  // featured slice, so both counters report this total (honesty rule). Falls
  // back to the grid length when a caller has no total to report.
  totalCount?: number;
  onSelectProject: (project: Project) => void;
  onExploreAll: () => void;
}

export const FeaturedProjects: React.FC<FeaturedProjectsProps> = ({
  projects,
  totalCount,
  onSelectProject,
  onExploreAll,
}) => {
  const total = totalCount ?? projects.length;
  const renderBannerIcon = (type: Project['iconType']) => {
    switch (type) {
      case 'scan':
        return (
          <div className="flex h-10 w-10 items-center justify-center rounded border border-[#60a7bf]/30 bg-[#0d1017] text-[#60a7bf]">
            <Search className="h-5 w-5" />
          </div>
        );
      case 'kernel':
        return (
          <div className="flex h-10 w-10 items-center justify-center rounded border border-[#c4a972]/30 bg-[#0d1017] text-[#c4a972]">
            <Terminal className="h-5 w-5" />
          </div>
        );
      case 'gear':
      default:
        return (
          <div className="flex h-10 w-10 items-center justify-center rounded border border-[#60a7bf]/30 bg-[#0d1017] text-[#60a7bf]">
            <Settings className="h-5 w-5" />
          </div>
        );
    }
  };

  return (
    <section id="projects" className="w-full space-y-6 pt-4">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1b1f29] pb-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-base font-bold text-[#60a7bf]">//</span>
          <h2 className="font-mono text-base font-bold uppercase tracking-wider text-[#e1e1e1]">
            FEATURED PROJECTS
          </h2>
        </div>

        <div className="flex items-center gap-2 rounded border border-[#1b1f29] bg-[#10141c] px-2.5 py-1 text-[11px] font-mono text-[#879299]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#60a7bf]" />
          <span>INDEX: {String(total).padStart(2, '0')} REPOSITORIOS</span>
        </div>
      </div>

      {/* Cards Grid (honest empty state: getProjects() returns [] today) */}
      {projects.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#1b1f29] bg-[#10141c]/60 px-6 py-10 text-center shadow-card">
          <p className="font-mono text-xs text-[#879299]">
            <span className="text-[#60a7bf]">&gt;</span> getProjects() → 0 entradas
          </p>
          <p className="mt-2 text-[11px] font-mono text-[#5a6673]">
            SIN PROYECTOS PUBLICADOS // EL PIPELINE DE CONTENIDO AÚN NO TIENE FICHEROS DE PROYECTO
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <div
            key={p.id}
            data-reveal
            className="group relative flex flex-col justify-between overflow-hidden rounded-lg border border-[#1b1f29] bg-[#10141c] p-4 shadow-card transition-all duration-450 ease-elegant hover:-translate-y-1 hover:border-[#242936] hover:bg-[#141821] hover:shadow-card-hover"
          >
            {/* Top metadata strip (only when the data exists) */}
            {(p.tagCategory || p.isNew) && (
              <div className="mb-2 flex items-center justify-between font-mono text-[11px]">
                <div className="flex items-center gap-2">
                  {p.tagCategory && (
                    <span className="rounded border border-[#c4a972]/30 bg-[#c4a972]/10 px-2 py-0.5 text-[10px] font-medium text-[#c4a972]">
                      {p.tagCategory}
                    </span>
                  )}
                </div>

                {p.isNew && (
                  <div className="flex items-center gap-1.5 rounded border border-[#60a7bf]/30 bg-[#60a7bf]/10 px-2 py-0.5 text-[10px] text-[#60a7bf]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#60a7bf]" />
                    <span>NEW</span>
                  </div>
                )}
              </div>
            )}

            {/* Dotted Blueprint Grid Banner (real cover when the entry
                carries one; dotted grid + icon is the fallback) */}
            <div className="relative mb-4 flex h-28 w-full flex-col items-center justify-center overflow-hidden rounded border border-[#1b1f29] bg-[#0d1017] bg-grid-dots">
              {/* Readability scrim over the cover */}
              {p.image && <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e15]/70 via-transparent to-transparent" />}
              {/* Cover image (real pipeline cover, only when the entry
                  really carries one) — icon fallback for entries that carry
                  no cover */}
              {p.image ? (
                <img
                  src={p.image}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="transition-transform duration-300 group-hover:scale-105">
                  {renderBannerIcon(p.iconType)}
                </div>
              )}
              {/* Sub badge label (only when the data exists) */}
              {p.subBadge && (
                <span className="mt-2 text-[10px] font-mono tracking-wider text-[#5a6673] group-hover:text-[#879299] transition-colors">
                  {p.subBadge}
                </span>
              )}
            </div>

            {/* Title & Index */}
            <div className="mb-2 flex items-baseline justify-between">
              <h3 className="font-sans text-lg font-semibold tracking-tight text-[#e1e1e1] group-hover:text-white transition-colors">
                {p.title}
              </h3>
              {p.number && <span className="font-mono text-xs text-[#5a6673]">{p.number}</span>}
            </div>

            {/* Description (only when the data exists) */}
            {p.description && (
              <p className="mb-4 text-xs font-mono leading-relaxed text-[#879299] line-clamp-3">
                {p.description}
              </p>
            )}

            {/* Language / Tech Tags (only when the data exists) */}
            {p.tags && p.tags.length > 0 && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                {p.tags.map((tag, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1 rounded border border-[#1b1f29] bg-[#0d1017]/80 px-2 py-0.5 text-[10px] font-mono text-[#bdc8cf]"
                  >
                    <span className="text-[#60a7bf]">•</span>
                    <span>{tag}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Action Button: LEER REPO */}
            <button
              onClick={() => onSelectProject(p)}
              className="group/btn mt-auto flex w-full items-center justify-center gap-2 rounded border border-[#242936] bg-[#0d1017] py-2 text-xs font-mono font-semibold text-[#bdc8cf] transition-all duration-350 ease-elegant hover:border-[#60a7bf] hover:bg-[#10141c] hover:text-[#8cc6dd] hover:shadow-card-hover active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd]"
            >
              <span>LEER REPO</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#60a7bf] transition-transform group-hover/btn:translate-x-0.5" />
            </button>
          </div>
        ))}
      </div>
      )}

      {/* Bottom Exploration CTA */}
      <div className="flex flex-col items-center justify-center pt-3 pb-2 text-center">
        <button
          onClick={onExploreAll}
          className="group inline-flex items-center gap-2 rounded border border-[#1b1f29] bg-[#10141c] px-6 py-2.5 font-mono text-xs font-semibold tracking-wider text-[#bdc8cf] transition-all duration-350 ease-elegant hover:border-[#60a7bf] hover:bg-[#141821] hover:text-[#60a7bf] hover:shadow-card-hover active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#60a7bf]" />
          <span>EXPLORAR TODOS LOS PROYECTOS [ -&gt; ]</span>
        </button>

        <p className="mt-2 text-[11px] font-mono text-[#5a6673]">
          • {total} REPOSITORIOS INDEXADOS // ARCHIVO PÚBLICO •
        </p>
      </div>
    </section>
  );
};
