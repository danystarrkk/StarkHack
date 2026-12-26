import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, Search, Terminal } from 'lucide-react';
import type { Writeup } from '../types';
import { fetchIndex } from '../../lib/content';
import { useI18n } from '../app/i18n';
import { useContentQuery } from '../lib/useContentQuery';
import {
  buildDirectoryModel,
  normalizePlatformId,
  type DirectoryLevel,
  type DirectoryWriteup,
} from '../lib/directoryModel';
import { platformDisplayName } from '../lib/writeupView';
import { toUiWriteup } from '../lib/contentAdapter';
import { ScrollReveal, SpotlightCard } from '../components/MotionPrimitives';

interface WriteupsScreenProps {
  onSelectWriteup: (writeup: Writeup) => void;
}

const LEVEL_TEXT: Record<DirectoryLevel, string> = {
  Easy: 'text-[#7BB07E]',
  Medium: 'text-[#C8A96A]',
  Hard: 'text-[#C87F84]',
};

export const WriteupsScreen: React.FC<WriteupsScreenProps> = ({ onSelectWriteup }) => {
  const { lang, ui } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const platformParam = searchParams.get('plataforma');
  const selectedPlatformId = normalizePlatformId(platformParam);

  const [levelFilter, setLevelFilter] = useState<DirectoryLevel | 'ALL'>('ALL');
  const [tagFilter, setTagFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);

  const { data: loadedWriteups, status, error: loadError } = useContentQuery(fetchIndex);
  const entries = loadedWriteups ?? [];

  const model = useMemo(
    () =>
      buildDirectoryModel(entries, {
        platformId: selectedPlatformId,
        level: levelFilter,
        tag: tagFilter === 'all' ? null : tagFilter,
        search,
      }),
    [entries, selectedPlatformId, levelFilter, tagFilter, search]
  );

  const levelCounts = useMemo(() => {
    const base = selectedPlatformId
      ? entries.filter((e) => e.platform.toLowerCase() === selectedPlatformId)
      : entries;
    return {
      Easy: base.filter((e) => e.level === 'Easy').length,
      Medium: base.filter((e) => e.level === 'Medium').length,
      Hard: base.filter((e) => e.level === 'Hard').length,
    };
  }, [entries, selectedPlatformId]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((w) => (w.tags ?? []).forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [entries]);

  const filteredWriteups: DirectoryWriteup[] = useMemo(() => {
    if (selectedPlatformId) return model.writeups;
    const q = search.trim().toLowerCase();
    return entries
      .filter((e) => {
        if (levelFilter !== 'ALL' && e.level !== levelFilter) return false;
        if (tagFilter !== 'all' && !(e.tags ?? []).includes(tagFilter)) return false;
        if (q) {
          const hay = `${e.title} ${e.platform} ${e.level ?? ''} ${(e.tags ?? []).join(' ')} ${e.description ?? ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((e) => ({
        ...toUiWriteup(e),
        ...(e.level !== undefined ? { level: e.level as DirectoryLevel } : {}),
      }));
  }, [selectedPlatformId, model.writeups, entries, levelFilter, tagFilter, search]);

  const isFiltering =
    selectedPlatformId !== null ||
    levelFilter !== 'ALL' ||
    tagFilter !== 'all' ||
    search.trim() !== '';

  const visibleWriteups = showAll || isFiltering ? filteredWriteups : filteredWriteups.slice(0, 6);

  const selectPlatform = (platformId: string | null) => {
    if (platformId === null) {
      setSearchParams({});
    } else {
      setSearchParams({ plataforma: platformId });
    }
  };

  const resetFilters = () => {
    setSearchParams({});
    setLevelFilter('ALL');
    setTagFilter('all');
    setSearch('');
  };

  const readLabel = ui.home.readWriteup.replace(/\s*→$/, '');

  return (
    <main id="writeups-top" className="flex-1">
      {/* Compact Page Header */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 hero-dot-grid opacity-40 pointer-events-none" aria-hidden="true" />
        <div
          className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#0C0F14] to-transparent pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative max-w-[1120px] mx-auto px-4 md:px-6 pt-6 md:pt-8 pb-4 md:pb-6 flex flex-col gap-1">
          <span className="font-mono text-[12px] text-[#60A7BF]">{ui.writeups.kicker}</span>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <h1 className="font-bold text-[32px] leading-[36px] tracking-[-0.5px] md:text-[44px] md:leading-[48px] md:tracking-[-1px] crisp-title">
              {ui.writeups.title}
            </h1>
            {status === 'ready' && (
              <span className="font-mono text-[12px] crisp-meta tabular-nums">
                {entries.length} {ui.writeups.published} · {model.platformCards.length}{' '}
                {ui.writeups.platforms}
              </span>
            )}
          </div>
          <p className="text-[14px] leading-[22px] md:text-[16px] md:leading-[26px] crisp-body text-pretty max-w-[68ch]">
            {ui.writeups.subtitle}
          </p>
        </div>
      </section>

      {status === 'loading' && (
        <section className="max-w-[1120px] mx-auto px-4 md:px-6 pb-16">
          <div className="rounded-[8px] border border-[#232A36]/55 matte-aluminum px-6 py-10 text-center">
            <p className="font-mono text-[12px] crisp-meta">
              <span className="text-[#60A7BF]">&gt;</span> {ui.status.loadingIndex}
            </p>
          </div>
        </section>
      )}

      {status === 'error' && (
        <section className="max-w-[1120px] mx-auto px-4 md:px-6 pb-16">
          <div className="rounded-[8px] border border-[#C87F84]/35 bg-[#C87F84]/10 px-6 py-10 text-center">
            <p className="font-mono text-[12px] text-[#C87F84]">
              <span className="text-[#60A7BF]">&gt;</span> {ui.status.errorIndex}
            </p>
            <p className="mt-2 break-words text-[11px] font-mono crisp-meta">{loadError}</p>
          </div>
        </section>
      )}

      {status === 'ready' && (
        <>
          {/* Platforms Row */}
          <section
            aria-labelledby="plataformas-heading"
            className="max-w-[1120px] mx-auto px-4 md:px-6 pb-6 md:pb-8"
          >
            <h2
              id="plataformas-heading"
              className="hidden md:block font-semibold text-[16px] crisp-title mb-4"
            >
              {ui.writeups.platformsHeading}
            </h2>

            <div
              role="group"
              aria-label={ui.writeups.platformsHeading}
              className="grid grid-cols-3 gap-2 md:gap-4 items-stretch"
            >
              {/* Todas */}
              <button
                type="button"
                aria-pressed={selectedPlatformId === null}
                onClick={() => selectPlatform(null)}
                className={`text-left border matte-aluminum matte-aluminum-interactive rounded-[8px] p-3 md:p-6 flex flex-col justify-between gap-1 md:gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] cursor-pointer ${
                  selectedPlatformId === null
                    ? 'border-[#60A7BF]/55'
                    : 'border-[#232A36]/55 hover:border-[#60A7BF]/35'
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="font-semibold text-[14px] md:text-[16px] crisp-title">
                    {ui.writeups.platformAll}
                  </span>
                  {selectedPlatformId === null && (
                    <span className="hidden md:inline-flex items-center gap-1.5 font-mono text-[12px] text-[#60A7BF]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#60A7BF]" aria-hidden="true" />
                      <span>{ui.writeups.activeBadge}</span>
                    </span>
                  )}
                </div>
                <div className="flex items-baseline justify-between gap-2 w-full">
                  <span className="font-mono text-[11px] md:text-[12px] crisp-body tabular-nums">
                    {entries.length} writeups
                  </span>
                  <span className="hidden md:inline font-mono text-[12px] crisp-meta">
                    {ui.writeups.platformAllSub}
                  </span>
                </div>
              </button>

              {model.platformCards.map((platform) => {
                const active = selectedPlatformId === platform.id;
                return (
                  <button
                    key={platform.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => selectPlatform(platform.id)}
                    className={`text-left border matte-aluminum matte-aluminum-interactive rounded-[8px] p-3 md:p-6 flex flex-col justify-between gap-1 md:gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] cursor-pointer ${
                      active
                        ? 'border-[#60A7BF]/55'
                        : 'border-[#232A36]/55 hover:border-[#60A7BF]/35'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span className="font-semibold text-[14px] md:text-[16px] crisp-title truncate">
                        {platform.name}
                      </span>
                      <span className="hidden md:inline font-mono text-[12px] crisp-meta tabular-nums">
                        {String(platform.nodeCount).padStart(2, '0')} writeups
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-2 w-full">
                      <span className="md:hidden font-mono text-[11px] crisp-meta tabular-nums">
                        {String(platform.nodeCount).padStart(2, '0')} writeups
                      </span>
                      <span className="hidden md:inline font-mono text-[12px] crisp-meta tabular-nums">
                        {platform.lastDeploy
                          ? `${ui.writeups.latestPrefix} ${platform.lastDeploy}`
                          : ''}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Explorer & Filter Bar */}
          <section className="border-t border-[#232A36]">
            <div className="max-w-[1120px] mx-auto px-4 md:px-6 pt-6 md:pt-8 pb-16">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 md:gap-4 mb-6 md:mb-8 pb-4 border-b border-[#232A36]">
                {/* Search Input */}
                <div className="flex-1 max-w-md">
                  <label htmlFor="writeup-search" className="sr-only">
                    {ui.writeups.searchPlaceholder}
                  </label>
                  <div className="flex items-center gap-2 bg-[#13171F] border border-[#232A36] rounded-[8px] px-3 py-1.5 focus-within:border-[#60A7BF] transition-colors duration-[120ms] ease-out">
                    <Search className="w-4 h-4 crisp-meta shrink-0" aria-hidden="true" />
                    <input
                      id="writeup-search"
                      type="search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder={ui.writeups.searchPlaceholder}
                      className="flex-1 bg-transparent border-0 p-0 text-[14px] crisp-title placeholder:text-[#778191] focus:outline-none focus:ring-0"
                    />
                  </div>
                </div>

                {/* Filters + Counter */}
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    role="group"
                    aria-label={ui.writeups.filterDifficultyAria}
                    className="inline-flex items-center gap-1 p-0.5 rounded-[8px] bg-[#13171F] border border-[#232A36]"
                  >
                    <button
                      type="button"
                      aria-pressed={levelFilter === 'ALL'}
                      onClick={() => setLevelFilter('ALL')}
                      className={`px-2.5 py-1 rounded-[6px] font-mono text-[12px] transition-colors duration-[120ms] ease-out whitespace-nowrap cursor-pointer ${
                        levelFilter === 'ALL'
                          ? 'bg-[#1A202B] crisp-title'
                          : 'crisp-meta crisp-hover'
                      }`}
                    >
                      {ui.writeups.levelAll}
                    </button>
                    {(['Easy', 'Medium', 'Hard'] as const).map((lvl) => {
                      const count = levelCounts[lvl];
                      const disabled = count === 0;
                      return (
                        <button
                          key={lvl}
                          type="button"
                          disabled={disabled}
                          aria-disabled={disabled}
                          aria-pressed={levelFilter === lvl}
                          onClick={() => !disabled && setLevelFilter(lvl)}
                          className={`px-2.5 py-1 rounded-[6px] font-mono text-[12px] transition-colors duration-[120ms] ease-out whitespace-nowrap ${
                            disabled
                              ? 'hidden sm:inline-block text-[#778191] opacity-50 cursor-not-allowed'
                              : levelFilter === lvl
                              ? 'bg-[#1A202B] crisp-title cursor-pointer'
                              : 'crisp-meta crisp-hover cursor-pointer'
                          }`}
                        >
                          {disabled ? `${lvl} (0)` : lvl}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative inline-flex items-center">
                    <label htmlFor="tag-select" className="sr-only">
                      {ui.writeups.tagAll}
                    </label>
                    <select
                      id="tag-select"
                      value={tagFilter}
                      onChange={(e) => setTagFilter(e.target.value)}
                      className="appearance-none bg-[#13171F] border border-[#232A36] rounded-[8px] pl-3 pr-8 py-1.5 font-mono text-[12px] crisp-title focus:border-[#60A7BF] focus:outline-none focus:ring-0 transition-colors duration-[120ms] ease-out"
                    >
                      <option value="all">{ui.writeups.tagAll}</option>
                      {allTags.map((tag) => (
                        <option key={tag} value={tag}>
                          {lang === 'es' ? `Etiqueta: ${tag}` : `Tag: ${tag}`}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-3.5 h-3.5 crisp-meta pointer-events-none absolute right-2.5"
                      aria-hidden="true"
                    />
                  </div>

                  <span className="font-mono text-[12px] crisp-meta tabular-nums pl-1 whitespace-nowrap">
                    {ui.writeups.showing} {visibleWriteups.length} {ui.writeups.of}{' '}
                    {filteredWriteups.length}
                  </span>
                </div>
              </div>

              {visibleWriteups.length === 0 ? (
                <div className="matte-aluminum border border-[#232A36]/55 rounded-[8px] py-16 px-6 text-center flex flex-col items-center gap-3">
                  <h3 className="font-semibold text-[18px] crisp-title">
                    {ui.writeups.emptyTitle}
                  </h3>
                  <p className="text-[14px] crisp-body max-w-md">{ui.writeups.emptyBody}</p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-2 px-4 py-2 rounded-[6px] bg-[#1A202B] border border-[#60A7BF]/50 text-[#60A7BF] font-mono text-[12px] hover:bg-[#60A7BF]/12 transition-colors duration-[120ms] ease-out cursor-pointer"
                  >
                    {ui.writeups.resetFilters}
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 items-stretch">
                    {visibleWriteups.map((item, idx) => (
                      <ScrollReveal
                        key={item.id}
                        delayMs={(idx % 3) * 60}
                        triggerOnce
                        className="h-full"
                      >
                        <SpotlightCard
                          as="button"
                          onClick={() => onSelectWriteup(item)}
                          className="group w-full h-full text-left border border-[#232A36]/55 matte-aluminum rounded-[8px] overflow-hidden flex flex-col justify-between hover:border-[#60A7BF]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] cursor-pointer"
                        >
                          <div className="w-full">
                            <div className="relative aspect-[16/9] w-full bg-[#0C0F14] overflow-hidden">
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.title}
                                  loading="lazy"
                                  className="h-full w-full object-cover object-center opacity-95 group-hover:opacity-100 group-hover:scale-[1.03] transition-[transform,opacity] duration-500 ease-out"
                                />
                              ) : (
                                <div className="h-full w-full bg-[#13171F] hero-dot-grid flex items-center justify-center">
                                  <Terminal className="w-7 h-7 text-[#232A36]" aria-hidden="true" />
                                </div>
                              )}
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#13171F]/80 via-transparent to-transparent"
                              />
                              <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5">
                                {item.platformId && (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#0C0F14]/75 backdrop-blur-sm border border-[#232A36]/80 font-mono text-[11px] text-[#EAECEF]">
                                    {platformDisplayName(item.platformId)}
                                  </span>
                                )}
                                {item.level && (
                                  <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded-[6px] bg-[#0C0F14]/75 backdrop-blur-sm border border-[#232A36]/80 font-mono text-[11px] font-medium ${LEVEL_TEXT[item.level]}`}
                                  >
                                    {item.level}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="p-4 md:p-5 flex flex-col gap-2">
                              <h3 className="font-semibold text-[20px] leading-[26px] tracking-[-0.2px] crisp-title group-hover:text-[#60A7BF] transition-colors duration-[120ms] ease-out">
                                {item.title}
                              </h3>
                              {item.summary && (
                                <p className="text-[14px] leading-[22px] crisp-body line-clamp-2 text-pretty">
                                  {item.summary}
                                </p>
                              )}
                              {item.tags && item.tags.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5 pt-1">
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
                          </div>

                          <div className="w-full px-4 md:px-6 py-3 md:py-4 border-t border-[#232A36]/60 flex items-center justify-between">
                            <time
                              dateTime={item.releaseDate}
                              className="font-mono text-[12px] crisp-meta tabular-nums"
                            >
                              {item.releaseDate ?? ''}
                            </time>
                            <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#60A7BF]">
                              <span>{readLabel}</span>
                              <span
                                aria-hidden="true"
                                className="inline-block transition-transform duration-[120ms] ease-out group-hover:translate-x-[4px]"
                              >
                                →
                              </span>
                            </span>
                          </div>
                        </SpotlightCard>
                      </ScrollReveal>
                    ))}
                  </div>

                  {!isFiltering && filteredWriteups.length > 6 && (
                    <div className="mt-10 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setShowAll((prev) => !prev)}
                        className="px-5 py-2.5 rounded-[6px] matte-aluminum matte-aluminum-interactive border border-[#232A36] font-mono text-[12px] crisp-title hover:border-[#60A7BF]/45 hover:text-[#60A7BF] cursor-pointer"
                      >
                        {showAll
                          ? ui.writeups.showLessBtn
                          : `${ui.writeups.showAllBtn} (${filteredWriteups.length})`}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        </>
      )}
    </main>
  );
};
