// Project detail page. Everything it renders comes from the PURE view-model
// builder (src/lib/projectView.ts) fed by the project resolved from the REAL
// content pipeline: the body is the real readme (project.readme, the pipeline
// doc.content from public/projects/<slug>.md) — nothing else can supply one
// (the template-era content map is deleted). Chips render
// only fields that really exist (group-derived badge + real date, no invented
// "• • ACTIVE" status); the link sections render only when the real data
// supplies a link source (githubUrl / explicit link lists).
import React, { useMemo } from 'react';
import { Project } from '../types';
import { isSafeUrl } from '../../lib/url-safety.js';
import { buildProjectView, type ProjectViewChipTone } from '../lib/projectView';
import { MarkdownRenderer, TocHeading } from './MarkdownRenderer';
import { HeroConstellation } from './HeroConstellation';
import { useDetailScroll } from '../lib/useDetailScroll';
import { useCopyFlag } from '../lib/useCopyFlag';
import {
  ArrowLeft,
  Share2,
  Check,
  ExternalLink,
  BookOpen,
  Wrench,
  Code2,
  Copy,
  Hash,
} from 'lucide-react';

interface ProjectPageProps {
  project: Project;
  onBack: () => void;
}

const CHIP_TONE_CLASS: Record<ProjectViewChipTone, string> = {
  group: 'flex items-center gap-1.5 border-[#60a7bf]/30 bg-[#60a7bf]/10 text-[#60a7bf]',
  neutral: 'border-[#242936] bg-[#0b0e15] text-[#879299]',
};

export const ProjectPage: React.FC<ProjectPageProps> = ({
  project,
  onBack,
}) => {
  // Pure view model of the resolved pipeline project: real readme body, real
  // tags, chips only for fields that exist, real-source sidebar links and the
  // sections TOC extracted from the real body. Absent optional fields
  // (group / date / description / tags / readme / links) can never crash this
  // (the template-era generated fallback used to throw on pipeline-mapped
  // objects).
  const view = useMemo(() => buildProjectView(project), [project]);

  // Shared detail machinery (p2 U2): scroll progress + active TOC heading +
  // anchored smooth scroll, and the copy-to-clipboard confirmation flags
  // (one per copy button).
  const { activeHeadingId, readingProgress, scrollToHeading } = useDetailScroll(view.headings);
  const shareCopy = useCopyFlag();
  const markdownCopy = useCopyFlag();
  const handleCopyShare = () => shareCopy.copy(window.location.href);
  const handleCopyMarkdown = () => markdownCopy.copy(view.markdownContent);

  // Sidebar link lists (real sources only; empty → the section stays hidden)
  // Security guard (url-scheme-hardening T5): link entries whose url is
  // outside the shared scheme allowlist never render an anchor (the pipeline
  // rejects them fail-loud at write time; this covers hand-edited indexes).
  const { projectLinks: rawProjectLinks, toolLinks: rawToolLinks } = view;
  const projectLinks = rawProjectLinks.filter((link) => isSafeUrl(link.url));
  const toolLinks = rawToolLinks.filter((tool) => isSafeUrl(tool.url));

  // Headings extracted from the real readme markdown
  const headings: TocHeading[] = view.headings;

  return (
    <div className="min-h-screen bg-[#10131a] text-[#e1e1e1] selection:bg-[#60a7bf]/30 selection:text-white pb-24">
      {/* Top Floating Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-[#1d2027]">
        <div
          className="h-full bg-gradient-to-r from-[#60a7bf] via-[#8cc6dd] to-[#91c48b] transition-all duration-150"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      {/* Top Navigation & Header Bar - Spacious Horizontal Layout */}
      <header className="sticky top-0 z-40 border-b border-[#1b1f29] bg-[#10131a]/95 backdrop-blur-md shadow-card">
        <div className="mx-auto flex max-w-[1720px] w-full items-center justify-between px-4 py-3 sm:px-8 lg:px-10">
          {/* Left: Back button & Breadcrumbs */}
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="group flex items-center gap-2 rounded border border-[#242936] bg-[#141821] px-3.5 py-1.5 text-xs font-mono text-[#60a7bf] underline decoration-[#60a7bf]/40 underline-offset-4 transition-all duration-350 ease-elegant hover:border-[#60a7bf] hover:bg-[#1a202c] hover:text-[#8cc6dd] hover:decoration-[#60a7bf] active:scale-95"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              <span className="font-semibold uppercase tracking-wider">VOLVER</span>
            </button>

            {/* Breadcrumb: real group-derived badge only; hidden when the group
                is missing or non-canonical — never an invented category. */}
            <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-[#5a6673]">
              <span className="text-[#60a7bf] font-semibold">// PROYECTOS</span>
              {view.groupBadge && (
                <>
                  <span>/</span>
                  <span className="text-[#bdc8cf] font-semibold">{view.groupBadge}</span>
                </>
              )}
              <span>/</span>
              <span className="text-white font-bold">{view.title.toUpperCase()}</span>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-3">
            {/* Quick jump to index on smaller screens */}
            <button
              onClick={() => {
                const el = document.getElementById('project-sidebar-index');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="lg:hidden flex items-center gap-1.5 rounded border border-[#242936] bg-[#141821] px-2.5 py-1.5 text-xs font-mono text-[#879299] transition-colors duration-350 ease-elegant hover:text-[#8cc6dd]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#60a7bf]" />
              <span className="text-[11px]">VER ÍNDICE</span>
            </button>

            {/* Copy markdown docs (the real readme) */}
            <button
              onClick={handleCopyMarkdown}
              className="hidden md:flex items-center gap-1.5 rounded border border-[#242936] bg-[#141821] px-3 py-1.5 text-xs font-mono text-[#879299] transition-all duration-350 ease-elegant hover:border-[#60a7bf] hover:text-[#60a7bf]"
              title="Copiar documentación Markdown"
            >
              {markdownCopy.copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#91c48b]" />
                  <span className="text-[#91c48b] font-bold text-[11px]">MD COPIADO</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span className="text-[11px] font-semibold">COPIAR DOCS</span>
                </>
              )}
            </button>

            {/* Share / Copy URL button */}
            <button
              onClick={handleCopyShare}
              className="flex items-center gap-1.5 rounded border border-[#242936] bg-[#141821] px-3 py-1.5 text-xs font-mono text-[#879299] transition-all duration-350 ease-elegant hover:border-[#60a7bf] hover:text-[#8cc6dd]"
              title="Copiar enlace del proyecto"
            >
              {shareCopy.copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#91c48b]" />
                  <span className="text-[#91c48b] font-bold text-[11px]">COPIADO</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline text-[11px] font-semibold">COMPARTIR</span>
                </>
              )}
            </button>

            {/* External Repo link — only when the real data has a repo URL */}
            {isSafeUrl(view.repoUrl) && (
              <a
                href={view.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded border border-[#60a7bf]/40 bg-[#60a7bf]/10 px-3 py-1.5 text-xs font-mono text-[#8cc6dd] transition-all duration-350 ease-elegant hover:bg-[#60a7bf]/20 hover:border-[#60a7bf]"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span className="text-[11px] font-bold">GITHUB REPO</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Main Container Layout - Expanded Horizontal Space */}
      <div className="mx-auto max-w-[1720px] w-full px-4 py-8 sm:px-8 lg:px-10">
        {/* Project Metadata Hero Banner */}
        <div data-reveal className="mb-8 rounded-xl border border-[#242936] bg-gradient-to-b from-[#141822] via-[#10141c] to-[#0c0e14] p-6 sm:p-8 shadow-card relative overflow-hidden">
          {/* Constelación mini — reemplaza la reja cyber del hero (L2) */}
          <HeroConstellation />

          <div className="relative z-10 space-y-4">
            {/* Top Badges — only fields the real data has (no invented values:
                the old hardcoded "• • ACTIVE" status and the template-only
                subBadge are gone for good) */}
            {view.chips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
                {view.chips.map((chip) => (
                  <span
                    key={chip.kind}
                    className={`rounded border px-3 py-1 text-[11px] font-bold ${CHIP_TONE_CLASS[chip.tone]}`}
                  >
                    {chip.kind === 'group' && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#60a7bf]" />
                    )}
                    {chip.label}
                  </span>
                ))}
              </div>
            )}

            {/* Project Title — Inter semibold, solid color (elegance pass) */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                {view.number && (
                  <span className="font-mono text-xs font-semibold text-[#5a6673] tracking-widest uppercase block mb-1">
                    ID: {view.number} // REPOSITORIO DE SEGURIDAD
                  </span>
                )}
                <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#e1e1e1]">
                  {view.title}
                </h1>
              </div>
            </div>

            {/* Description and tags (real entry data only; hidden when absent) */}
            {view.description && (
              <p className="text-sm sm:text-base text-[#bdc8cf] max-w-4xl leading-relaxed">
                {view.description}
              </p>
            )}

            {view.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-2">
                {view.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-[#242936] bg-[#141821] px-2.5 py-1 text-[11px] font-mono text-[#879299]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Content & Sidebar Grid Layout - Fixed to right, spacious, no internal scrollbars */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 xl:gap-10">
          {/* Main Article Content Column (Left, spacious) */}
          <main className="lg:col-span-8 xl:col-span-8 2xl:col-span-9 min-w-0">
            <div data-reveal className="detail-article rounded-xl border border-[#1b1f29] bg-[#121620]/70 p-6 sm:p-10 lg:p-12 shadow-card backdrop-blur-sm">
              {/* Body: the REAL readme (project.readme from the pipeline),
                  never template content. */}
              <MarkdownRenderer
                content={view.markdownContent}
              />
            </div>
          </main>

          {/* Right Sidebar (Fixed on the right, fully rendered, no inner scrollbars) */}
          <aside
            id="project-sidebar-index"
            className="lg:col-span-4 xl:col-span-4 2xl:col-span-3 space-y-6"
          >
            <div className="sticky top-20 space-y-6">
              {/* 1. SECCIÓN ÍNDICE // TABLE OF CONTENTS (Completo, sin barra de scroll interna) */}
              <div data-reveal className="rounded-xl border border-[#242936] bg-[#121620] p-5 shadow-card">
                <div className="flex items-center justify-between border-b border-[#1b1f29] pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Hash className="h-4 w-4 text-[#60a7bf]" />
                    <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-white">
                      ÍNDICE DEL PROYECTO
                    </h3>
                  </div>
                  <span className="rounded bg-[#1b202c] px-2 py-0.5 text-[10px] font-mono text-[#879299]">
                    {headings.length} SECCIONES
                  </span>
                </div>

                {/* Headings list rendered completely without scrollbars, with colors & level hierarchy */}
                <div className="space-y-1 text-xs">
                  {headings.length === 0 ? (
                    <p className="text-[11px] text-[#5a6673] italic">Sin encabezados identificados.</p>
                  ) : (
                    headings.map((h) => {
                      const isActive = activeHeadingId === h.id;
                      // Indent by level
                      const indentClass = {
                        1: 'pl-2 font-bold text-sm',
                        2: 'pl-4 font-semibold text-xs',
                        3: 'pl-6 font-medium text-xs',
                        4: 'pl-8 font-normal text-[11px]',
                        5: 'pl-10 font-normal text-[10.5px]',
                        6: 'pl-12 font-normal text-[10px]',
                      }[h.level];

                      // Colors by level
                      const levelColor = {
                        1: 'text-[#8cc6dd]',
                        2: 'text-[#91c48b]',
                        3: 'text-[#d2b57d]',
                        4: 'text-[#60a7bf]',
                        5: 'text-[#cbe4f0]',
                        6: 'text-[#bdc8cf]',
                      }[h.level];

                      return (
                        <button
                          key={h.id}
                          onClick={() => scrollToHeading(h.id)}
                          className={`group flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left transition-all duration-350 ease-elegant ${indentClass} ${
                            isActive
                              ? 'bg-[#60a7bf]/15 text-[#8cc6dd] font-bold shadow-[inset_3px_0_0_#60a7bf]'
                              : `${levelColor} hover:bg-[#181d29] hover:brightness-125`
                          }`}
                        >
                          <span className="truncate flex-1 leading-snug">
                            {h.cleanText}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>

                <div className="mt-4 border-t border-[#1b1f29] pt-2.5 flex items-center justify-between text-[10px] font-mono text-[#5a6673]">
                  <span>PROGRESO DE LECTURA</span>
                  <span className="text-[#60a7bf] font-bold">{readingProgress}%</span>
                </div>
              </div>

              {/* 2. SECCIÓN ENLACES DEL PROYECTO // REPOSITORIO OFICIAL
                  (solo fuentes reales: githubUrl o projectLinks explícitos;
                  oculta si no hay ninguna) */}
              {projectLinks.length > 0 && (
                <div data-reveal className="rounded-xl border border-[#242936] bg-[#121620] p-5 shadow-card">
                  <div className="flex items-center justify-between border-b border-[#1b1f29] pb-3 mb-3">
                    <div className="flex items-center gap-2">
                      <Code2 className="h-4 w-4 text-[#60a7bf]" />
                      <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-white">
                        ENLACES DEL PROYECTO
                      </h3>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {projectLinks.map((link, idx) => (
                      <a
                        key={idx}
                        href={link.url}
                        target={link.url.startsWith('http') ? '_blank' : '_self'}
                        rel="noopener noreferrer"
                        className="group flex flex-col rounded-lg border border-[#1b1f29] bg-[#0c0f16] p-3 shadow-card transition-all duration-450 ease-elegant hover:-translate-y-1 hover:border-[#60a7bf]/40 hover:bg-[#141924] hover:shadow-card-hover text-[#60a7bf] underline decoration-[#60a7bf]/40 underline-offset-4 hover:decoration-[#60a7bf]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-xs text-white group-hover:text-[#60a7bf] transition-colors truncate">
                            {link.title}
                          </span>
                          <ExternalLink className="h-3 w-3 text-[#5a6673] group-hover:text-[#60a7bf] shrink-0" />
                        </div>
                        {link.badge && (
                          <div className="mt-1 flex items-center gap-1.5 text-[10px] font-mono text-[#879299]">
                            <span className="h-1 w-1 rounded-full bg-[#60a7bf]" />
                            <span className="text-[#60a7bf] font-semibold">{link.badge}</span>
                          </div>
                        )}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. SECCIÓN HERRAMIENTAS & OTROS LINKS // TOOLS & RESOURCES
                  (solo toolLinks con fuente real; oculta si no hay) */}
              {toolLinks.length > 0 && (
                <div data-reveal className="rounded-xl border border-[#242936] bg-[#121620] p-5 shadow-card">
                  <div className="flex items-center justify-between border-b border-[#1b1f29] pb-3 mb-3">
                    <div className="flex items-center gap-2">
                      <Wrench className="h-4 w-4 text-[#d2b57d]" />
                      <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-white">
                        HERRAMIENTAS & OTROS LINKS
                      </h3>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {toolLinks.map((tool, idx) => (
                      <a
                        key={idx}
                        href={tool.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group block rounded-lg border border-[#1b1f29] bg-[#0c0f16] p-3 shadow-card transition-all duration-450 ease-elegant hover:-translate-y-1 hover:border-[#d2b57d]/40 hover:bg-[#141924] hover:shadow-card-hover text-[#60a7bf] underline decoration-[#60a7bf]/40 underline-offset-4 hover:decoration-[#60a7bf]"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="font-semibold text-xs text-white group-hover:text-[#d2b57d] transition-colors truncate">
                            {tool.name}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {tool.githubStars && (
                              <span className="rounded bg-[#1a202c] px-1.5 py-0.5 text-[9px] font-mono text-[#d2b57d]">
                                {tool.githubStars}
                              </span>
                            )}
                            <ExternalLink className="h-3 w-3 text-[#5a6673] group-hover:text-[#d2b57d]" />
                          </div>
                        </div>

                        <p className="text-[11px] leading-relaxed text-[#879299] line-clamp-2">
                          {tool.description}
                        </p>

                        <div className="mt-2.5 flex items-center gap-1.5">
                          {tool.developedByAuthor ? (
                            <span className="rounded border border-[#60a7bf]/30 bg-[#60a7bf]/10 px-2 py-0.5 text-[9px] font-bold font-mono text-[#8cc6dd]">
                              [DESARROLLADA POR MÍ]
                            </span>
                          ) : (
                            <span className="rounded border border-[#1b1f29] bg-[#141822] px-2 py-0.5 text-[9px] font-mono text-[#879299]">
                              [RECURSO / REF]
                            </span>
                          )}
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
