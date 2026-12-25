import React, { useRef, useState } from 'react';
import { Check, Link2, Terminal } from 'lucide-react';
import type { Writeup } from '../types';
import { useI18n } from '../app/i18n';
import { writeupDetailPath } from '../lib/paths';
import { platformDisplayName } from '../lib/writeupView';
import { ScrollReveal, SpotlightCard } from './MotionPrimitives';

type HomeWriteupItem = Writeup & { level?: string };

interface NewsWriteupsProps {
  writeups: HomeWriteupItem[];
  totalCount?: number;
  onSelectWriteup: (writeup: Writeup) => void;
  onExploreAll?: () => void;
  onToast?: (message: string) => void;
}

function difficultyTextClass(difficulty?: string): string {
  const norm = (difficulty ?? '').toLowerCase();
  if (norm === 'easy' || norm === 'fácil') return 'text-[#7BB07E]';
  if (norm === 'hard' || norm === 'difícil' || norm === 'insane') return 'text-[#C87F84]';
  return 'text-[#C8A96A]';
}

export const NewsWriteups: React.FC<NewsWriteupsProps> = ({
  writeups,
  totalCount,
  onSelectWriteup,
  onExploreAll,
  onToast,
}) => {
  const { lang, ui } = useI18n();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  if (writeups.length === 0) return null;

  const [featured, ...secondary] = writeups;
  const readWriteupLabel = ui.home.readWriteup.replace(/\s*→$/, '');
  const viewAllCount = totalCount ?? writeups.length;

  const handleQuickCopy = (e: React.MouseEvent, writeup: Writeup) => {
    e.stopPropagation();
    const path = writeup.platformId
      ? writeupDetailPath(writeup.platformId, writeup.id)
      : '/writeups';
    const url = `${window.location.origin}${path}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    setCopiedId(writeup.id);
    onToast?.(lang === 'es' ? 'Enlace copiado' : 'Link copied');
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedId(null);
      copyTimerRef.current = null;
    }, 1600);
  };

  const featuredLevel = featured.level ?? featured.difficulty;

  return (
    <section id="writeups" className="max-w-[1120px] mx-auto px-4 md:px-6 pb-16">
      <ScrollReveal>
        <div className="flex items-baseline justify-between gap-4 mb-6 md:mb-8 border-b border-[#232A36] pb-3 md:pb-4">
          <h2 className="font-semibold text-[24px] leading-[30px] md:text-[32px] md:leading-[38px] tracking-[-0.5px] text-[#EAECEF]">
            {ui.home.latestWriteups}
          </h2>
          {onExploreAll && (
            <button
              type="button"
              onClick={onExploreAll}
              className="group inline-flex items-center gap-1 font-mono text-[12px] text-[#60A7BF] hover:text-[#B5EBFF] transition-colors duration-[120ms] ease-out whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>
                {ui.home.viewAllWriteups} ({viewAllCount})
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 items-stretch">
        {/* Left Featured Tall Card */}
        <ScrollReveal delayMs={0} className="lg:col-span-6 h-full">
          <SpotlightCard
            as="article"
            onClick={() => onSelectWriteup(featured)}
            className="group text-left w-full h-full matte-aluminum border border-[#232A36]/55 rounded-[8px] overflow-hidden flex flex-col hover:border-[#60A7BF]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] cursor-pointer"
          >
            <div className="relative aspect-[16/9] w-full bg-[#0C0F14] overflow-hidden">
              {featured.image ? (
                <img
                  src={featured.image}
                  alt={featured.title}
                  loading="lazy"
                  className="h-full w-full object-cover object-center opacity-95 group-hover:opacity-100 group-hover:scale-[1.03] transition-[transform,opacity] duration-500 ease-out"
                />
              ) : (
                <div className="h-full w-full bg-[#13171F] hero-dot-grid flex items-center justify-center">
                  <Terminal className="w-8 h-8 text-[#232A36]" aria-hidden="true" />
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#13171F]/80 via-transparent to-transparent"
              />

              {/* Floating Platform & Difficulty Badges (top-left) */}
              <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5">
                {featured.platformId && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#0C0F14]/75 backdrop-blur-sm border border-[#232A36]/80 font-mono text-[11px] text-[#EAECEF]">
                    {platformDisplayName(featured.platformId)}
                  </span>
                )}
                {featuredLevel && (
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#0C0F14]/75 backdrop-blur-sm border border-[#232A36]/80 font-mono text-[11px] font-medium ${difficultyTextClass(featuredLevel)}`}
                  >
                    {featuredLevel}
                  </span>
                )}
              </div>

              <span className="absolute top-3 right-3 inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#003543]/90 backdrop-blur-sm border border-[#60A7BF]/35 font-mono text-[11px] font-medium text-[#B5EBFF] tracking-wider z-10">
                {ui.home.featuredBadge}
              </span>
            </div>

            <div className="w-full p-5 md:p-6 flex flex-col gap-2.5 flex-1">
              <h3 className="font-semibold text-[22px] md:text-[24px] leading-[30px] tracking-[-0.25px] text-[#EAECEF] group-hover:text-[#60A7BF] transition-colors duration-[120ms] ease-out">
                {featured.title}
              </h3>

              {featured.summary && (
                <p className="text-[14px] leading-[22px] text-[#94A0B2] line-clamp-2 text-pretty">
                  {featured.summary}
                </p>
              )}

              {featured.tags && featured.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1 mt-auto">
                  {featured.tags.slice(0, 3).map((tag) => (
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

            <div className="w-full mt-auto px-5 md:px-6 h-12 border-t border-[#232A36]/60 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {featured.releaseDate && (
                  <time
                    dateTime={featured.releaseDate}
                    className="font-mono text-[12px] text-[#778191] tabular-nums shrink-0"
                  >
                    {featured.releaseDate}
                  </time>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectWriteup(featured);
                  }}
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#60A7BF] hover:text-[#B5EBFF] transition-colors duration-[120ms] ease-out cursor-pointer"
                >
                  <span>{readWriteupLabel}</span>
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-[120ms] ease-out group-hover:translate-x-[4px]"
                  >
                    →
                  </span>
                </button>
              </div>
              <button
                type="button"
                onClick={(e) => handleQuickCopy(e, featured)}
                aria-label={
                  lang === 'es'
                    ? `Copiar enlace de ${featured.title}`
                    : `Copy link to ${featured.title}`
                }
                title={lang === 'es' ? 'Copiar enlace' : 'Copy link'}
                className="inline-flex items-center justify-center w-7 h-7 rounded-[6px] text-[#778191] hover:text-[#60A7BF] hover:bg-[#1A202B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] transition-colors duration-[120ms] ease-out cursor-pointer shrink-0"
              >
                {copiedId === featured.id ? (
                  <Check className="w-3.5 h-3.5 text-[#7BB07E]" aria-hidden="true" />
                ) : (
                  <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </SpotlightCard>
        </ScrollReveal>

        {/* Right Column: 2 Compact Cards Neatly Stacked */}
        <div className="lg:col-span-6 flex flex-col gap-5 md:gap-6">
          {secondary.map((item, idx) => {
            const itemLevel = item.level ?? item.difficulty;
            return (
              <ScrollReveal key={item.id} delayMs={(idx + 1) * 60} className="flex-1 flex">
                <SpotlightCard
                  as="article"
                  onClick={() => onSelectWriteup(item)}
                  className="group text-left w-full flex-1 matte-aluminum border border-[#232A36]/55 rounded-[8px] overflow-hidden flex flex-col sm:flex-row hover:border-[#60A7BF]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] cursor-pointer"
                >
                  <div className="relative aspect-[16/9] sm:aspect-[16/10] sm:w-52 md:w-56 shrink-0 bg-[#0C0F14] overflow-hidden">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover object-center opacity-95 group-hover:opacity-100 group-hover:scale-[1.03] transition-[transform,opacity] duration-500 ease-out"
                      />
                    ) : (
                      <div className="h-full w-full bg-[#13171F] hero-dot-grid flex items-center justify-center">
                        <Terminal className="w-6 h-6 text-[#232A36]" aria-hidden="true" />
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-l from-[#13171F]/70 via-transparent to-transparent"
                    />

                    {/* Floating Platform & Difficulty Badges (top-left) */}
                    <div className="absolute top-2.5 left-2.5 z-10 flex flex-wrap items-center gap-1">
                      {item.platformId && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#0C0F14]/75 backdrop-blur-sm border border-[#232A36]/80 font-mono text-[11px] text-[#EAECEF]">
                          {platformDisplayName(item.platformId)}
                        </span>
                      )}
                      {itemLevel && (
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#0C0F14]/75 backdrop-blur-sm border border-[#232A36]/80 font-mono text-[11px] font-medium ${difficultyTextClass(itemLevel)}`}
                        >
                          {itemLevel}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="p-4 md:p-5 flex flex-col gap-2">
                      <h3 className="font-semibold text-[18px] md:text-[20px] leading-[26px] tracking-[-0.2px] text-[#EAECEF] group-hover:text-[#60A7BF] transition-colors duration-[120ms] ease-out">
                        {item.title}
                      </h3>

                      {item.summary && (
                        <p className="text-[14px] leading-[22px] text-[#94A0B2] line-clamp-2 text-pretty">
                          {item.summary}
                        </p>
                      )}

                      {item.tags && item.tags.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          {item.tags.slice(0, 3).map((tag) => (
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

                    <div className="w-full px-4 md:px-5 h-12 border-t border-[#232A36]/60 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        {item.releaseDate && (
                          <time
                            dateTime={item.releaseDate}
                            className="font-mono text-[12px] text-[#778191] tabular-nums shrink-0"
                          >
                            {item.releaseDate}
                          </time>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectWriteup(item);
                          }}
                          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#60A7BF] hover:text-[#B5EBFF] transition-colors duration-[120ms] ease-out cursor-pointer"
                        >
                          <span>{readWriteupLabel}</span>
                          <span
                            aria-hidden="true"
                            className="inline-block transition-transform duration-[120ms] ease-out group-hover:translate-x-[4px]"
                          >
                            →
                          </span>
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleQuickCopy(e, item)}
                        aria-label={
                          lang === 'es'
                            ? `Copiar enlace de ${item.title}`
                            : `Copy link to ${item.title}`
                        }
                        title={lang === 'es' ? 'Copiar enlace' : 'Copy link'}
                        className="inline-flex items-center justify-center w-7 h-7 rounded-[6px] text-[#778191] hover:text-[#60A7BF] hover:bg-[#1A202B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] transition-colors duration-[120ms] ease-out cursor-pointer shrink-0"
                      >
                        {copiedId === item.id ? (
                          <Check className="w-3.5 h-3.5 text-[#7BB07E]" aria-hidden="true" />
                        ) : (
                          <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                </SpotlightCard>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
