import React from 'react';
import { Settings, Shield, Search, Terminal } from 'lucide-react';
import type { Project } from '../types';
import { useI18n } from '../app/i18n';
import { localizeOptional, localizeText } from '../lib/localize';
import { ScrollReveal, SpotlightCard } from './MotionPrimitives';

type HomeProjectItem = Project & { group?: string };

interface FeaturedProjectsProps {
  projects: HomeProjectItem[];
  totalCount?: number;
  onSelectProject: (project: Project) => void;
  onExploreAll?: () => void;
}

function projectCategoryMeta(
  group?: string,
  tagCategory?: Project['tagCategory']
): {
  labelKey: string;
  badgeClass: string;
} | null {
  const norm = (group ?? tagCategory ?? '').toLowerCase();
  if (!norm) return null;
  if (norm === 'herramientas' || norm === 'herramienta') {
    return {
      labelKey: 'Herramientas',
      badgeClass: 'bg-[#C87F84]/[0.12] border-[#C87F84]/[0.28] text-[#C87F84]',
    };
  }
  if (norm === 'scripts' || norm === 'script') {
    return {
      labelKey: 'Scripts',
      badgeClass: 'bg-[#7BB07E]/[0.12] border-[#7BB07E]/[0.28] text-[#7BB07E]',
    };
  }
  if (norm === 'automatizaciones' || norm === 'automatización') {
    return {
      labelKey: 'Automatizaciones',
      badgeClass: 'bg-[#C8A96A]/[0.12] border-[#C8A96A]/[0.28] text-[#C8A96A]',
    };
  }
  return null;
}

function renderFallbackIcon(type: Project['iconType']) {
  switch (type) {
    case 'scan':
      return <Search className="h-5 w-5 text-[#60A7BF]" />;
    case 'code':
      return <span className="font-mono text-sm font-bold text-[#7BB07E]">&lt;/&gt;</span>;
    case 'shield':
      return <Shield className="h-5 w-5 text-[#60A7BF]" />;
    case 'kernel':
      return <Terminal className="h-5 w-5 text-[#C8A96A]" />;
    case 'gear':
    default:
      return <Settings className="h-5 w-5 text-[#C8A96A]" />;
  }
}

export const FeaturedProjects: React.FC<FeaturedProjectsProps> = ({
  projects,
  totalCount,
  onSelectProject,
  onExploreAll,
}) => {
  const { lang, ui } = useI18n();
  const repoTotal = totalCount ?? projects.length;
  const viewProjectLabel = ui.home.viewProject.replace(/\s*→$/, '');

  if (projects.length === 0) return null;

  return (
    <section id="proyectos" className="max-w-[1120px] mx-auto px-4 md:px-6 pb-16">
      <ScrollReveal>
        <div className="flex items-baseline justify-between gap-4 mb-6 md:mb-8 border-b border-[#232A36] pb-3 md:pb-4">
          <h2 className="font-semibold text-[24px] leading-[30px] md:text-[32px] md:leading-[38px] tracking-[-0.5px] text-[#EAECEF]">
            {ui.home.featuredProjects}
          </h2>
          {onExploreAll && (
            <button
              type="button"
              onClick={onExploreAll}
              className="group inline-flex items-center gap-1 font-mono text-[12px] text-[#60A7BF] hover:text-[#B5EBFF] transition-colors duration-[120ms] ease-out whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>
                {ui.home.exploreRepos} ({repoTotal})
              </span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-[120ms] ease-out group-hover:translate-x-[4px]"
              >
                →
              </span>
            </button>
          )}
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 items-stretch">
        {projects.map((p, idx) => {
          const cat = projectCategoryMeta(p.group, p.tagCategory);
          const displayCat = cat ? (ui.projects.categories[cat.labelKey] ?? cat.labelKey) : null;
          const projectTitle = localizeText(p.title, p.titleEn, lang);
          const projectDesc = localizeOptional(p.description, p.descriptionEn, lang);
          return (
            <ScrollReveal key={p.id} delayMs={idx * 60} className="h-full">
              <SpotlightCard
                as="article"
                onClick={() => onSelectProject(p)}
                className="group h-full matte-aluminum border border-[#232A36]/55 rounded-[8px] overflow-hidden flex flex-col justify-between hover:border-[#60A7BF]/35 cursor-pointer"
              >
                <div>
                  <div className="relative h-40 w-full bg-[#090C10] overflow-hidden flex items-center justify-center">
                    {p.image ? (
                      <img
                        src={p.image}
                        alt={projectTitle}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ease-out"
                      />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded-[6px] border border-[#232A36] bg-[#13171F]">
                        {renderFallbackIcon(p.iconType)}
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#13171F]/90 via-[#13171F]/25 to-transparent"
                    />
                  </div>

                  <div className="p-5 md:p-6 flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-[20px] leading-[26px] tracking-[-0.2px] text-[#EAECEF] group-hover:text-[#60A7BF] transition-colors duration-[120ms] ease-out">
                        {projectTitle}
                      </h3>
                      {cat && displayCat && (
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-[6px] border font-mono text-[12px] font-medium shrink-0 ${cat.badgeClass}`}
                        >
                          {displayCat}
                        </span>
                      )}
                    </div>

                    {projectDesc && (
                      <p className="text-[14px] leading-[22px] text-[#94A0B2] line-clamp-3 text-pretty">
                        {projectDesc}
                      </p>
                    )}

                    {p.tags && p.tags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {p.tags.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            className="font-mono text-[12px] text-[#94A0B2] bg-[#1A202B]/70 border border-[#232A36] px-2 py-0.5 rounded-[6px]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <footer className="px-5 md:px-6 h-12 border-t border-[#232A36]/60 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectProject(p);
                    }}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#60A7BF] hover:text-[#B5EBFF] transition-colors duration-[120ms] ease-out cursor-pointer"
                  >
                    <span>{viewProjectLabel}</span>
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-[120ms] ease-out group-hover:translate-x-[4px]"
                    >
                      →
                    </span>
                  </button>
                  <span className="font-mono text-[11px] text-[#778191]">{p.number}</span>
                </footer>
              </SpotlightCard>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
};
