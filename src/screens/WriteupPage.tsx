import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, ExternalLink, Link2 } from 'lucide-react';
import { SocialIcon, inferSocialIconFromUrl } from '../components/SocialIcons';
import type { Writeup } from '../types';
import { isSafeUrl } from '../../lib/url-safety.js';
import { buildWriteupView } from '../lib/writeupView';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { TocList } from '../components/TocList';
import { useDetailScroll } from '../lib/useDetailScroll';
import { useCopyFlag } from '../lib/useCopyFlag';
import { useI18n } from '../app/i18n';
import { localizeOptional, localizeText } from '../lib/localize';
import { useUiChrome } from '../app/uiChrome';

interface AdjacentLink {
  title: string;
  path: string;
}

interface WriteupPageProps {
  writeup: Writeup;
  level?: string;
  prevLink?: AdjacentLink;
  nextLink?: AdjacentLink;
  onNavigate?: (path: string) => void;
  onBack: () => void;
}

function estimateReadMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function difficultyTextClass(level?: string): string {
  const norm = (level ?? '').toLowerCase();
  if (norm === 'easy' || norm === 'fácil') return 'text-[#7BB07E]';
  if (norm === 'hard' || norm === 'difícil' || norm === 'insane') return 'text-[#C87F84]';
  return 'text-[#C8A96A]';
}

export const WriteupPage: React.FC<WriteupPageProps> = ({
  writeup,
  level,
  prevLink,
  nextLink,
  onNavigate,
  onBack,
}) => {
  const { lang, ui } = useI18n();
  const { showToast, setReadingProgress } = useUiChrome();

  const localizedWriteup = useMemo(
    () => ({
      ...writeup,
      title: localizeText(writeup.title, writeup.titleEn, lang),
      summary: localizeOptional(writeup.summary, writeup.summaryEn, lang),
    }),
    [writeup, lang]
  );

  const view = useMemo(() => buildWriteupView(localizedWriteup), [localizedWriteup]);
  const readTimeMin = useMemo(
    () => estimateReadMinutes(view.markdownContent),
    [view.markdownContent]
  );
  const { activeHeadingId, readingProgress, scrollToHeading } = useDetailScroll(view.headings);
  const shareCopy = useCopyFlag();
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  useEffect(() => {
    setReadingProgress(readingProgress);
    return () => setReadingProgress(undefined);
  }, [readingProgress, setReadingProgress]);

  const handleCopyShare = () => {
    shareCopy.copy(window.location.href);
    showToast(lang === 'es' ? 'Enlace copiado' : 'Link copied');
  };

  const displayLevel = level ?? writeup.difficulty;
  const coverImage = writeup.image && isSafeUrl(writeup.image) ? writeup.image : undefined;
  const machineLinks = view.machineLinks.filter((link) => isSafeUrl(link.url));
  const toolLinks = view.toolLinks.filter((tool) => isSafeUrl(tool.url));
  const activeHeading = view.headings.find((h) => h.id === activeHeadingId) ?? view.headings[0];

  return (
    <main className="flex-1">
      {/* Full-Width Hero Background Header */}
      <header className="relative overflow-hidden border-b border-[#232A36] bg-[#0C0F14]">
        {coverImage && (
          <img
            src={coverImage}
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-60"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0C0F14] via-[#0C0F14]/85 to-[#0C0F14]/60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0F14] via-transparent to-[#0C0F14]/70"
        />

        <div className="relative z-10 max-w-[1120px] mx-auto px-4 md:px-6 pt-6 md:pt-8 pb-8 md:pb-10 flex flex-col gap-5 md:gap-6">
          {/* Breadcrumb + Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label={ui.detail.breadcrumbAria}
              className="flex items-center gap-1.5 font-mono text-[12px] crisp-meta min-w-0"
            >
              <button
                type="button"
                onClick={onBack}
                className="crisp-meta crisp-hover transition-colors duration-[120ms] ease-out whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="sm:hidden">{ui.detail.backWriteupsShort}</span>
                <span className="hidden sm:inline">{ui.detail.backWriteups}</span>
              </button>
              {view.platformName && (
                <>
                  <span aria-hidden="true" className="px-0.5">/</span>
                  <span className="truncate">{view.platformName}</span>
                </>
              )}
              <span aria-hidden="true" className="hidden sm:inline px-0.5">/</span>
              <span className="hidden sm:inline crisp-title truncate">{view.title}</span>
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyShare}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] bg-[#0C0F14]/80 backdrop-blur-sm border border-[#232A36] text-[12px] font-medium crisp-meta crisp-hover hover:bg-[#1A202B] hover:border-[#60A7BF]/45 transition-colors duration-[120ms] ease-out cursor-pointer"
              >
                {shareCopy.copied ? (
                  <Check className="w-3.5 h-3.5 text-[#7BB07E]" aria-hidden="true" />
                ) : (
                  <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span className={shareCopy.copied ? 'text-[#7BB07E]' : undefined}>
                  {shareCopy.copied ? ui.detail.shared : ui.detail.share}
                </span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[12px]">
              {view.platformName && (
                <span className="px-2 py-0.5 rounded-[6px] bg-[#0C0F14]/80 backdrop-blur-sm border border-[#232A36] text-[#EAECEF]">
                  {view.platformName}
                </span>
              )}
              {displayLevel && (
                <span
                  className={`px-2 py-0.5 rounded-[6px] bg-[#0C0F14]/80 backdrop-blur-sm border border-[#232A36] font-medium ${difficultyTextClass(displayLevel)}`}
                >
                  {displayLevel}
                </span>
              )}
              {writeup.releaseDate && (
                <>
                  <span className="crisp-meta" aria-hidden="true">·</span>
                  <time dateTime={writeup.releaseDate} className="crisp-meta tabular-nums">
                    {writeup.releaseDate}
                  </time>
                </>
              )}
              <span className="crisp-meta" aria-hidden="true">·</span>
              <span className="crisp-meta tabular-nums">
                {readTimeMin} {ui.detail.readTime}
              </span>
            </div>

            <h1 className="font-bold text-[32px] leading-[36px] tracking-[-0.5px] md:text-[44px] md:leading-[48px] md:tracking-[-1px] crisp-title text-balance">
              {view.title}
            </h1>

            {writeup.summary && (
              <p className="text-[16px] leading-[26px] crisp-body text-pretty max-w-[68ch]">
                {writeup.summary}
              </p>
            )}

            {view.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {view.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono text-[12px] px-2 py-0.5 rounded-[6px] bg-[#0C0F14]/80 backdrop-blur-sm border border-[#232A36] text-[#94A0B2]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-[1120px] mx-auto px-4 md:px-6 pt-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-8 lg:gap-12 items-start">
          {/* Main Writeup Article */}
          <article className="min-w-0 flex flex-col gap-8">
            {/* Mobile Collapsible TOC */}
            {view.headings.length > 0 && (
              <section aria-label={ui.detail.tocAria} className="lg:hidden">
                <div className="border border-[#232A36]/55 matte-aluminum rounded-[8px] overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={mobileTocOpen}
                    onClick={() => setMobileTocOpen((o) => !o)}
                    className="w-full px-4 py-3 flex flex-col gap-2 text-left cursor-pointer"
                  >
                    <div className="w-full flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-mono text-[12px] min-w-0">
                        <span className="crisp-title truncate">{ui.detail.tocWriteup}</span>
                        <span className="crisp-meta" aria-hidden="true">·</span>
                        <span className="text-[#60A7BF] tabular-nums shrink-0">
                          {Math.round(readingProgress)}%
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 crisp-meta transition-transform duration-[120ms] ease-out ${
                          mobileTocOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <div
                      aria-hidden="true"
                      className="w-full h-[2px] bg-[#1A202B] rounded-full overflow-hidden"
                    >
                      <div
                        className="h-full w-full bg-[#60A7BF] origin-left will-change-transform transition-transform duration-75 ease-out"
                        style={{
                          transform: `scaleX(${Math.max(0, Math.min(1, readingProgress / 100))})`,
                        }}
                      />
                    </div>
                    {!mobileTocOpen && activeHeading && (
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#60A7BF] shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-[13px] crisp-body truncate">
                          {activeHeading.text}
                        </span>
                      </div>
                    )}
                  </button>

                  {mobileTocOpen && (
                    <nav className="px-4 pb-4 pt-2 border-t border-[#232A36]">
                      <TocList
                        headings={view.headings}
                        activeHeadingId={activeHeadingId}
                        onSelect={(id) => {
                          setMobileTocOpen(false);
                          scrollToHeading(id);
                        }}
                      />
                    </nav>
                  )}
                </div>
              </section>
            )}

            {/* Real Markdown Content */}
            <div className="min-w-0">
              <MarkdownRenderer content={view.markdownContent} />
            </div>

            {/* Prev / Next Navigation */}
            {(prevLink || nextLink) && (
              <nav
                aria-label={ui.detail.adjacentWriteupsAria}
                className="pt-8 mt-4 border-t border-[#232A36] grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                {prevLink ? (
                  <button
                    type="button"
                    onClick={() => onNavigate?.(prevLink.path)}
                    className="group text-left p-4 rounded-[8px] matte-aluminum matte-aluminum-interactive border border-[#232A36]/55 hover:border-[#60A7BF]/45 flex flex-col gap-1 cursor-pointer"
                  >
                    <span className="font-mono text-[11px] crisp-meta group-hover:text-[#60A7BF] transition-colors">
                      {ui.detail.previous}
                    </span>
                    <span className="font-semibold text-[15px] crisp-title truncate">
                      {prevLink.title}
                    </span>
                  </button>
                ) : (
                  <div />
                )}

                {nextLink && (
                  <button
                    type="button"
                    onClick={() => onNavigate?.(nextLink.path)}
                    className="group text-left sm:text-right p-4 rounded-[8px] matte-aluminum matte-aluminum-interactive border border-[#232A36]/55 hover:border-[#60A7BF]/45 flex flex-col gap-1 cursor-pointer"
                  >
                    <span className="font-mono text-[11px] crisp-meta group-hover:text-[#60A7BF] transition-colors">
                      {ui.detail.next}
                    </span>
                    <span className="font-semibold text-[15px] crisp-title truncate">
                      {nextLink.title}
                    </span>
                  </button>
                )}
              </nav>
            )}
          </article>

          {/* Right Sticky Sidebar */}
          <aside className="hidden lg:flex lg:sticky lg:top-[88px] w-[320px] flex-col gap-6">
            {view.headings.length > 0 && (
              <div className="border border-[#232A36]/55 matte-aluminum rounded-[8px] p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between font-mono text-[12px]">
                  <span className="crisp-title font-medium">{ui.detail.tocWriteup}</span>
                  <span className="text-[#60A7BF] tabular-nums">
                    {Math.round(readingProgress)}%
                  </span>
                </div>
                <div
                  aria-hidden="true"
                  className="w-full h-[2px] bg-[#1A202B] rounded-full overflow-hidden"
                >
                  <div
                    className="h-full w-full bg-[#60A7BF] origin-left will-change-transform transition-transform duration-75 ease-out"
                    style={{
                      transform: `scaleX(${Math.max(0, Math.min(1, readingProgress / 100))})`,
                    }}
                  />
                </div>
                <nav className="max-h-[45vh] overflow-y-auto terminal-scrollbar">
                  <TocList
                    headings={view.headings}
                    activeHeadingId={activeHeadingId}
                    onSelect={scrollToHeading}
                  />
                </nav>
              </div>
            )}

            {/* Quick Sheet */}
            <div className="border border-[#232A36]/55 matte-aluminum rounded-[8px] p-5 flex flex-col gap-3">
              <h2 className="font-semibold text-[15px] crisp-title pb-2 border-b border-[#232A36]/60">
                {ui.detail.quickSheet}
              </h2>
              <dl className="divide-y divide-[#232A36]/60 font-mono text-[12px]">
                {view.platformName && (
                  <div className="py-2 first:pt-0 flex items-center justify-between gap-2">
                    <dt className="crisp-meta">{ui.detail.platform}</dt>
                    <dd className="crisp-title">{view.platformName}</dd>
                  </div>
                )}
                {displayLevel && (
                  <div className="py-2 flex items-center justify-between gap-2">
                    <dt className="crisp-meta">{ui.detail.difficulty}</dt>
                    <dd className="crisp-title">{displayLevel}</dd>
                  </div>
                )}
                {writeup.releaseDate && (
                  <div className="py-2 last:pb-0 flex items-center justify-between gap-2">
                    <dt className="crisp-meta">{ui.detail.date}</dt>
                    <dd className="crisp-title tabular-nums">{writeup.releaseDate}</dd>
                  </div>
                )}
              </dl>
            </div>

            {machineLinks.length > 0 && (
              <div className="border border-[#232A36]/55 matte-aluminum rounded-[8px] p-5 flex flex-col gap-3">
                <h2 className="font-semibold text-[15px] crisp-title pb-2 border-b border-[#232A36]/60">
                  {ui.detail.links}
                </h2>
                <div className="flex flex-col gap-1.5">
                  {machineLinks.map((link, idx) => {
                    const icon = inferSocialIconFromUrl(link.url);
                    return (
                      <a
                        key={idx}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-[6px] bg-[#1A202B]/55 border border-[#232A36] font-mono text-[12px] crisp-meta crisp-hover hover:bg-[#1A202B] hover:border-[#60A7BF]/45 transition-colors"
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          {icon !== 'external' && <SocialIcon name={icon} />}
                          <span className="truncate">{link.title}</span>
                        </span>
                        <ExternalLink
                          className="w-3.5 h-3.5 text-[#60A7BF] shrink-0"
                          aria-hidden="true"
                        />
                      </a>
                    );
                  })}
                </div>
              </div>
            )}

            {toolLinks.length > 0 && (
              <div className="border border-[#232A36]/55 matte-aluminum rounded-[8px] p-5 flex flex-col gap-3">
                <h2 className="font-semibold text-[15px] crisp-title pb-2 border-b border-[#232A36]/60">
                  {ui.detail.tools}
                </h2>
                <div className="flex flex-col gap-1.5">
                  {toolLinks.map((tool, idx) => {
                    const icon = inferSocialIconFromUrl(tool.url);
                    return (
                      <a
                        key={idx}
                        href={tool.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-[6px] bg-[#1A202B]/55 border border-[#232A36] font-mono text-[12px] crisp-meta crisp-hover hover:bg-[#1A202B] hover:border-[#60A7BF]/45 transition-colors"
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          {icon !== 'external' && <SocialIcon name={icon} />}
                          <span className="truncate">{tool.name}</span>
                        </span>
                        <ExternalLink
                          className="w-3.5 h-3.5 text-[#60A7BF] shrink-0"
                          aria-hidden="true"
                        />
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
};
