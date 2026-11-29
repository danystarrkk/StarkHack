// /projects screen — real content pipeline, no mock data.
//
// Data flow: getProjects() (public/index.json project entries via
// lib/content.ts) in a useState/useEffect load with honest loading/error/
// empty states, then the PURE model builder (src/lib/projectsModel.ts)
// derives everything the screen renders: the featured/recientes slice, the
// full archive list, the filter categories and the "MOSTRANDO X DE Y"
// counts.
//
// Filters back REAL pipeline fields only: the category filter is driven by
// the real `group` (herramientas | scripts | automatizaciones) keeping the
// screen's uppercase Spanish labels; search matches real title/description/
// tags. Template-only fields (stars, versions, badges, ...) have no source
// in the pipeline, so their chips/labels are hidden — never placeholders.
import React, { useState, useMemo } from 'react';
import { Project } from '../types';
import { getProjects } from '../../lib/content';
import { useContentQuery } from '../lib/useContentQuery';
import {
  buildProjectsModel,
  type ProjectFilterId,
  type ProjectGroupLabel,
} from '../lib/projectsModel';
import {
  Search,
  Settings,
  ArrowRight,
  ArrowLeft,
  Shield,
  Terminal,
} from 'lucide-react';

interface ProjectsScreenProps {
  onSelectProject: (project: Project) => void;
  onExploreAll?: () => void;
  initialExploreAll?: boolean;
}

export const ProjectsScreen: React.FC<ProjectsScreenProps> = ({
  onSelectProject,
  onExploreAll,
  initialExploreAll = false,
}) => {
  const [isExploringAll, setIsExploringAll] = useState(initialExploreAll);
  const [activeFilter, setActiveFilter] = useState<ProjectFilterId>('TODOS');
  const [searchQuery, setSearchQuery] = useState('');

  // Honest loading/ready/error through the shared state machine (p2 U1).
  const { data: loadedProjects, status, error: loadError } = useContentQuery(getProjects);
  const entries = loadedProjects ?? [];

  // Everything the screen renders comes from the pure model builder.
  const model = useMemo(
    () => buildProjectsModel(entries, { category: activeFilter, search: searchQuery }),
    [entries, activeFilter, searchQuery]
  );

  const displayedFeaturedProjects = model.featured;
  const allFilteredProjects = model.archive;

  const renderBannerCenterIcon = (type: Project['iconType']) => {
    switch (type) {
      case 'scan':
        return (
          <div className="flex h-11 w-11 items-center justify-center rounded border border-[#60a7bf]/35 bg-[#0d1017] text-[#60a7bf]">
            <Search className="h-5 w-5" />
          </div>
        );
      case 'code':
        return (
          <div className="flex h-11 w-11 items-center justify-center rounded border border-[#91c48b]/35 bg-[#0d1017] text-[#91c48b]">
            <span className="font-mono text-sm font-bold tracking-tight">&lt;/&gt;</span>
          </div>
        );
      case 'shield':
        return (
          <div className="flex h-11 w-11 items-center justify-center rounded border border-[#60a7bf]/35 bg-[#0d1017] text-[#60a7bf]">
            <Shield className="h-5 w-5" />
          </div>
        );
      case 'kernel':
        return (
          <div className="flex h-11 w-11 items-center justify-center rounded border border-[#c4a972]/35 bg-[#0d1017] text-[#c4a972]">
            <Terminal className="h-5 w-5" />
          </div>
        );
      case 'gear':
      default:
        return (
          <div className="flex h-11 w-11 items-center justify-center rounded border border-[#c4a972]/35 bg-[#0d1017] text-[#c4a972]">
            <Settings className="h-5 w-5" />
          </div>
        );
    }
  };

  // A missing group falls through to the documented default style (honest:
  // projects without a group render the neutral chip).
  // Filter accents per group filter id (p2 U6b): ONE frozen map instead of a
  // hand-cloned button per group — the buttons below render from
  // model.filterCategories, so a new group only needs its label (models) and
  // this accent entry; missing accent falls back to the neutral chip.
  // Elegance pass (S4): the accent glow halos on the dots and the active
  // pills are gone — group state is encoded by bg/text/border alone. The
  // group COLORS stay: they identify the group (semantic coding, not neon
  // decoration).
  const PROJECT_FILTER_ACCENT: Readonly<
    Record<string, { dot: string; active: string }>
  > = Object.freeze({
    HERRAMIENTAS: {
      dot: 'bg-[#ecc3be]',
      active: 'bg-[#ecc3be]/20 text-[#ecc3be] border border-[#ecc3be]/40',
    },
    SCRIPTS: {
      dot: 'bg-[#91c48b]',
      active: 'bg-[#91c48b]/20 text-[#91c48b] border border-[#91c48b]/40',
    },
    'AUTOMATIZACIÓN': {
      dot: 'bg-[#c4a972]',
      active: 'bg-[#c4a972]/20 text-[#c4a972] border border-[#c4a972]/40',
    },
  });
  const FALLBACK_FILTER_ACCENT = {
    dot: 'bg-[#879299]',
    active: 'bg-[#879299]/20 text-[#879299] border border-[#879299]/40',
  };

  const getCategoryBadgeStyle = (category: ProjectGroupLabel | undefined) => {
    switch (category) {
      case 'HERRAMIENTA':
        return {
          bg: 'bg-[#93000a]/20',
          border: 'border-[#ecc3be]/30',
          text: 'text-[#ecc3be]',
        };
      case 'SCRIPT':
        return {
          bg: 'bg-[#91c48b]/15',
          border: 'border-[#91c48b]/30',
          text: 'text-[#91c48b]',
        };
      case 'AUTOMATIZACIÓN':
      default:
        return {
          bg: 'bg-[#c4a972]/15',
          border: 'border-[#c4a972]/30',
          text: 'text-[#c4a972]',
        };
    }
  };

  return (
    <div className="w-full space-y-7">
      {/* Top Telemetry Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs font-mono">
        <div className="flex items-center gap-2 text-[#879299]">
          <span className="h-2 w-2 rounded-full bg-[#60a7bf]" />
          <span className="tracking-wider">
            // CODE VAULT &amp; OPEN SOURCE // TOOLS &amp; REPOSITORIES
          </span>
        </div>

        <div className="flex flex-col sm:items-end gap-1">
          <div className="flex items-center gap-2 rounded border border-[#1b1f29] bg-[#10141c] px-3 py-1 text-[11px] w-fit">
            <span className="h-1.5 w-1.5 rounded-full bg-[#91c48b]" />
            <span className="text-[#60a7bf] font-semibold">[SYSTEM: SECURE]</span>
            <span className="text-[#5a6673]">&gt; REPO // DB.12</span>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-[#91c48b] px-1">
            <span className="h-1.5 w-1.5 rounded-full bg-[#91c48b]" />
            <span className="text-[#5a6673]">•</span>
            <span className="tracking-wider">PIPELINE: CI/CD PASSED</span>
          </div>
        </div>
      </div>

      {/* Title & Badges Row */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#e1e1e1]">
            PROJECTS
          </h1>

          <div className="flex items-center gap-2 flex-wrap font-mono">
            <div className="rounded border border-[#1b1f29] bg-[#10141c] px-2.5 py-1 text-xs text-[#60a7bf] font-medium">
              {isExploringAll ? 'ARCHIVOS COMPLETOS' : 'LATEST RELEASES'}
            </div>

            <div className="flex items-center gap-1.5 rounded border border-[#1b1f29] bg-[#10141c] px-2.5 py-1 text-xs text-[#60a7bf]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#60a7bf]" />
              <span>[ STATUS: ACTIVE_DEVELOPMENT ]</span>
            </div>
          </div>
        </div>

      </div>

      {/* Honest loading / error states (same pattern as Home / WriteupsScreen) */}
      {status === 'loading' && (
        <div className="rounded-lg border border-[#1b1f29] bg-[#10141c] px-6 py-10 text-center shadow-card">
          <p className="text-xs text-[#879299]">
            <span className="text-[#60a7bf]">&gt;</span> CARGANDO CONTENIDO DESDE /index.json ...
          </p>
        </div>
      )}

      {status === 'error' && (
        <div className="rounded-lg border border-[#d38e91]/30 bg-[#d38e91]/5 px-6 py-10 text-center shadow-card">
          <p className="text-xs text-[#d38e91]">
            <span className="text-[#60a7bf]">&gt;</span> ERROR: NO SE PUDO CARGAR EL ÍNDICE DE CONTENIDO
          </p>
          <p className="mt-2 break-words text-[11px] text-[#879299]">{loadError}</p>
        </div>
      )}

      {/* Honest empty state: the real index has no project entries yet. */}
      {status === 'ready' && model.totalCount === 0 && (
        <div className="rounded-xl border border-dashed border-[#242936] bg-[#10141c]/50 p-12 text-center shadow-card">
          <Terminal className="mx-auto h-8 w-8 text-[#5a6673] mb-3" />
          <h3 className="font-sans text-base font-semibold text-white mb-1">
            Aún no hay proyectos publicados
          </h3>
          <p className="text-xs text-[#879299] max-w-md mx-auto">
            El índice de contenido real todavía no contiene proyectos. Cuando se publiquen aparecerán aquí, sin datos simulados.
          </p>
        </div>
      )}

      {/* DYNAMIC VIEW: Featured 3 Projects OR All Projects Explorer */}
      {status === 'ready' && model.totalCount > 0 && (!isExploringAll ? (
        /* 1. VISTA DESTACADOS (3 Proyectos iniciales) */
        <div className="space-y-7">
          {/* Filter Row matching screenshot */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-y border-[#1b1f29]/80 py-3 text-xs font-mono">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[#5a6673] font-mono text-[11px] mr-1">• FILTRO:</span>

              {/* Filter buttons rendered from the model (p2 U6b): one button
                  per real category — no hand-cloned button blocks anymore. */}
              {model.filterCategories.map((category) => {
                const isActive = activeFilter === category.id;
                const inactive =
                  'border border-[#1b1f29] bg-[#10141c] text-[#879299] hover:text-white';
                if (category.group === null) {
                  return (
                    <button
                      key={category.id}
                      onClick={() => setActiveFilter(category.id)}
                      className={`flex items-center gap-2 rounded px-3 py-1 text-xs font-semibold transition-all duration-350 ease-elegant active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd] ${
                        isActive
                          ? 'bg-[#60a7bf] text-[#0b0e15]'
                          : inactive
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isActive ? 'bg-[#0b0e15]' : 'bg-[#60a7bf]'
                        }`}
                      />
                      <span>{category.id}</span>
                    </button>
                  );
                }
                const accent = PROJECT_FILTER_ACCENT[category.id] ?? FALLBACK_FILTER_ACCENT;
                return (
                  <button
                    key={category.id}
                    onClick={() => setActiveFilter(category.id)}
                    className={`flex items-center gap-2 rounded px-3 py-1 text-xs transition-all duration-350 ease-elegant active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd] ${
                      isActive ? accent.active : inactive
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${accent.dot}`} />
                    <span>{category.id}</span>
                  </button>
                );
              })}
            </div>

            {/* Right count: MOSTRANDO: X RECIENTES // Y TOTALES */}
            <div className="text-[11px] text-[#5a6673] font-mono tracking-wider">
              MOSTRANDO: <span className="text-[#bdc8cf] font-semibold">{model.featuredCount} RECIENTES</span> // {model.totalCount} TOTALES
            </div>
          </div>

          {/* Grid of Featured Project Cards */}
          {displayedFeaturedProjects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#242936] bg-[#10141c]/50 p-12 text-center shadow-card">
              <Terminal className="mx-auto h-8 w-8 text-[#5a6673] mb-3" />
              <h3 className="font-sans text-base font-semibold text-white mb-1">
                No hay repositorios en esta categoría
              </h3>
              <p className="text-xs text-[#879299] max-w-md mx-auto">
                Ningún proyecto real del índice de contenido pertenece a esta categoría todavía.
              </p>
            </div>
          ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {displayedFeaturedProjects.map((project) => {
              const catStyle = getCategoryBadgeStyle(project.groupLabel);
              return (
                <div
                  key={project.id}
                  data-reveal
                  className="group relative flex flex-col justify-between overflow-hidden rounded-lg border border-[#1b1f29] bg-[#10141c] p-4 sm:p-5 shadow-card transition-all duration-450 ease-elegant hover:-translate-y-1 hover:border-[#242936] hover:bg-[#141821] hover:shadow-card-hover"
                >
                  {/* Header inside card: Category pill group + status */}
                  <div className="mb-3 flex items-center justify-between font-mono text-[11px]">
                    {project.groupLabel && (
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded border ${catStyle.border} ${catStyle.bg} px-2 py-0.5 text-[10px] font-medium ${catStyle.text}`}
                        >
                          {project.groupLabel}
                        </span>
                      </div>
                    )}

                    {project.statusBadge && (
                      <div className="flex items-center gap-1.5 text-[10px] text-[#91c48b] font-semibold">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#91c48b]" />
                        <span>• {project.statusBadge.replace('• • ', '')}</span>
                      </div>
                    )}
                  </div>

                  {/* Dotted Blueprint Grid Banner (real cover when the entry
                      carries one; dotted grid + icon is the fallback) */}
                  <div className="relative mb-4 flex h-32 w-full flex-col items-center justify-center overflow-hidden rounded border border-[#1b1f29] bg-[#0d1017] bg-grid-dots">
                    {project.image ? (
                      /* Cover image (real pipeline cover, only when the entry
                         really carries one) — writeup-card cover pattern */
                      <img
                        src={project.image}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ease-elegant"
                      />
                    ) : (
                      <div className="transition-transform duration-300 ease-elegant group-hover:scale-105">
                        {renderBannerCenterIcon(project.iconType)}
                      </div>
                    )}

                    {project.subBadge && (
                      <span className="mt-2.5 text-[10px] font-mono tracking-wider text-[#5a6673] group-hover:text-[#879299] transition-colors">
                        {project.subBadge}
                      </span>
                    )}
                  </div>

                  {/* Title & Index #01 */}
                  <div className="mb-2 flex items-baseline justify-between">
                    <h3 className="font-sans text-xl font-semibold tracking-tight text-white group-hover:text-[#8cc6dd] transition-colors">
                      {project.title}
                    </h3>
                    <span className="font-mono text-xs text-[#5a6673]">{project.number}</span>
                  </div>

                  {/* Description */}
                  {project.description && (
                    <p className="mb-4 text-xs leading-relaxed text-[#879299] line-clamp-3">
                      {project.description}
                    </p>
                  )}

                  {/* Tags with one dot matching screenshot: • Tag */}
                  {project.tags && (
                    <div className="mb-5 flex flex-wrap gap-2">
                      {project.tags.map((tag, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-1 rounded border border-[#1b1f29] bg-[#0d1017] px-2 py-0.5 text-[10px] font-mono text-[#bdc8cf]"
                        >
                          <span className="text-[#60a7bf]">•</span>
                          <span>{tag}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Action Button: LEER REPO full width */}
                  <button
                    onClick={() => onSelectProject(project)}
                    className="group/btn mt-auto flex w-full items-center justify-center gap-2 rounded border border-[#242936] bg-[#0d1017] py-2 text-xs font-mono font-semibold text-[#bdc8cf] transition-all duration-350 ease-elegant hover:border-[#60a7bf] hover:bg-[#10141c] hover:text-[#8cc6dd] hover:shadow-card-hover active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd]"
                  >
                    <span>LEER REPO</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#60a7bf] transition-transform group-hover/btn:translate-x-1" />
                  </button>
                </div>
              );
            })}
          </div>
          )}

          {/* Bottom CTA Button: Triggers All Projects in-page deployment */}
          <div className="flex flex-col items-center justify-center pt-5 pb-2 text-center">
            <button
              onClick={() => {
                setIsExploringAll(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
                if (onExploreAll) onExploreAll();
              }}
              className="group inline-flex items-center gap-2 rounded border border-[#1b1f29] bg-[#10141c] px-6 py-2.5 font-mono text-xs font-semibold tracking-wider text-[#60a7bf] transition-all duration-350 ease-elegant hover:border-[#60a7bf] hover:bg-[#141821] hover:text-[#8cc6dd] active:translate-y-[1px] active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#60a7bf]" />
              <span className="text-[#60a7bf]">•</span>
              <span>EXPLORAR TODOS LOS REPOSITORIOS [ -&gt; ]</span>
            </button>

            <p className="mt-2.5 text-[11px] font-mono text-[#5a6673]">
              • MOSTRANDO {model.featuredCount} DE {model.totalCount} REPOSITORIOS // ARCHIVO PÚBLICO •
            </p>
          </div>
        </div>
      ) : (
        /* 2. VISTA EXPLORAR TODOS LOS REPOSITORIOS (Desplegado idéntico a entrar a una plataforma en writeups) */
        <div className="space-y-6 pt-2">
          {/* Breadcrumb & Return Action - Exact pattern from WriteupsScreen */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1b1f29] pb-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setIsExploringAll(false);
                  setSearchQuery('');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="group flex items-center gap-1.5 rounded border border-[#1b1f29] bg-[#10141c] px-3 py-1.5 text-xs font-mono text-[#60a7bf] underline decoration-[#60a7bf]/40 underline-offset-4 hover:border-[#60a7bf] hover:decoration-[#60a7bf] transition-all duration-350 ease-elegant active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd]"
              >
                <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
                <span>VOLVER A DESTACADOS</span>
              </button>

              <div className="flex items-center gap-2 text-xs font-mono text-[#5a6673]">
                <span>/</span>
                <span className="text-[#60a7bf] font-semibold">TODOS LOS REPOSITORIOS</span>
                <span>//</span>
                <span className="text-[#bdc8cf]">{model.archiveCount} DE {model.totalCount} PROYECTOS</span>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 text-xs flex-wrap font-mono">
              <span className="text-[#5a6673] mr-1">• CATEGORÍA:</span>
              {model.filterCategories.map(({ id: cat }) => (
                <button
                  key={cat}
                  onClick={() => setActiveFilter(cat)}
                  className={`rounded px-2.5 py-1 text-[11px] font-semibold transition-all duration-350 ease-elegant active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd] ${
                    activeFilter === cat
                      ? 'bg-[#60a7bf] text-[#0b0e15]'
                      : 'border border-[#1b1f29] bg-[#10141c] text-[#879299] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Search Bar inside All Projects View */}
          <div className="relative">
            <div className="group relative flex items-center overflow-hidden rounded-lg border border-[#1b1f29] bg-[#10141c] shadow-card transition-all duration-350 ease-elegant focus-within:border-[#60a7bf]">
              <div className="flex items-center pl-4 pr-2 text-[#5a6673]">
                <Search className="h-4 w-4 text-[#5a6673] group-focus-within:text-[#60a7bf]" />
              </div>

              <input
                type="text"
                placeholder="Buscar repositorios por nombre, etiquetas, lenguaje, categoría..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent py-3 pr-20 text-xs sm:text-sm font-mono text-[#e1e1e1] placeholder-[#5a6673] focus:outline-none"
              />

              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="mr-4 text-xs font-semibold font-mono text-[#5a6673] hover:text-[#ecc3be] transition-all duration-350 ease-elegant active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd]"
                >
                  LIMPIAR
                </button>
              )}
            </div>
          </div>

          {/* All Projects Grid - every matching project rendered with cards */}
          {allFilteredProjects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#242936] bg-[#10141c]/50 p-12 text-center shadow-card">
              <Terminal className="mx-auto h-8 w-8 text-[#5a6673] mb-3" />
              <h3 className="font-sans text-base font-semibold text-white mb-1">
                No se encontraron repositorios
              </h3>
              <p className="text-xs text-[#879299] max-w-md mx-auto mb-4">
                No hay coincidencias para el filtro o término de búsqueda especificado.
              </p>
              <button
                onClick={() => {
                  setActiveFilter('TODOS');
                  setSearchQuery('');
                }}
                className="rounded border border-[#60a7bf]/40 bg-[#60a7bf]/10 px-4 py-2 text-xs text-[#60a7bf] hover:bg-[#60a7bf]/20 transition-all duration-350 ease-elegant active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd]"
              >
                Restablecer Filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {allFilteredProjects.map((project) => {
                const catStyle = getCategoryBadgeStyle(project.groupLabel);
                return (
                  <div
                    key={project.id}
                    data-reveal
                    className="group relative flex flex-col justify-between overflow-hidden rounded-lg border border-[#1b1f29] bg-[#10141c] p-4 sm:p-5 shadow-card transition-all duration-450 ease-elegant hover:-translate-y-1 hover:border-[#60a7bf] hover:bg-[#141821] hover:shadow-card-hover"
                  >
                    {/* Header inside card: Category pill group + status */}
                    <div className="mb-3 flex items-center justify-between font-mono text-[11px]">
                      {project.groupLabel && (
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded border ${catStyle.border} ${catStyle.bg} px-2 py-0.5 text-[10px] font-medium ${catStyle.text}`}
                          >
                            {project.groupLabel}
                          </span>
                        </div>
                      )}

                      {project.statusBadge && (
                        <div className="flex items-center gap-1.5 text-[10px] text-[#91c48b] font-semibold">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#91c48b]" />
                          <span>• {project.statusBadge.replace('• • ', '')}</span>
                        </div>
                      )}
                    </div>

                    {/* Dotted Blueprint Grid Banner (real cover when the entry
                        carries one; dotted grid + icon is the fallback) */}
                    <div className="relative mb-4 flex h-32 w-full flex-col items-center justify-center overflow-hidden rounded border border-[#1b1f29] bg-[#0d1017] bg-grid-dots">
                      {project.image ? (
                        /* Cover image (real pipeline cover, only when the entry
                           really carries one) — writeup-card cover pattern */
                        <img
                          src={project.image}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ease-elegant"
                        />
                      ) : (
                        <div className="transition-transform duration-300 ease-elegant group-hover:scale-105">
                          {renderBannerCenterIcon(project.iconType)}
                        </div>
                      )}

                      {project.subBadge && (
                        <span className="mt-2.5 text-[10px] font-mono tracking-wider text-[#5a6673] group-hover:text-[#879299] transition-colors">
                          {project.subBadge}
                        </span>
                      )}
                    </div>

                    {/* Title & Index #01 */}
                    <div className="mb-2 flex items-baseline justify-between">
                      <h3 className="font-sans text-xl font-semibold tracking-tight text-white group-hover:text-[#8cc6dd] transition-colors">
                        {project.title}
                      </h3>
                      <span className="font-mono text-xs text-[#5a6673]">{project.number}</span>
                    </div>

                    {/* Description */}
                    {project.description && (
                      <p className="mb-4 text-xs leading-relaxed text-[#879299] line-clamp-3">
                        {project.description}
                      </p>
                    )}

                    {/* Tags with one dot matching screenshot: • Tag */}
                    {project.tags && (
                      <div className="mb-5 flex flex-wrap gap-2">
                        {project.tags.map((tag, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-1 rounded border border-[#1b1f29] bg-[#0d1017] px-2 py-0.5 text-[10px] font-mono text-[#bdc8cf]"
                          >
                            <span className="text-[#60a7bf]">•</span>
                            <span>{tag}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Action Button: LEER REPO full width */}
                    <button
                      onClick={() => onSelectProject(project)}
                      className="group/btn mt-auto flex w-full items-center justify-center gap-2 rounded border border-[#242936] bg-[#0d1017] py-2 text-xs font-mono font-semibold text-[#bdc8cf] transition-all duration-350 ease-elegant hover:border-[#60a7bf] hover:bg-[#10141c] hover:text-[#8cc6dd] hover:shadow-card-hover active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd]"
                    >
                      <span>LEER REPO</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#60a7bf] transition-transform group-hover/btn:translate-x-1" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
