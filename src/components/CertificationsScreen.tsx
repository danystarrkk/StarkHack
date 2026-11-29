// /certifications screen — real content pipeline, no mock data.
//
// Data flow: getCertificates() (public/index.json certificate entries via
// lib/content.ts, already in canonical ascending `order`) in a
// useState/useEffect load with honest loading/error/empty states, then the
// PURE model builder (src/lib/certificationsModel.ts) derives everything the
// screen renders: the filtered list, the category filter (driven by the real
// `group` — universidad | hack4u | cisco — with the screen's uppercase labels)
// and the "MOSTRANDO X ... Y TOTALES" counts.
//
// Template-only fields (badges, issuer, durations, status, ...) have no source
// in the pipeline, so their chips/labels are hidden — never placeholders.
import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Certification } from '../types';
import { isSafeUrl } from '../../lib/url-safety.js';
import { getCertificates } from '../../lib/content';
import { useContentQuery } from '../lib/useContentQuery';
import { buildCertificationsModel, type CertificationFilterId } from '../lib/certificationsModel';
import {
  GraduationCap,
  Shield,
  ExternalLink,
  CheckCircle2,
  Calendar,
  Clock,
  Award,
  Lock,
  Fingerprint,
} from 'lucide-react';

// Real pipeline `date` first — an absent date stays absent and the UI renders
// nothing there (never a fabricated date). issueDate/year remain only for the
// legacy template mock data.
const displayDate = (cert: Certification): string | undefined =>
  cert.date ?? cert.issueDate ?? cert.year;

export const CertificationsScreen: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<CertificationFilterId>('TODOS');

  // Certificate lightbox (certificate-hires), mirroring MarkdownRenderer's
  // zoomedImage state: opened by clicking a card cover, closed by the close
  // button, the backdrop, or ESC.
  const [zoomedImage, setZoomedImage] = useState<{ src: string; alt: string } | null>(null);

  // ESC closes the lightbox (the MarkdownRenderer overlay advertises
  // "CERRAR [ESC]"; here the key is really wired).
  useEffect(() => {
    if (zoomedImage === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomedImage(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [zoomedImage]);

  // Real pipeline loading (same honest states as Home / WriteupsScreen).
  // Honest loading/ready/error through the shared state machine (p2 U1).
  const { data: loadedCertificates, status, error: loadError } = useContentQuery(getCertificates);
  const entries = loadedCertificates ?? [];

  // Everything the screen renders comes from the pure model builder.
  const model = useMemo(
    () => buildCertificationsModel(entries, { category: activeFilter }),
    [entries, activeFilter]
  );

  const filteredCerts = model.certificates;

  // Filter accents per group filter id (p2 U6b): ONE frozen map instead of a
  // hand-cloned button per group; missing accent falls back to the neutral
  // chip (a new group renders honestly even before its accent exists).
  // S4 exception (elegance pass): the ACTIVE pill halo
  // (shadow-[0_0_10px_…/0.25]) encodes the selected group as STATE, not
  // decoration — it stays; the filter dots themselves are glow-free.
  const CERT_FILTER_ACCENT: Readonly<Record<string, { dot: string; active: string }>> =
    Object.freeze({
      UNIVERSIDAD: {
        dot: 'bg-[#ecc3be]',
        active: 'bg-[#ecc3be]/20 text-[#ecc3be] border border-[#ecc3be]/40 shadow-[0_0_10px_rgba(236,195,190,0.25)]',
      },
      HACK4U: {
        dot: 'bg-[#91c48b]',
        active: 'bg-[#91c48b]/20 text-[#91c48b] border border-[#91c48b]/40 shadow-[0_0_10px_rgba(145,196,139,0.25)]',
      },
      CISCO: {
        dot: 'bg-[#c4a972]',
        active: 'bg-[#c4a972]/20 text-[#c4a972] border border-[#c4a972]/40 shadow-[0_0_10px_rgba(196,169,114,0.25)]',
      },
      'HACKER-MENTOR': {
        dot: 'bg-[#c4a972]',
        active: 'bg-[#c4a972]/20 text-[#c4a972] border border-[#c4a972]/40 shadow-[0_0_10px_rgba(196,169,114,0.25)]',
      },
    });
  const FALLBACK_CERT_ACCENT = {
    dot: 'bg-[#879299]',
    active: 'bg-[#879299]/20 text-[#879299] border border-[#879299]/40',
  };

  const getCategoryBadgeStyle = (category: Certification['category']) => {
    switch (category) {
      case 'UNIVERSIDAD':
        return {
          bg: 'bg-[#93000a]/20',
          border: 'border-[#ecc3be]/30',
          text: 'text-[#ecc3be]',
        };
      case 'HACK4U':
        return {
          bg: 'bg-[#91c48b]/15',
          border: 'border-[#91c48b]/30',
          text: 'text-[#91c48b]',
        };
      case 'UDEMY':
      default:
        return {
          bg: 'bg-[#c4a972]/15',
          border: 'border-[#c4a972]/30',
          text: 'text-[#c4a972]',
        };
    }
  };

  // Render a large, imposing and realistic diploma thumbnail preview
  const renderDiplomaThumbnail = (cert: Certification) => {
    // Shared thumbnail frame: fixed size, rounded border, hover accent border
    // (elegance pass: the neon hover glow is gone — the border carries state).
    const frameClassName =
      'relative mb-3 w-full h-72 sm:h-80 md:h-96 overflow-hidden rounded-lg border-2 border-[#1b1f29] bg-[#07090e] shadow-card transition-all duration-350 ease-elegant group-hover:border-[#60a7bf]/60';

    // Real cover image (frontmatter `image`) occupies the frame when the
    // pipeline supplies one — the real certificate artwork, never invented.
    if (cert.image !== undefined) {
      // Captured for the closure: the zoomed lightbox always shows the best
      // available artwork (hires when present, the cover otherwise).
      const image = cert.image;
      return (
        <div className={frameClassName}>
          <img
            src={image}
            alt={cert.title}
            loading="lazy"
            onClick={() => setZoomedImage({ src: cert.imageHires ?? image, alt: cert.title })}
            className="h-full w-full cursor-zoom-in object-cover transition-transform duration-500 group-hover:scale-105 focus-visible:ring-1 focus-visible:ring-[#8cc6dd]"
          />
        </div>
      );
    }

    // Fallback: synthetic CSS diploma, exactly as before (no real image).
    const dateText = displayDate(cert);
    const isUni = cert.category === 'UNIVERSIDAD';
    const isHack4u = cert.category === 'HACK4U';
    const accentColor = isUni ? '#60a7bf' : isHack4u ? '#91c48b' : '#c4a972';

    return (
      <div className={`${frameClassName} p-3 sm:p-4 flex flex-col justify-between select-none`}>
        {/* Subtle decorative security guilloche watermark pattern */}
        <div className="pointer-events-none absolute inset-0 bg-blueprint-grid opacity-35" />
        <div className="pointer-events-none absolute inset-1 rounded border border-[#60a7bf]/20 border-dashed" />
        <div className="pointer-events-none absolute inset-2 rounded border border-[#1b1f29]" />

        {/* Center watermark seal */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.06] group-hover:opacity-[0.11] transition-opacity">
          <Award className="h-56 w-56 sm:h-64 sm:w-64 text-white" />
        </div>

        {/* Certificate Top Header */}
        <div className="relative z-10 flex items-start justify-between border-b border-[#1b1f29]/90 pb-2">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg border bg-[#0d1017] shadow-card shrink-0"
              style={{ borderColor: `${accentColor}40`, color: accentColor }}
            >
              {isUni ? (
                <GraduationCap className="h-6 w-6" />
              ) : isHack4u ? (
                <span className="font-mono text-base font-bold">&lt;/&gt;</span>
              ) : (
                <Shield className="h-6 w-6" />
              )}
            </div>

            {cert.issuer && (
              <div>
                <div className="text-[9px] sm:text-[10px] font-mono tracking-wider text-[#5a6673] uppercase">
                  ACREDITACIÓN DE COMPETENCIA TÉCNICA
                </div>
                <div className="text-xs sm:text-sm font-mono font-bold text-white truncate max-w-[220px] sm:max-w-[320px]">
                  {cert.issuer}
                </div>
              </div>
            )}
          </div>

          {/* Status claim is template-only: rendered only when the entry
              really carries one — real pipeline certificates never do. */}
          {cert.status !== undefined && (
            <div className="text-right font-mono text-[9px] sm:text-[10px] text-[#5a6673]">
              {cert.isPending ? (
                <div className="flex items-center justify-end gap-1.5 text-[#d2b57d] font-semibold">
                  <Clock className="h-3.5 w-3.5 animate-pulse" />
                  <span>EN CURSO</span>
                </div>
              ) : (
                <div className="flex items-center justify-end gap-1 text-[#91c48b] font-semibold">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>VERIFICADO</span>
                </div>
              )}
              {(cert.isPending || dateText !== undefined) && (
                <div className={cert.isPending ? "text-[#d2b57d]/80 font-medium" : "text-[#bdc8cf] font-medium"}>
                  {cert.isPending ? 'EXPEDIENTE ACTIVO' : dateText}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Certificate Body (Diploma Presentation) */}
        <div className="relative z-10 my-auto text-center space-y-2 px-2 py-1">
          <div className="font-mono text-[9px] sm:text-[10px] tracking-widest text-[#879299] uppercase">
            {cert.isPending ? 'EXPEDIENTE UNIVERSITARIO // EN CURSO' : 'CERTIFICATE OF ACHIEVEMENT'}
          </div>

          <h4
            className="font-sans text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-white line-clamp-2 px-1 leading-snug"
            title={cert.title}
          >
            {cert.title}
          </h4>

          <div className="flex items-center justify-center gap-2 text-xs sm:text-[13px] font-mono">
            <span className="text-[#5a6673]">OTORGADO A:</span>
            <span className="font-bold text-[#e1e1e1] tracking-wider">
              STARK <span className="text-[#60a7bf]">(UID: 1000)</span>
            </span>
          </div>

          {(cert.isPending || dateText !== undefined || cert.statValue !== undefined) && (
            <div className="flex items-center justify-center gap-3 text-[9px] sm:text-[10px] font-mono flex-wrap">
              {(cert.isPending || dateText !== undefined) && (
                <div>
                  <span className="text-[#5a6673]">
                    {cert.isPending ? 'ESTADO: ' : 'EXPEDIDO EL: '}
                  </span>
                  <span className={`font-semibold ${cert.isPending ? 'text-[#d2b57d]' : 'text-[#60a7bf]'}`}>
                    {cert.isPending ? 'CURSANDO (EN TRÁMITE)' : dateText}
                  </span>
                </div>
              )}
              {(cert.isPending || dateText !== undefined) && cert.statValue !== undefined && (
                <span className="text-[#5a6673]">•</span>
              )}
              {cert.statValue !== undefined && (
                <div>
                  <span className="text-[#5a6673]">DURACIÓN: </span>
                  <span className="text-[#91c48b] font-semibold">{cert.statValue}</span>
                </div>
              )}
            </div>
          )}

          {cert.subBadge && (
            <div className="text-[10px] sm:text-[11px] font-mono text-[#879299] tracking-wide">
              {cert.subBadge}
            </div>
          )}
        </div>

        {/* Certificate Bottom Security Strip */}
        <div className="relative z-10 flex items-end justify-between border-t border-[#1b1f29]/90 pt-2 font-mono text-[9px] sm:text-[10px]">
          {/* Left: Signature line & Issue Date (real date only) */}
          {(cert.isPending || dateText !== undefined) && (
            <div className="space-y-0.5">
              <div className="text-[8px] sm:text-[9px] text-[#5a6673]">
                {cert.isPending ? 'ESTADO DE EMISIÓN' : 'FECHA DE EMISIÓN'}
              </div>
              <div className="flex items-center gap-1 text-[#e1e1e1]">
                {cert.isPending ? (
                  <Clock className="h-2.5 w-2.5 text-[#d2b57d]" />
                ) : (
                  <Lock className="h-2.5 w-2.5 text-[#60a7bf]" />
                )}
                <span className={`font-mono text-[9px] font-semibold ${cert.isPending ? 'text-[#d2b57d]' : 'text-[#e1e1e1]'}`}>
                  {cert.isPending ? 'Pendiente de Titulación' : dateText}
                </span>
              </div>
            </div>
          )}

          {/* Center: Medallion Stamp */}
          <div className="flex flex-col items-center justify-center">
            <div
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border bg-[#0d1017] shadow-card"
              style={{
                borderColor: cert.isPending ? '#d2b57d' : accentColor,
                color: cert.isPending ? '#d2b57d' : accentColor,
              }}
            >
              {cert.isPending ? (
                <Clock className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
              ) : (
                <Award className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
              )}
            </div>
            <span className={`text-[8px] mt-0.5 ${cert.isPending ? 'text-[#d2b57d]' : 'text-[#5a6673]'}`}>
              {cert.isPending ? 'EXPEDIENTE ACTIVO' : 'SELLO OFICIAL'}
            </span>
          </div>

          {/* Right: Security ID — real badgeId only, never a fabricated one */}
          {cert.badgeId && (
            <div className="text-right space-y-0.5">
              <div className="text-[8px] sm:text-[9px] text-[#5a6673]">
                {cert.isPending ? 'EXPEDIENTE ACADÉMICO' : 'IDENTIFICADOR ÚNICO'}
              </div>
              <div className={`flex items-center justify-end gap-1 ${cert.isPending ? 'text-[#d2b57d]' : 'text-[#60a7bf]'}`}>
                <Fingerprint className="h-2.5 w-2.5" />
                <span className="font-semibold text-[9px]">{cert.badgeId}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full space-y-8">
      {/* Top Telemetry Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs font-mono">
        <div className="flex items-center gap-2 text-[#879299]">
          <span className="h-2 w-2 rounded-full bg-[#60a7bf]" />
          <span className="tracking-wider">
            // CREDENTIAL VAULT &amp; ACCREDITATIONS // VERIFIED CERTS
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <div className="flex items-center gap-2 rounded border border-[#1b1f29] bg-[#10141c] px-3 py-1 text-[11px]">
            <span className="text-[#879299]">[SYSTEM: SECURE]</span>
            <span className="text-[#5a6673]">&gt; VAULT // DB.08</span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-[#91c48b] font-semibold">
            <span className="h-1.5 w-1.5 rounded-full bg-[#91c48b]" />
            <span className="text-[#91c48b]">•</span>
            <span>STATUS: VERIFIED / ACTIVE</span>
          </div>
        </div>
      </div>

      {/* Title & Badges Row with blended gradient */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#e1e1e1]">
            CERTIFICATIONS
          </h1>

          <div className="flex items-center gap-2 flex-wrap font-mono">
            <div className="rounded border border-[#1b1f29] bg-[#10141c] px-2.5 py-1 text-xs text-[#60a7bf] font-medium">
              [ LATEST ACCREDITATIONS ]
            </div>

            <div className="rounded border border-[#1b1f29] bg-[#10141c] px-2.5 py-1 text-xs text-[#c4a972] font-medium">
              [ STATUS: ACTIVE_CREDENTIALS ]
            </div>
          </div>
        </div>

      </div>

      {/* Honest loading / error states (same pattern as Home / WriteupsScreen) */}
      {status === 'loading' && (
        <div className="rounded-lg border border-[#1b1f29] bg-[#10141c] shadow-card px-6 py-10 text-center">
          <p className="text-xs text-[#879299]">
            <span className="text-[#60a7bf]">&gt;</span> CARGANDO CONTENIDO DESDE /index.json ...
          </p>
        </div>
      )}

      {status === 'error' && (
        <div className="rounded-lg border border-[#d38e91]/30 bg-[#d38e91]/5 shadow-card px-6 py-10 text-center">
          <p className="text-xs text-[#d38e91]">
            <span className="text-[#60a7bf]">&gt;</span> ERROR: NO SE PUDO CARGAR EL ÍNDICE DE CONTENIDO
          </p>
          <p className="mt-2 break-words text-[11px] text-[#879299]">{loadError}</p>
        </div>
      )}

      {/* Honest empty state: the real index has no certificate entries yet. */}
      {status === 'ready' && model.totalCount === 0 && (
        <div className="rounded-xl border border-dashed border-[#242936] bg-[#10141c]/50 shadow-card p-12 text-center">
          <Award className="mx-auto h-8 w-8 text-[#5a6673] mb-3" />
          <h3 className="font-sans text-base font-semibold text-white mb-1">
            Aún no hay certificados publicados
          </h3>
          <p className="text-xs text-[#879299] max-w-md mx-auto">
            El índice de contenido real todavía no contiene certificados. Cuando se publiquen aparecerán aquí, sin datos simulados.
          </p>
        </div>
      )}

      {/* Filter Row with clean LED indicator dots (p2 U6b: rendered from the
          model — one button per real category, no hand-cloned blocks). */}
      {status === 'ready' && model.totalCount > 0 && (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-y border-[#1b1f29]/80 py-3 text-xs font-mono">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[#5a6673] font-mono text-[11px] mr-1">• FILTRO:</span>

          {model.filterCategories.map((category) => {
            const isActive = activeFilter === category.id;
            const inactive =
              'border border-[#1b1f29] bg-[#10141c] text-[#879299] hover:text-white';
            if (category.group === null) {
              return (
                <button
                  key={category.id}
                  onClick={() => setActiveFilter(category.id)}
                  className={`flex items-center gap-2 rounded px-3 py-1.5 text-xs font-semibold transition-all duration-350 ease-elegant active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd] ${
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
            const accent = CERT_FILTER_ACCENT[category.id] ?? FALLBACK_CERT_ACCENT;
            return (
              <button
                key={category.id}
                onClick={() => setActiveFilter(category.id)}
                className={`flex items-center gap-2 rounded px-3 py-1.5 text-xs transition-all duration-350 ease-elegant active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd] ${
                  isActive ? accent.active : inactive
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${accent.dot}`} />
                <span>{category.id}</span>
              </button>
            );
          })}
        </div>

        {/* Right count */}
        <div className="text-[11px] text-[#5a6673] font-mono tracking-wider">
          MOSTRANDO: <span className="text-[#bdc8cf] font-semibold">{model.filteredCount} CERTIFICADOS</span> // {model.totalCount} TOTALES
        </div>
      </div>
      )}

      {/* Grid of Imposing Certification Cards (MAXIMUM 2 CARDS WIDE) */}
      {status === 'ready' && model.totalCount > 0 && (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {filteredCerts.map((cert) => {
          const catStyle = getCategoryBadgeStyle(cert.category);
          const dateText = displayDate(cert);
          return (
            <div
              key={cert.id}
              data-reveal
              className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-[#1b1f29] bg-[#10141c] p-2.5 sm:p-3.5 shadow-card transition-all duration-450 ease-elegant hover:-translate-y-1 hover:border-[#242936] hover:bg-[#141821] hover:shadow-card-hover"
            >
              <div>
                {/* Header inside card: Category pill (without versions) & Index number */}
                <div className="mb-2 flex items-center justify-between font-mono text-xs px-1">
                  <div className="flex items-center gap-2">
                    {cert.category && (
                      <span
                        className={`rounded border ${catStyle.border} ${catStyle.bg} px-2.5 py-0.5 text-xs font-semibold tracking-wide ${catStyle.text}`}
                      >
                        {cert.category}
                      </span>
                    )}
                    {cert.isPending && (
                      <span className="flex items-center gap-1 rounded border border-[#d2b57d]/40 bg-[#d2b57d]/15 px-2 py-0.5 text-[10px] font-bold text-[#d2b57d]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#d2b57d] animate-pulse" />
                        CURSANDO // PENDIENTE
                      </span>
                    )}
                  </div>

                  <span className="text-xs text-[#5a6673] font-semibold tracking-wider">
                    {cert.number}
                  </span>
                </div>

                {/* Imposing Large Realistic Certificate Thumbnail */}
                {renderDiplomaThumbnail(cert)}

                {/* Title */}
                <div className="mb-1.5 px-1">
                  <h3 className="font-sans text-xl sm:text-2xl font-semibold tracking-tight text-white group-hover:text-[#8cc6dd] transition-colors leading-snug">
                    {cert.title}
                  </h3>
                </div>

                {/* Issue Date & Duration in hours (real fields only) */}
                {(dateText !== undefined || cert.statValue !== undefined) && (
                <div className="mb-2.5 flex items-center gap-2 text-[11px] font-mono px-1 flex-wrap">
                  {dateText !== undefined && (
                  <div className={`flex items-center gap-1.5 ${cert.isPending ? 'text-[#d2b57d]' : 'text-[#60a7bf]'}`}>
                    {cert.isPending ? (
                      <Clock className="h-3.5 w-3.5 shrink-0 animate-pulse" />
                    ) : (
                      <Calendar className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span className="text-[#5a6673]">{cert.isPending ? 'ESTADO:' : 'EMISIÓN:'}</span>
                    <span className={`font-medium ${cert.isPending ? 'text-[#d2b57d]' : 'text-[#e1e1e1]'}`}>
                      {dateText}
                    </span>
                  </div>
                  )}
                  {dateText !== undefined && cert.statValue !== undefined && <span className="text-[#5a6673]">•</span>}
                  {cert.statValue !== undefined && (
                  <div className="flex items-center gap-1 text-[#91c48b] font-medium">
                    <span className="text-[#5a6673]">DURACIÓN:</span>
                    <span>{cert.statValue}</span>
                  </div>
                  )}
                </div>
                )}

                {/* Description */}
                {cert.description && (
                  <p className="mb-3 text-xs leading-relaxed text-[#879299] px-1">
                    {cert.description}
                  </p>
                )}

                {/* Tags */}
                {cert.tags && cert.tags.length > 0 && (
                <div className="mb-3.5 flex flex-wrap gap-1.5 px-1">
                  {cert.tags.map((tag, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-1.5 rounded border border-[#1b1f29] bg-[#0d1017] px-2 py-0.5 text-[11px] font-mono text-[#bdc8cf]"
                    >
                      <span className="text-[#60a7bf]">•</span>
                      <span>{tag}</span>
                    </div>
                  ))}
                </div>
                )}
              </div>

              {/* Action Link: VER CREDENCIAL — rendered only when a real PDF exists */}
              {isSafeUrl(cert.pdfUrl) && (
              <a
                href={cert.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`group/btn mt-auto flex w-full items-center justify-center gap-2 rounded-lg border py-2.5 text-xs font-mono font-semibold transition-all duration-350 ease-elegant active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd] ${
                  cert.isPending
                    ? 'border-[#d2b57d]/40 bg-[#0d1017] text-[#d2b57d] hover:border-[#d2b57d] hover:bg-[#141821] hover:shadow-card-hover'
                    : 'border-[#242936] bg-[#0d1017] text-[#bdc8cf] hover:border-[#60a7bf] hover:bg-[#10141c] hover:text-[#8cc6dd]'
                }`}
              >
                <span>{cert.isPending ? 'VER EXPEDIENTE ACADÉMICO (EN CURSO)' : 'VER CREDENCIAL'}</span>
                <ExternalLink className={`h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 ${cert.isPending ? 'text-[#d2b57d]' : 'text-[#60a7bf]'}`} />
              </a>
              )}
            </div>
          );
        })}
      </div>
      )}

      {/* Certificate Lightbox — portaled to document.body so the fixed
          overlay covers the whole viewport (mirrors MarkdownRenderer's zoom
          pattern). Shows the high-resolution original (`imageHires`) with the
          cover (`image`) as fallback; no new CSS — motion-modal-in reused. */}
      {zoomedImage &&
        createPortal(
          <div
            onClick={() => setZoomedImage(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md motion-modal-in"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] max-w-5xl rounded-lg border border-[#60a7bf]/40 bg-[#0d1017] p-4 shadow-elevated"
            >
              <div className="flex justify-end border-b border-[#1b1f29] pb-3 mb-3">
                <button
                  onClick={() => setZoomedImage(null)}
                  aria-label="Cerrar imagen ampliada"
                  className="rounded border border-[#242936] bg-[#161a24] px-2 py-1 font-mono text-[11px] text-[#879299] hover:text-white transition-all duration-350 ease-elegant active:scale-[0.98] active:duration-200 focus-visible:ring-1 focus-visible:ring-[#8cc6dd]"
                >
                  CERRAR [ESC]
                </button>
              </div>
              <img
                src={zoomedImage.src}
                alt={zoomedImage.alt}
                loading="lazy"
                className="max-h-[78vh] w-full rounded object-contain"
              />
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
