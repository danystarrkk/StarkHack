import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { SocialIcon } from '../components/SocialIcons';
import type { Project } from '../types';
import { getProjects } from '../../lib/content';
import { isSafeUrl } from '../../lib/url-safety.js';
import { useI18n } from '../app/i18n';
import { localizeOptional, localizeText } from '../lib/localize';
import { useContentQuery } from '../lib/useContentQuery';
import {
  buildProjectsModel,
  type ProjectFilterId,
  type ProjectGroupLabel,
} from '../lib/projectsModel';
import { ScrollReveal, SpotlightCard } from '../components/MotionPrimitives';

interface ProjectsScreenProps {
  onSelectProject: (project: Project) => void;
}

function categoryBadgeStyle(label?: ProjectGroupLabel): { cls: string; key: string } {
  switch (label) {
    case 'HERRAMIENTA':
      return {
        cls: 'bg-[#C87F84]/[0.12] text-[#C87F84] border-[#C87F84]/[0.28]',
        key: 'Herramientas',
      };
    case 'SCRIPT':
      return {
        cls: 'bg-[#7BB07E]/[0.12] text-[#7BB07E] border-[#7BB07E]/[0.28]',
        key: 'Scripts',
      };
    case 'AUTOMATIZACIÓN':
    default:
      return {
        cls: 'bg-[#C8A96A]/[0.12] text-[#C8A96A] border-[#C8A96A]/[0.28]',
        key: 'Automatizaciones',
      };
  }
}

export const ProjectsScreen: React.FC<ProjectsScreenProps> = ({ onSelectProject }) => {
  const { lang, ui } = useI18n();
  const [category, setCategory] = useState<ProjectFilterId>('TODOS');
  const [search, setSearch] = useState('');

  const { data: loadedProjects, status, error: loadError } = useContentQuery(getProjects);
  const entries = loadedProjects ?? [];

  const model = useMemo(
    () => buildProjectsModel(entries, { category, search }),
    [entries, category, search]
  );

  const countByFilter = useMemo(() => {
    const map: Record<string, number> = { TODOS: entries.length };
    for (const cat of model.filterCategories) {
      if (cat.group !== null) {
        map[cat.id] = entries.filter((e) => (e.group ?? '').toLowerCase() === cat.group).length;
      }
    }
    return map;
  }, [entries, model.filterCategories]);

  const githubText = ui.projects.githubLink.replace(/\s*↗$/, '');
  const viewText = ui.projects.viewProject.replace(/\s*→$/, '');

  return (
    <main id="proyectos-top" className="flex-1">
      {/* Page Header */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 hero-dot-grid opacity-40 pointer-events-none" aria-hidden="true" />
        <div
          className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#0C0F14] to-transparent pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative max-w-[1120px] mx-auto px-4 md:px-6 pt-6 md:pt-8 pb-4 md:pb-6 flex flex-col gap-1">
          <span className="font-mono text-[12px] text-[#60A7BF]">{ui.projects.kicker}</span>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <h1 className="font-bold text-[32px] leading-[36px] tracking-[-0.5px] md:text-[44px] md:leading-[48px] md:tracking-[-1px] crisp-title">
              {ui.projects.title}
            </h1>
            {status === 'ready' && (
              <span className="font-mono text-[12px] crisp-meta tabular-nums">
                {model.totalCount} {ui.projects.repositories} · {model.filterCategories.length - 1}{' '}
                {ui.projects.categoriesLabel}
              </span>
            )}
          </div>
          <p className="text-[14px] leading-[22px] md:text-[16px] md:leading-[26px] crisp-body text-pretty max-w-[68ch]">
            {ui.projects.subtitle}
          </p>
        </div>
      </section>

      {/* Filter Bar + Grid */}
      <section className="max-w-[1120px] mx-auto px-4 md:px-6 pt-4 pb-16">
        {status === 'loading' && (
          <div className="rounded-[8px] border border-[#232A36]/55 matte-aluminum px-6 py-10 text-center">
            <p className="font-mono text-[12px] crisp-meta">
              <span className="text-[#60A7BF]">&gt;</span> {ui.status.loadingIndex}
            </p>
          </div>
        )}

        {status === 'error' && (
          <div className="rounded-[8px] border border-[#C87F84]/35 bg-[#C87F84]/10 px-6 py-10 text-center">
            <p className="font-mono text-[12px] text-[#C87F84]">
              <span className="text-[#60A7BF]">&gt;</span> {ui.status.errorIndex}
            </p>
            <p className="mt-2 break-words text-[11px] font-mono crisp-meta">{loadError}</p>
          </div>
        )}

        {status === 'ready' && (
          <>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8 pb-4 border-b border-[#232A36]">
              <div className="flex-1 max-w-sm">
                <label htmlFor="project-search" className="sr-only">
                  {ui.projects.searchPlaceholder}
                </label>
                <div className="flex items-center gap-2 bg-[#13171F] border border-[#232A36] rounded-[8px] px-3 py-1.5 focus-within:border-[#60A7BF] transition-colors duration-[120ms] ease-out">
                  <Search className="w-4 h-4 crisp-meta shrink-0" aria-hidden="true" />
                  <input
                    id="project-search"
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={ui.projects.searchPlaceholder}
                    className="flex-1 bg-transparent border-0 p-0 text-[14px] crisp-title placeholder:text-[#778191] focus:outline-none focus:ring-0"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label={ui.projects.filterCategoryAria}
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {model.filterCategories.map((cat) => {
                    const active = category === cat.id;
                    const label =
                      cat.group === null
                        ? ui.projects.allCat
                        : ui.projects.categories[
                            cat.group === 'herramientas'
                              ? 'Herramientas'
                              : cat.group === 'scripts'
                              ? 'Scripts'
                              : 'Automatizaciones'
                          ] ?? cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setCategory(cat.id)}
                        className={`px-2.5 py-1.5 rounded-[6px] font-mono text-[12px] border transition-colors duration-[120ms] ease-out whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] cursor-pointer ${
                          active
                            ? 'bg-[#1A202B] border-[#60A7BF] text-[#60A7BF]'
                            : 'bg-[#13171F] border-[#232A36] crisp-meta crisp-hover hover:bg-[#1A202B] hover:border-[#60A7BF]/45'
                        }`}
                      >
                        {label} ({countByFilter[cat.id] ?? 0})
                      </button>
                    );
                  })}
                </div>

                <span className="font-mono text-[12px] crisp-meta tabular-nums pl-1 whitespace-nowrap">
                  {ui.projects.showing} {model.archive.length} {ui.projects.of} {model.totalCount}
                </span>
              </div>
            </div>

            {model.archive.length === 0 ? (
              <div className="matte-aluminum border border-[#232A36]/55 rounded-[8px] py-16 px-6 text-center flex flex-col items-center gap-3">
                <h3 className="font-semibold text-[18px] crisp-title">{ui.projects.emptyTitle}</h3>
                <p className="text-[14px] crisp-body">{ui.projects.emptyBody}</p>
                <button
                  type="button"
                  onClick={() => {
                    setCategory('TODOS');
                    setSearch('');
                  }}
                  className="mt-2 px-4 py-2 rounded-[6px] bg-[#1A202B] border border-[#60A7BF]/50 text-[#60A7BF] font-mono text-[12px] hover:bg-[#60A7BF]/12 transition-colors duration-[120ms] ease-out cursor-pointer"
                >
                  {ui.projects.resetFilters}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                {model.archive.map((project, idx) => {
                  const cat = categoryBadgeStyle(project.groupLabel);
                  const catLabel =
                    ui.projects.categories[cat.key] ?? project.groupLabel ?? cat.key;
                  const projectTitle = localizeText(project.title, project.titleEn, lang);
                  const projectDesc = localizeOptional(project.description, project.descriptionEn, lang);
                  return (
                    <ScrollReveal
                      key={project.id}
                      delayMs={(idx % 2) * 60}
                      triggerOnce
                      className="h-full"
                    >
                      <SpotlightCard
                        as="article"
                        onClick={() => onSelectProject(project)}
                        className="group border border-[#232A36]/55 matte-aluminum rounded-[8px] overflow-hidden flex flex-col h-full hover:border-[#60A7BF]/35 cursor-pointer"
                      >
                        <div className="relative aspect-[16/7] w-full bg-[#090C10] overflow-hidden">
                          {project.image && (
                            <img
                              src={project.image}
                              alt={projectTitle}
                              loading="lazy"
                              className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                            />
                          )}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#13171F]/90 via-[#13171F]/25 to-transparent"
                          />
                        </div>

                        <div className="p-6 flex flex-col flex-1 gap-4">
                          <div className="flex items-center justify-between gap-2">
                            {project.groupLabel ? (
                              <span
                                className={`font-mono text-[12px] px-2 py-0.5 rounded-[6px] border ${cat.cls}`}
                              >
                                {catLabel}
                              </span>
                            ) : (
                              <span />
                            )}
                            <span className="font-mono text-[12px] crisp-meta tabular-nums">
                              {project.number}
                            </span>
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <h3 className="font-semibold text-[20px] leading-[26px] tracking-[-0.2px] crisp-title group-hover:text-[#60A7BF] transition-colors duration-[120ms] ease-out">
                              {projectTitle}
                            </h3>
                            {projectDesc && (
                              <p className="text-[14px] leading-[22px] crisp-body text-pretty">
                                {projectDesc}
                              </p>
                            )}
                          </div>

                          {project.tags && project.tags.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {project.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="font-mono text-[12px] px-2 py-0.5 rounded-[6px] bg-[#1A202B]/70 border border-[#232A36] text-[#94A0B2]"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="mt-auto pt-4 border-t border-[#232A36]/60 flex items-center justify-between gap-2">
                            {isSafeUrl(project.githubUrl) ? (
                              <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                aria-label={`${githubText} — ${projectTitle}`}
                                className="group/gh inline-flex items-center gap-2 font-mono text-[12px] crisp-meta crisp-hover transition-colors duration-[120ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] rounded-[6px]"
                              >
                                <SocialIcon name="github" />
                                <span>{githubText}</span>
                                <span
                                  aria-hidden="true"
                                  className="inline-block transition-transform duration-[120ms] ease-out group-hover/gh:translate-x-[2px] group-hover/gh:-translate-y-[2px]"
                                >
                                  ↗
                                </span>
                              </a>
                            ) : (
                              <span />
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectProject(project);
                              }}
                              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#60A7BF] hover:text-[#B5EBFF] transition-colors duration-[120ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] rounded-[6px] cursor-pointer"
                            >
                              <span>{viewText}</span>
                              <span
                                aria-hidden="true"
                                className="inline-block transition-transform duration-[120ms] ease-out group-hover:translate-x-[4px]"
                              >
                                →
                              </span>
                            </button>
                          </div>
                        </div>
                      </SpotlightCard>
                    </ScrollReveal>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
};
