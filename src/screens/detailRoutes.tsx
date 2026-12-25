import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  fetchIndex,
  fetchProject,
  fetchProjectDocByPath,
  fetchWriteupDocByPath,
  getProjects,
} from '../../lib/content';
import { isSafeUrl } from '../../lib/url-safety.js';
import { toUiProject, toUiWriteup } from '../lib/contentAdapter';
import { ProjectPage } from '../components/ProjectPage';
import { WriteupPage } from '../components/WriteupPage';
import type { ProjectViewSource, Writeup } from '../types';
import type { ContentDoc, ContentIndexItem, WriteupContent, WriteupIndexItem } from '../../types';
import { projectDetailPath, writeupDetailPath } from '../lib/paths';
import { useContentQuery } from '../lib/useContentQuery';
import { useI18n } from '../app/i18n';
import type { Language } from '../lib/i18n';
import { localizeText } from '../lib/localize';

export interface AdjacentLink {
  title: string;
  titleEn?: string;
  path: string;
}

export interface ResolvedWriteupDetail {
  entry: WriteupIndexItem;
  doc: WriteupContent;
  isLocalizedDoc?: boolean;
  prev?: AdjacentLink;
  next?: AdjacentLink;
}

export interface ResolvedProjectDetail {
  entry: ContentIndexItem;
  doc: ContentDoc;
  position: number;
  isLocalizedDoc?: boolean;
  prev?: AdjacentLink;
  next?: AdjacentLink;
}

export const resolveWriteupDetail = async (
  platformId: string,
  slug: string,
  lang: Language = 'es'
): Promise<ResolvedWriteupDetail | null> => {
  const index = await fetchIndex();
  const idx = index.findIndex(
    (item) =>
      item.platform.toLowerCase() === platformId.toLowerCase() &&
      item.slug.toLowerCase() === slug.toLowerCase()
  );
  if (idx === -1) return null;
  const entry = index[idx];

  let doc: WriteupContent | null = null;
  let isLocalizedDoc = false;
  if (lang === 'en' && entry.pathEn && isSafeUrl(entry.pathEn)) {
    doc = await fetchWriteupDocByPath(entry.pathEn, slug, platformId);
    if (doc) isLocalizedDoc = true;
  }
  if (!doc) {
    doc = await fetchWriteupDocByPath(entry.path, slug, platformId);
  }
  if (!doc) return null;

  const prevItem = idx > 0 ? index[idx - 1] : undefined;
  const nextItem = idx < index.length - 1 ? index[idx + 1] : undefined;

  return {
    entry,
    doc,
    ...(isLocalizedDoc ? { isLocalizedDoc: true } : {}),
    prev: prevItem
      ? {
          title: prevItem.title,
          ...(prevItem.title_en !== undefined ? { titleEn: prevItem.title_en } : {}),
          path: writeupDetailPath(prevItem.platform, prevItem.slug),
        }
      : undefined,
    next: nextItem
      ? {
          title: nextItem.title,
          ...(nextItem.title_en !== undefined ? { titleEn: nextItem.title_en } : {}),
          path: writeupDetailPath(nextItem.platform, nextItem.slug),
        }
      : undefined,
  };
};

export const resolveProjectDetail = async (
  slug: string,
  lang: Language = 'es'
): Promise<ResolvedProjectDetail | null> => {
  const projects = await getProjects();
  const idx = projects.findIndex((item) => item.slug === slug);
  if (idx === -1) return null;
  const entry = projects[idx];

  let doc: ContentDoc | null = null;
  let isLocalizedDoc = false;
  if (lang === 'en' && entry.pathEn && isSafeUrl(entry.pathEn)) {
    doc = await fetchProjectDocByPath(entry.pathEn, slug);
    if (doc) isLocalizedDoc = true;
  }
  if (!doc) {
    doc = await fetchProject(slug);
  }
  if (!doc) return null;

  const prevItem = idx > 0 ? projects[idx - 1] : undefined;
  const nextItem = idx < projects.length - 1 ? projects[idx + 1] : undefined;

  return {
    entry,
    doc,
    position: idx + 1,
    ...(isLocalizedDoc ? { isLocalizedDoc: true } : {}),
    prev: prevItem
      ? {
          title: prevItem.title,
          ...(prevItem.title_en !== undefined ? { titleEn: prevItem.title_en } : {}),
          path: projectDetailPath(prevItem.slug),
        }
      : undefined,
    next: nextItem
      ? {
          title: nextItem.title,
          ...(nextItem.title_en !== undefined ? { titleEn: nextItem.title_en } : {}),
          path: projectDetailPath(nextItem.slug),
        }
      : undefined,
  };
};

const StatePanel: React.FC<{ children: React.ReactNode; tone?: 'default' | 'error' | 'pending' }> = ({
  children,
  tone = 'default',
}) => {
  const toneClass =
    tone === 'error'
      ? 'border-[#C87F84]/35 bg-[#C87F84]/10'
      : tone === 'pending'
      ? 'border-[#C8A96A]/35 bg-[#C8A96A]/10'
      : 'border-[#232A36]/55 matte-aluminum';
  return (
    <main className="flex-1">
      <div className="max-w-[1120px] mx-auto px-4 md:px-6 pt-10 pb-16">
        <div className={`rounded-[8px] border px-6 py-10 text-center ${toneClass}`}>
          {children}
        </div>
      </div>
    </main>
  );
};

export const DetailLoading: React.FC<{ requestedPath: string }> = ({ requestedPath }) => {
  const { ui } = useI18n();
  return (
    <StatePanel>
      <p className="font-mono text-[12px] crisp-body">
        <span className="text-[#60A7BF]">&gt;</span> {ui.status.loadingPipeline}
      </p>
      <p className="mt-2 break-all font-mono text-[11px] crisp-meta">{requestedPath}</p>
    </StatePanel>
  );
};

export const DetailMissing: React.FC<{
  kind: string;
  identifier: string;
  backTo: string;
  backLabel: string;
}> = ({ kind, identifier, backTo, backLabel }) => {
  const { ui } = useI18n();
  return (
    <StatePanel>
      <p className="font-mono text-[14px] font-semibold tracking-wider text-[#EAECEF]">
        {kind} {ui.status.notFoundKind}
      </p>
      <p className="mt-2 break-all font-mono text-[12px] crisp-meta">
        <span className="text-[#C87F84]">&gt;</span> {identifier} {ui.status.notFoundInPipeline}
      </p>
      <Link
        to={backTo}
        className="mt-6 inline-flex items-center gap-2 rounded-[6px] border border-[#232A36] bg-[#1A202B] px-4 py-2 font-mono text-[12px] font-medium text-[#EAECEF] transition-colors duration-[120ms] ease-out hover:border-[#60A7BF]/50 hover:text-[#60A7BF]"
      >
        <span>←</span>
        <span>
          {ui.status.backTo} {backLabel}
        </span>
      </Link>
    </StatePanel>
  );
};

export const DetailProblem: React.FC<{ message: string; backTo: string; backLabel: string }> = ({
  message,
  backTo,
  backLabel,
}) => {
  const { ui } = useI18n();
  return (
    <StatePanel tone="error">
      <p className="font-mono text-[12px] text-[#C87F84]">
        <span className="text-[#60A7BF]">&gt;</span> {ui.status.errorContent}
      </p>
      <p className="mt-2 break-words text-[11px] font-mono crisp-meta">{message}</p>
      <Link
        to={backTo}
        className="mt-6 inline-flex items-center gap-2 rounded-[6px] border border-[#232A36] bg-[#1A202B] px-4 py-2 font-mono text-[12px] font-medium text-[#EAECEF] transition-colors duration-[120ms] ease-out hover:border-[#60A7BF]/50 hover:text-[#60A7BF]"
      >
        <span>←</span>
        <span>
          {ui.status.backTo} {backLabel}
        </span>
      </Link>
    </StatePanel>
  );
};

export interface ContenidoPendienteProps {
  kind: 'WRITEUP' | 'PROYECTO';
  requestedPath: string;
  title?: string;
  platformName?: string;
  date?: string;
  tags?: string[];
  summary?: string;
  backTo: string;
  backLabel: string;
}

export const ContenidoPendiente: React.FC<ContenidoPendienteProps> = ({
  requestedPath,
  title,
  platformName,
  date,
  tags,
  summary,
  backTo,
  backLabel,
}) => {
  const { ui } = useI18n();
  return (
    <StatePanel tone="pending">
      <p className="font-mono text-[14px] font-semibold tracking-wider text-[#C8A96A]">
        {ui.status.unavailableTitle}
      </p>
      <p className="mx-auto mt-3 max-w-2xl font-mono text-[12px] leading-relaxed crisp-body">
        <span className="text-[#60A7BF]">&gt;</span> {ui.status.unavailableBody}
      </p>
      <div className="mx-auto mt-6 max-w-2xl space-y-2 text-left">
        {title !== undefined && (
          <p className="font-mono text-[12px] crisp-title">
            <span className="crisp-meta">{ui.status.fieldTitle}</span> {title}
          </p>
        )}
        {platformName !== undefined && (
          <p className="font-mono text-[12px] crisp-title">
            <span className="crisp-meta">{ui.status.fieldPlatform}</span> {platformName}
          </p>
        )}
        {date !== undefined && (
          <p className="font-mono text-[12px] crisp-title">
            <span className="crisp-meta">{ui.status.fieldDate}</span> {date}
          </p>
        )}
        {summary !== undefined && (
          <p className="font-mono text-[12px] crisp-title">
            <span className="crisp-meta">{ui.status.fieldSummary}</span> {summary}
          </p>
        )}
        {tags !== undefined && tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="font-mono text-[11px] crisp-meta">{ui.status.fieldTags}</span>
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-[6px] border border-[#232A36] bg-[#1A202B] px-2.5 py-1 text-[11px] font-mono crisp-body"
              >
                {tag.replace(/^#/, '')}
              </span>
            ))}
          </div>
        )}
        <p className="break-all font-mono text-[11px] crisp-meta">{requestedPath}</p>
      </div>
      <Link
        to={backTo}
        className="mt-6 inline-flex items-center gap-2 rounded-[6px] border border-[#232A36] bg-[#1A202B] px-4 py-2 font-mono text-[12px] font-medium text-[#EAECEF] transition-colors duration-[120ms] ease-out hover:border-[#60A7BF]/50 hover:text-[#60A7BF]"
      >
        <span>←</span>
        <span>
          {ui.status.backTo} {backLabel}
        </span>
      </Link>
    </StatePanel>
  );
};

class DetailErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state: { hasError: boolean } = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: unknown): void {
    console.error('Detail viewer failed to render with real pipeline data:', error);
  }

  render(): React.ReactNode {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export const WriteupDetailRoute: React.FC = () => {
  const { platformId = '', slug = '' } = useParams();
  const navigate = useNavigate();
  const { lang, ui } = useI18n();
  const requestedPath = writeupDetailPath(platformId, slug);

  const {
    data: detail,
    status: queryStatus,
    error: errorMessage,
  } = useContentQuery(
    () => resolveWriteupDetail(platformId, slug, lang),
    [platformId, slug, lang]
  );
  const status =
    queryStatus === 'error'
      ? 'error'
      : queryStatus === 'loading'
      ? 'loading'
      : detail === null
      ? 'missing'
      : 'ready';

  if (status === 'loading') return <DetailLoading requestedPath={requestedPath} />;
  if (status === 'error') {
    return (
      <DetailProblem message={errorMessage} backTo="/writeups" backLabel={ui.nav.writeups} />
    );
  }
  if (status === 'missing' || detail === null) {
    return (
      <DetailMissing
        kind="Writeup"
        identifier={`${platformId}/${slug}`}
        backTo="/writeups"
        backLabel={ui.nav.writeups}
      />
    );
  }

  const writeup: Writeup = {
    ...toUiWriteup(detail.entry),
    ...(detail.isLocalizedDoc && detail.doc.title.trim() !== '' ? { titleEn: detail.doc.title } : {}),
    ...(detail.isLocalizedDoc && detail.doc.description?.trim()
      ? { summaryEn: detail.doc.description }
      : {}),
    markdownContent: detail.doc.content,
  };

  return (
    <DetailErrorBoundary
      fallback={
        <DetailProblem
          message={ui.status.renderFallbackWriteup}
          backTo="/writeups"
          backLabel={ui.nav.writeups}
        />
      }
    >
      <WriteupPage
        writeup={writeup}
        level={detail.entry.level}
        prevLink={
          detail.prev
            ? {
                title: localizeText(detail.prev.title, detail.prev.titleEn, lang),
                path: detail.prev.path,
              }
            : undefined
        }
        nextLink={
          detail.next
            ? {
                title: localizeText(detail.next.title, detail.next.titleEn, lang),
                path: detail.next.path,
              }
            : undefined
        }
        onNavigate={(path) => navigate(path)}
        onBack={() => navigate('/writeups')}
      />
    </DetailErrorBoundary>
  );
};

export const ProjectDetailRoute: React.FC = () => {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const { lang, ui } = useI18n();
  const requestedPath = projectDetailPath(slug);

  const {
    data: detail,
    status: queryStatus,
    error: errorMessage,
  } = useContentQuery(() => resolveProjectDetail(slug, lang), [slug, lang]);
  const status =
    queryStatus === 'error'
      ? 'error'
      : queryStatus === 'loading'
      ? 'loading'
      : detail === null
      ? 'missing'
      : 'ready';

  if (status === 'loading') return <DetailLoading requestedPath={requestedPath} />;
  if (status === 'error') {
    return (
      <DetailProblem message={errorMessage} backTo="/projects" backLabel={ui.nav.projects} />
    );
  }
  if (status === 'missing' || detail === null) {
    return (
      <DetailMissing
        kind={ui.nav.projects}
        identifier={slug}
        backTo="/projects"
        backLabel={ui.nav.projects}
      />
    );
  }

  const project: ProjectViewSource = {
    ...toUiProject(detail.entry, detail.position),
    ...(detail.isLocalizedDoc && detail.doc.title.trim() !== '' ? { titleEn: detail.doc.title } : {}),
    ...(detail.isLocalizedDoc && detail.doc.description?.trim()
      ? { descriptionEn: detail.doc.description }
      : {}),
    ...(detail.entry.group !== undefined ? { group: detail.entry.group } : {}),
    readme: detail.doc.content,
  };

  const pendingFallback = (
    <ContenidoPendiente
      kind="PROYECTO"
      requestedPath={requestedPath}
      title={detail.entry.title}
      date={detail.entry.date}
      tags={detail.entry.tags}
      summary={detail.entry.description}
      backTo="/projects"
      backLabel={ui.nav.projects}
    />
  );

  return (
    <DetailErrorBoundary fallback={pendingFallback}>
      <ProjectPage
        project={project}
        prevLink={
          detail.prev
            ? {
                title: localizeText(detail.prev.title, detail.prev.titleEn, lang),
                path: detail.prev.path,
              }
            : undefined
        }
        nextLink={
          detail.next
            ? {
                title: localizeText(detail.next.title, detail.next.titleEn, lang),
                path: detail.next.path,
              }
            : undefined
        }
        onNavigate={(path) => navigate(path)}
        onBack={() => navigate('/projects')}
      />
    </DetailErrorBoundary>
  );
};
