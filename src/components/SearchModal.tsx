import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { fetchIndex, getCertificates, getProjects } from '../../lib/content';
import type { ContentIndexItem, WriteupIndexItem } from '../../types';
import { useI18n } from '../app/i18n';
import { localizeText } from '../lib/localize';
import { projectDetailPath, writeupDetailPath } from '../lib/paths';
import { platformDisplayName } from '../lib/writeupView';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

interface SearchHit {
  id: string;
  group: 'writeups' | 'projects' | 'certifications';
  title: string;
  meta: string;
  path: string;
}

interface LoadedCatalog {
  writeups: WriteupIndexItem[];
  projects: ContentIndexItem[];
  certificates: ContentIndexItem[];
}

export const SearchModal: React.FC<SearchModalProps> = ({ open, onClose }) => {
  const { lang, ui } = useI18n();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [catalog, setCatalog] = useState<LoadedCatalog | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);

    let active = true;
    if (!catalog) {
      Promise.all([fetchIndex(), getProjects(), getCertificates()])
        .then(([writeups, projects, certificates]) => {
          if (active) setCatalog({ writeups, projects, certificates });
        })
        .catch(() => {
          // Keep empty state gracefully if index fetch fails.
        });
    }

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [open, catalog]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo<SearchHit[]>(() => {
    if (!catalog) return [];
    const q = query.trim().toLowerCase();
    const hits: SearchHit[] = [];

    for (const w of catalog.writeups) {
      const platform = platformDisplayName(w.platform);
      const title = localizeText(w.title, w.title_en, lang);
      const hay = `${w.title} ${w.title_en ?? ''} ${w.slug} ${platform} ${w.level ?? ''} ${(w.tags ?? []).join(' ')} ${w.description ?? ''} ${w.description_en ?? ''}`.toLowerCase();
      if (!q || hay.includes(q)) {
        hits.push({
          id: `w-${w.platform}-${w.slug}`,
          group: 'writeups',
          title,
          meta: [platform, w.level].filter(Boolean).join(' · '),
          path: w.platform ? writeupDetailPath(w.platform, w.slug) : '/writeups',
        });
      }
    }

    for (const p of catalog.projects) {
      const grp = p.group ?? '';
      const grpLabel = grp ? (ui.projects.categories[grp] ?? grp) : '';
      const title = localizeText(p.title, p.title_en, lang);
      const hay = `${p.title} ${p.title_en ?? ''} ${p.slug} ${grp} ${grpLabel} ${(p.tags ?? []).join(' ')} ${p.description ?? ''} ${p.description_en ?? ''}`.toLowerCase();
      if (!q || hay.includes(q)) {
        hits.push({
          id: `p-${p.slug}`,
          group: 'projects',
          title,
          meta: [grpLabel, p.date].filter(Boolean).join(' · '),
          path: projectDetailPath(p.slug),
        });
      }
    }

    for (const c of catalog.certificates) {
      const grp = c.group ?? '';
      const grpLabel = grp ? (ui.certs.categories[grp] ?? grp) : '';
      const title = localizeText(c.title, c.title_en, lang);
      const hay = `${c.title} ${c.title_en ?? ''} ${c.slug} ${grp} ${grpLabel} ${(c.tags ?? []).join(' ')} ${c.description ?? ''} ${c.description_en ?? ''}`.toLowerCase();
      if (!q || hay.includes(q)) {
        hits.push({
          id: `c-${c.slug}`,
          group: 'certifications',
          title,
          meta: [grpLabel, c.date].filter(Boolean).join(' · '),
          path: '/certifications',
        });
      }
    }

    return hits.slice(0, 9);
  }, [catalog, query, lang, ui.projects.categories, ui.certs.categories]);

  if (!open) return null;

  const handleOpenHit = (hit: SearchHit) => {
    navigate(hit.path);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ui.search.title}
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-[#0C0F14]/80 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl border border-[#232A36] rounded-[12px] overflow-hidden matte-aluminum shadow-[0_18px_46px_-16px_rgba(0,0,0,0.6)]">
        <div className="flex items-center gap-3 px-4 py-3.5 bg-[#13171F] border-b border-[#232A36]">
          <Search className="w-4 h-4 crisp-meta shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && results.length > 0) {
                e.preventDefault();
                handleOpenHit(results[0]);
              }
            }}
            placeholder={ui.search.placeholder}
            className="flex-1 bg-transparent border-0 p-0 text-[14px] crisp-title placeholder:text-[#778191] focus:outline-none focus:ring-0"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.search.closeAria}
            className="inline-flex items-center justify-center w-7 h-7 rounded-[6px] crisp-meta crisp-hover hover:bg-[#1A202B] transition-colors duration-[120ms] ease-out cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[360px] overflow-y-auto p-2 terminal-scrollbar">
          {results.length === 0 ? (
            <p className="py-10 text-center text-[13px] crisp-meta">{ui.search.empty}</p>
          ) : (
            <ul className="flex flex-col gap-0.5">
              {results.map((hit) => (
                <li key={hit.id}>
                  <button
                    type="button"
                    onClick={() => handleOpenHit(hit)}
                    className="w-full text-left px-3 py-2.5 rounded-[6px] flex items-center justify-between gap-3 hover:bg-[#1A202B] group transition-colors duration-[120ms] ease-out cursor-pointer"
                  >
                    <div className="min-w-0 flex flex-col gap-0.5">
                      <span className="text-[14px] font-medium crisp-title group-hover:text-[#60A7BF] truncate transition-colors duration-[120ms] ease-out">
                        {hit.title}
                      </span>
                      <span className="font-mono text-[12px] crisp-meta truncate">
                        {ui.search.sections[hit.group]}
                        {hit.meta ? ` · ${hit.meta}` : ''}
                      </span>
                    </div>
                    <ArrowRight
                      className="w-4 h-4 crisp-meta group-hover:text-[#60A7BF] shrink-0 transition-colors duration-[120ms] ease-out"
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-[#232A36] bg-[#13171F] flex items-center justify-between font-mono text-[11px] crisp-meta">
          <span>{ui.search.hint}</span>
          <span className="tabular-nums">{results.length}</span>
        </div>
      </div>
    </div>
  );
};
