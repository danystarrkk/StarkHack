import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Search, ShieldCheck, X } from 'lucide-react';
import type { Certification } from '../types';
import { isSafeUrl } from '../../lib/url-safety.js';
import { getCertificates } from '../../lib/content';
import { useI18n } from '../app/i18n';
import { localizeOptional, localizeText } from '../lib/localize';
import { useContentQuery } from '../lib/useContentQuery';
import { buildCertificationsModel, type CertificationFilterId } from '../lib/certificationsModel';
import { ScrollReveal, SpotlightCard } from '../components/MotionPrimitives';

const displayDate = (cert: Certification): string | undefined =>
  cert.date ?? cert.issueDate ?? cert.year;

function certBadgeStyle(category: Certification['category']): string {
  switch (category) {
    case 'CERTIFICACIONES':
      return 'bg-[#60A7BF]/[0.12] text-[#60A7BF] border-[#60A7BF]/[0.28]';
    case 'FORMACION':
      return 'bg-[#7BB07E]/[0.12] text-[#7BB07E] border-[#7BB07E]/[0.28]';
    default:
      return 'bg-[#C8A96A]/[0.12] text-[#C8A96A] border-[#C8A96A]/[0.28]';
  }
}

export const CertificationsScreen: React.FC = () => {
  const { lang, ui } = useI18n();
  const [category, setCategory] = useState<CertificationFilterId>('TODOS');
  const [search, setSearch] = useState('');
  const [selectedCert, setSelectedCert] = useState<Certification | null>(null);

  useEffect(() => {
    if (!selectedCert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCert(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedCert]);

  const { data: loadedCertificates, status, error: loadError } = useContentQuery(getCertificates);
  const entries = loadedCertificates ?? [];

  const model = useMemo(
    () => buildCertificationsModel(entries, { category }),
    [entries, category]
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return model.certificates;
    return model.certificates.filter((c) => {
      const catLabel = c.category ? (ui.certs.categories[c.category] ?? c.category) : '';
      const hay = `${c.title} ${c.titleEn ?? ''} ${c.issuer ?? ''} ${c.category ?? ''} ${catLabel} ${c.description ?? ''} ${c.descriptionEn ?? ''} ${(c.tags ?? []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [model.certificates, search, ui.certs.categories]);

  const credText = ui.certs.viewCredential.replace(/\s*→$/, '');

  return (
    <main id="certificaciones-top" className="flex-1">
      {/* Header */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 hero-dot-grid opacity-40 pointer-events-none" aria-hidden="true" />
        <div
          className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#0C0F14] to-transparent pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative max-w-[1120px] mx-auto px-4 md:px-6 pt-6 md:pt-8 pb-4 md:pb-6 flex flex-col gap-1">
          <span className="font-mono text-[12px] text-[#60A7BF]">{ui.certs.kicker}</span>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <h1 className="font-bold text-[32px] leading-[36px] tracking-[-0.5px] md:text-[44px] md:leading-[48px] md:tracking-[-1px] crisp-title">
              {ui.certs.title}
            </h1>
            {status === 'ready' && (
              <span className="font-mono text-[12px] crisp-meta tabular-nums">
                {model.totalCount} {ui.certs.credentials}
              </span>
            )}
          </div>
          <p className="text-[14px] leading-[22px] md:text-[16px] md:leading-[26px] crisp-body text-pretty max-w-[68ch]">
            {ui.certs.subtitle}
          </p>
        </div>
      </section>

      {/* Filters & 2-Column Grid */}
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
                <label htmlFor="cert-search" className="sr-only">
                  {ui.certs.searchPlaceholder}
                </label>
                <div className="flex items-center gap-2 bg-[#13171F] border border-[#232A36] rounded-[8px] px-3 py-1.5 focus-within:border-[#60A7BF] transition-colors duration-[120ms] ease-out">
                  <Search className="w-4 h-4 crisp-meta shrink-0" aria-hidden="true" />
                  <input
                    id="cert-search"
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={ui.certs.searchPlaceholder}
                    className="flex-1 bg-transparent border-0 p-0 text-[14px] crisp-title placeholder:text-[#778191] focus:outline-none focus:ring-0"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label={ui.certs.filterCategoryAria}
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {model.filterCategories.map((cat) => {
                    const count = countByFilter[cat.id] ?? 0;
                    if (cat.group !== null && count === 0) return null;
                    const active = category === cat.id;
                    const label =
                      cat.group === null
                        ? ui.certs.allCat
                        : ui.certs.categories[cat.id] ?? cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setCategory(cat.id)}
                        className={`px-2.5 py-1.5 rounded-[6px] font-mono text-[12px] border transition-colors duration-[120ms] ease-out whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#1A202B] border-[#60A7BF] text-[#60A7BF]'
                            : 'bg-[#13171F] border-[#232A36] crisp-meta crisp-hover hover:bg-[#1A202B] hover:border-[#60A7BF]/45'
                        }`}
                      >
                        {label} ({count})
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-[12px] crisp-meta tabular-nums pl-1 whitespace-nowrap">
                  {ui.certs.showing} {filtered.length} {ui.certs.of} {model.totalCount}
                </span>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="matte-aluminum border border-[#232A36]/55 rounded-[8px] py-16 px-6 text-center flex flex-col items-center gap-3">
                <h3 className="font-semibold text-[18px] crisp-title">{ui.certs.emptyTitle}</h3>
                <p className="text-[14px] crisp-body">{ui.certs.emptyBody}</p>
                <button
                  type="button"
                  onClick={() => {
                    setCategory('TODOS');
                    setSearch('');
                  }}
                  className="mt-2 px-4 py-2 rounded-[6px] bg-[#1A202B] border border-[#60A7BF]/50 text-[#60A7BF] font-mono text-[12px] hover:bg-[#60A7BF]/12 transition-colors duration-[120ms] ease-out cursor-pointer"
                >
                  {ui.certs.resetFilters}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                {filtered.map((cert, idx) => {
                  const dateText = displayDate(cert);
                  const certTitle = localizeText(cert.title, cert.titleEn, lang);
                  const certDesc = localizeOptional(cert.description, cert.descriptionEn, lang);
                  const certCatLabel = cert.category
                    ? (ui.certs.categories[cert.category] ?? cert.category)
                    : undefined;
                  return (
                    <ScrollReveal
                      key={cert.id}
                      delayMs={(idx % 2) * 60}
                      triggerOnce
                      className="h-full"
                    >
                      <SpotlightCard
                        as="article"
                        onClick={() => setSelectedCert(cert)}
                        className="group border border-[#232A36]/55 matte-aluminum rounded-[8px] overflow-hidden flex flex-col h-full hover:border-[#60A7BF]/35 cursor-pointer"
                      >
                        <div className="relative aspect-[16/7] w-full bg-[#090C10] overflow-hidden">
                          {cert.image && (
                            <img
                              src={cert.image}
                              alt={certTitle}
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
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            {cert.category && certCatLabel ? (
                              <span
                                className={`font-mono text-[12px] px-2 py-0.5 rounded-[6px] border ${certBadgeStyle(cert.category)}`}
                              >
                                {certCatLabel}
                              </span>
                            ) : (
                              <span />
                            )}
                            <span className="font-mono text-[12px] crisp-meta tabular-nums truncate">
                              {[cert.issuer, dateText].filter(Boolean).join(' · ')}
                            </span>
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <h3 className="font-semibold text-[20px] leading-[26px] tracking-[-0.2px] crisp-title group-hover:text-[#60A7BF] transition-colors duration-[120ms] ease-out">
                              {certTitle}
                            </h3>
                            {certDesc && (
                              <p className="text-[14px] leading-[22px] crisp-body text-pretty">
                                {certDesc}
                              </p>
                            )}
                          </div>

                          <div className="mt-auto pt-4 border-t border-[#232A36]/60 flex items-center justify-between gap-2">
                            <span className="font-mono text-[12px] crisp-meta tabular-nums">
                              {cert.number}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedCert(cert);
                              }}
                              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#60A7BF] hover:text-[#B5EBFF] transition-colors duration-[120ms] ease-out cursor-pointer"
                            >
                              <span>{credText}</span>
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

      {/* Credential Detail / High-Res Modal */}
      {selectedCert &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C0F14]/80 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedCert(null);
            }}
          >
            <div className="w-full max-w-2xl border border-[#232A36] rounded-[12px] overflow-hidden matte-aluminum shadow-[0_18px_46px_-16px_rgba(0,0,0,0.6)]">
              <div className="flex items-center justify-between px-6 py-4 bg-[#13171F] border-b border-[#232A36]">
                <div className="flex items-center gap-2 text-[#60A7BF]">
                  <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="font-mono text-[12px]">
                    {[selectedCert.issuer, displayDate(selectedCert)].filter(Boolean).join(' · ') ||
                      (selectedCert.category
                        ? (ui.certs.categories[selectedCert.category] ?? selectedCert.category)
                        : selectedCert.number)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCert(null)}
                  aria-label={ui.certs.closeLabel}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] crisp-meta border border-[#232A36] crisp-hover hover:bg-[#1A202B] hover:border-[#60A7BF]/45 transition-colors duration-[120ms] ease-out cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {(selectedCert.imageHires ?? selectedCert.image) && (
                <div className="relative bg-[#090C10] border-b border-[#232A36] flex items-center justify-center p-4">
                  <img
                    src={selectedCert.imageHires ?? selectedCert.image}
                    alt={localizeText(selectedCert.title, selectedCert.titleEn, lang)}
                    className="max-h-[55vh] w-full object-contain rounded-[6px]"
                  />
                </div>
              )}

              <div className="p-6 flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <h2 id="cert-modal-title" className="font-semibold text-[22px] crisp-title">
                    {localizeText(selectedCert.title, selectedCert.titleEn, lang)}
                  </h2>
                  {localizeOptional(selectedCert.description, selectedCert.descriptionEn, lang) && (
                    <p className="text-[14px] leading-[22px] crisp-body">
                      {localizeOptional(selectedCert.description, selectedCert.descriptionEn, lang)}
                    </p>
                  )}
                </div>

                {selectedCert.tags && selectedCert.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCert.tags.map((tag) => (
                      <span
                        key={tag}
                        className="font-mono text-[12px] px-2 py-0.5 rounded-[6px] bg-[#1A202B]/70 border border-[#232A36] text-[#94A0B2]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-[#232A36]">
                  {isSafeUrl(selectedCert.pdfUrl) ? (
                    <a
                      href={selectedCert.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-[12px] text-[#60A7BF] hover:text-[#B5EBFF]"
                    >
                      PDF ↗
                    </a>
                  ) : (
                    <span className="font-mono text-[12px] crisp-meta tabular-nums">
                      {displayDate(selectedCert) ?? selectedCert.number}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedCert(null)}
                    className="px-4 py-2 rounded-[6px] bg-[#1A202B] border border-[#232A36] text-[13px] font-medium crisp-title hover:border-[#60A7BF]/45 transition-colors duration-[120ms] ease-out cursor-pointer"
                  >
                    {ui.certs.closeLabel}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </main>
  );
};
