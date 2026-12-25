import { parseFrontmatter } from './frontmatter.js';
import { CERTIFICATE_GROUPS, PROJECT_GROUPS, indexEntryProblems } from './content-kinds.js';
import {
  CertificateDoc,
  ContentDoc,
  ContentIndexItem,
  ContentKind,
  Frontmatter,
  GroupStats,
  WriteupIndexItem,
  WriteupContent,
  PlatformStats,
} from '../types';

// Infrastructure failure while loading one markdown document (network error,
// timeout, unreadable body). Thrown instead of resolving null so a deployment
// failure never masquerades as an honest "this document does not exist" — the
// routes show their error state instead of a fake NOT FOUND (p1-reliability S1).
export class ContentDocError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message);
    this.name = 'ContentDocError';
    if (options !== undefined && options.cause !== undefined) {
      (this as Error & { cause?: unknown }).cause = options.cause;
    }
  }
}

const INDEX_URL = '/index.json';

// Default bound for every content fetch (p1-reliability S2): a hung request
// aborts and rejects instead of leaving every screen in `loading` forever.
export const DEFAULT_FETCH_TIMEOUT_MS = 10_000;

// fetch() with a hard timeout. The AbortSignal is handed to the underlying
// fetch so the connection is really released; on timeout the rejection message
// names the timeout (callers convert it into their honest error type).
export const fetchWithTimeout = async (
  resource: string,
  options: RequestInit = {},
  timeoutMs: number = DEFAULT_FETCH_TIMEOUT_MS
): Promise<Response> => {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort(new DOMException(`Request timed out after ${timeoutMs}ms`, 'TimeoutError'));
  }, timeoutMs);
  try {
    return await fetch(resource, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
};

// Actionable hint kept verbatim from the old console-only path: without a
// generated index the fix is always to run the generator.
const INDEX_HINT = "Did you run 'node scripts/generate-index.js'?";

// Infrastructure failure while loading the generated content index (missing or
// unreadable public/index.json). Thrown instead of resolving [] so callers can
// tell a broken deployment apart from "this kind legitimately has no entries"
// (R3-index-kind-silent-empty).
export class ContentIndexError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message);
    this.name = 'ContentIndexError';
    if (options !== undefined && options.cause !== undefined) {
      (this as Error & { cause?: unknown }).cause = options.cause;
    }
  }
}

// Raw fetch of the generated index (every content kind, exactly as generated).
// REJECTS with ContentIndexError when the response is not ok, the body cannot
// be parsed, or the request itself fails — never a silent [].
const fetchRawIndex = async (): Promise<ContentIndexItem[]> => {
  let response: Response;
  try {
    response = await fetchWithTimeout(INDEX_URL);
  } catch (error) {
    throw new ContentIndexError(
      `Failed to fetch content index: ${error instanceof Error ? error.message : String(error)}. ${INDEX_HINT}`,
      { cause: error }
    );
  }
  if (!response.ok) {
    throw new ContentIndexError(`Index not found. ${INDEX_HINT}`);
  }
  let data: unknown;
  try {
    data = await response.json();
  } catch (error) {
    throw new ContentIndexError(
      `Failed to parse content index: ${error instanceof Error ? error.message : String(error)}. ${INDEX_HINT}`,
      { cause: error }
    );
  }

  // JSON válido no implica índice válido: si no es array, un cast mentiría y
  // el filtro de abajo revienta con un TypeError sin el hint. Fallamos acá,
  // con el mismo error tipado (R3-001).
  if (!Array.isArray(data)) {
    throw new ContentIndexError(
      `Invalid content index: expected an array, got ${typeof data}. ${INDEX_HINT}`,
      { cause: data }
    );
  }

  // Un array JSON válido tampoco implica entradas válidas: sin validar la forma
  // de cada entry, un index corrupto pasa el cast y degrada en silencio a "no
  // content" (o revienta con un TypeError pelado en getPlatforms sobre
  // item.platform). Fallamos acá nombrando la entrada ofensora y el problema
  // (R3-array-entry-shape-unvalidated). El vocabulario vive en
  // lib/content-kinds.js; acá solo se arma el error con el hint accionable.
  data.forEach((entry, index) => {
    const problems = indexEntryProblems(entry);
    if (problems.length > 0) {
      throw new ContentIndexError(
        `Invalid content index entry ${index}: ${problems.join('; ')}. ${INDEX_HINT}`,
        { cause: entry }
      );
    }
  });

  return data as ContentIndexItem[];
};

// Raw accessor: every index entry of one content kind, in index order.
// Rejects with ContentIndexError on infrastructure failure (R3-index-kind-silent-empty).
export const fetchIndexByKind = async (kind: ContentKind): Promise<ContentIndexItem[]> => {
  const index = await fetchRawIndex();
  return index.filter((item) => item.kind === kind);
};

// Fetch the writeup index — and ONLY writeups.
//
// Phase 1 contract: public/index.json carries all three content kinds, but the
// untouched UI (Directory, Home, Machines) calls this function directly and
// renders the result as machines. Returning projects/certificates here would
// list them as machines, so this intentionally stays writeup-only. Use
// fetchIndexByKind()/getProjects()/getCertificates() for the other kinds.
export const fetchIndex = async (): Promise<WriteupIndexItem[]> => {
  // Writeup entries are guaranteed title/date/platform by the generator,
  // hence the narrowing cast on top of the raw accessor.
  return (await fetchIndexByKind('writeup')) as WriteupIndexItem[];
};

// All project entries (flat kind: /projects/<slug>.md, no platform level),
// optionally filtered to exactly one project group.
//
// Fail-loud: a `group` outside PROJECT_GROUPS rejects with an Error naming the
// offending value and every valid option (same wording family as
// assertValidGroup), so a caller typo never looks like "this group is empty".
// Passing undefined / omitting the argument is not a group: it returns all
// projects (R3-unknown-group-silent-empty).
export const getProjects = async (group?: string): Promise<ContentIndexItem[]> => {
  // Widened for the membership check: `group` is arbitrary caller input and
  // the tuple-typed array is the closed vocabulary it is validated against
  // (p2 U6 — the type-level union lives in src/types/kinds.ts).
  if (group !== undefined && !(PROJECT_GROUPS as readonly string[]).includes(group)) {
    const listed = PROJECT_GROUPS.map((entry) => JSON.stringify(entry)).join(', ');
    throw new Error(
      `Invalid project group: expected one of ${listed}, got ${JSON.stringify(group)}.`
    );
  }
  const projects = await fetchIndexByKind('project');
  return group === undefined ? projects : projects.filter((item) => item.group === group);
};

// Group stats of one content kind, in the kind's canonical group order and
// INCLUDING groups with count 0: the frontend renders one stable section per
// canonical group regardless of which groups currently hold content.
const groupStats = async (
  kind: ContentKind,
  canonicalGroups: readonly string[]
): Promise<GroupStats[]> => {
  const items = await fetchIndexByKind(kind);
  return canonicalGroups.map((id) => ({
    id,
    count: items.filter((item) => item.group === id).length,
  }));
};

// All project groups in PROJECT_GROUPS canonical order, with counts.
export const getProjectGroups = async (): Promise<GroupStats[]> =>
  groupStats('project', PROJECT_GROUPS);

// All certificate groups in CERTIFICATE_GROUPS canonical order, with counts.
export const getCertificateGroups = async (): Promise<GroupStats[]> =>
  groupStats('certificate', CERTIFICATE_GROUPS);

// Canonical certificate ordering (R3-order-fallback-unproved): real integer
// orders ascending; an entry with no `order` sorts after every ordered entry;
// ties keep input order. The no-order fallback is UNREACHABLE for validated
// indexes — the entry-shape validator requires `order` on certificates — kept
// as defense and pinned directly on this helper by its tests.
export const sortCertificatesByOrder = (certificates: ContentIndexItem[]): ContentIndexItem[] =>
  [...certificates].sort((a, b) => {
    if (a.order === undefined) return b.order === undefined ? 0 : 1;
    if (b.order === undefined) return -1;
    return a.order - b.order;
  });

// All certificate entries, sorted ascending by `order` (the display order).
export const getCertificates = async (): Promise<ContentIndexItem[]> =>
  sortCertificatesByOrder(await fetchIndexByKind('certificate'));

// Get list of platforms from the index
export const getPlatforms = async (): Promise<PlatformStats[]> => {
  const index = await fetchIndex();
  const platforms: Record<string, number> = {};

  index.forEach(item => {
    const p = item.platform.toLowerCase();
    platforms[p] = (platforms[p] || 0) + 1;
  });

  return Object.entries(platforms).map(([name, count]) => ({
    id: name,
    name: name, // Capitalization could be improved here or in CSS
    count
  }));
};

// Get machines for a specific platform
export const getMachinesByPlatform = async (platformId: string): Promise<WriteupIndexItem[]> => {
  const index = await fetchIndex();
  return index.filter(item => item.platform.toLowerCase() === platformId.toLowerCase());
};

// The shared "most recent first" rule (home-featured-projects), used by
// getRecentWriteups and the Home featured projects so the two cannot drift:
//   - sorted by `date` descending (parseable dates only);
//   - an entry with a missing or unparseable `date` sorts AFTER every dated
//     entry — its date is NEVER invented;
//   - STABLE tie-break: entries whose dates tie keep their input order (the
//     index order), so "the N most recent" is deterministic even when every
//     entry shares one date;
//   - returns a NEW array (the input is never mutated), sliced to `limit`;
//   - `limit <= 0` → [].
export const mostRecentByDate = <T extends { readonly date?: string }>(
  items: readonly T[],
  limit: number
): T[] => {
  if (limit <= 0) return [];
  const timeOf = (item: T): number => (item.date === undefined ? NaN : Date.parse(item.date));
  return [...items]
    .sort((a, b) => {
      const timeA = timeOf(a);
      const timeB = timeOf(b);
      const datedA = !Number.isNaN(timeA);
      const datedB = !Number.isNaN(timeB);
      if (!datedA) return datedB ? 1 : 0;
      if (!datedB) return -1;
      return timeB - timeA; // ties → 0 → Array#sort keeps input order (stable)
    })
    .slice(0, limit);
};

// Get the N most recent writeups regardless of platform
export const getRecentWriteups = async (limit: number = 3): Promise<WriteupIndexItem[]> => {
  // Ensure sorting by date descending just in case index.json isn't perfectly sorted
  return mostRecentByDate(await fetchIndex(), limit);
};

// Shared loader for one markdown document: fetch, parse the frontmatter with the
// shared implementation (lib/frontmatter.js) and guarantee `slug`, `content` and
// `title` on every path. Used by fetchWriteup, fetchProject and fetchCertificate
// so the three fetchers cannot drift apart.
//
// Date policy deliberately lives in the fetchers, not here (R3-cert-date-fabricated):
// `date` is REQUIRED for writeups and projects, so those fetchers keep the
// today fallback (unreachable for validated content, pinned by tests); it is
// OPTIONAL for certificates, so fetchCertificate must never invent one.
//
// The title -> slug fallback STAYS for every kind, certificates included:
// `title` is required for all three kinds, so the fallback is unreachable for
// validated content and cannot fabricate user-supplied metadata the way a date
// could. It keeps the shared loader uniform and `title: string` honest (a value
// derived from the user-supplied slug always exists).
async function fetchMarkdownDoc(
  filePath: string,
  slug: string,
  label: string
): Promise<CertificateDoc | null> {
  let response: Response;
  try {
    response = await fetchWithTimeout(filePath);
  } catch (error) {
    // Network failure or timeout: an infrastructure problem, never a 404.
    throw new ContentDocError(
      `Failed to fetch ${label} ${filePath}: ${error instanceof Error ? error.message : String(error)}.`,
      { cause: error }
    );
  }
  // A not-ok response is the honest "this document is not in the pipeline"
  // answer (the index, not this fetch, is the authority on existence).
  if (!response.ok) return null;

  let text: string;
  try {
    text = await response.text();
  } catch (error) {
    throw new ContentDocError(
      `Failed to read ${label} ${filePath}: ${error instanceof Error ? error.message : String(error)}.`,
      { cause: error }
    );
  }

  const { data, content } = parseFrontmatter<Partial<Frontmatter>>(text);

  return {
    // El spread va primero: lo que el frontmatter aporte llena el resto,
    // pero slug y content se declaran después para que una clave `slug:` o
    // `content:` escrita en el YAML no pueda pisar el id ni el cuerpo real.
    ...data,
    slug,
    content,
    // `title` is required for every kind: falling back to the slug can never
    // fabricate metadata on validated content (see the note above).
    title: data.title ?? slug,
    // `date` is NOT set here: present frontmatter dates arrive via ...data;
    // absent ones stay absent and the dated fetchers apply their fallback.
  };
}

// Today's date (UTC, YYYY-MM-DD): the documented fallback for the `date` field
// the writeup/project kinds require and validated content always supplies.
const today = (): string => new Date().toISOString().split('T')[0];

// ADDITIVE (writeup-detail-casing): fetch one writeup document through the
// CANONICAL path of a matched index entry (WriteupIndexItem.path), so URL
// casing never drives the file lookup — /writeups/HackMyVM/Influencer serves
// the real /writeups/hackmyvm/influencer.md. Same contract as fetchWriteup
// (requested platform wins over frontmatter, date falls back to today), just
// with the fetch path supplied by the caller instead of URL-derived.
export const fetchWriteupDocByPath = async (
  filePath: string,
  slug: string,
  platform: string
): Promise<WriteupContent | null> => {
  const doc = await fetchMarkdownDoc(filePath, slug, 'writeup');
  // platform se aplica al final: la plataforma pedida manda sobre cualquier
  // `platform:` del frontmatter (comportamiento histórico de fetchWriteup).
  // date es obligatorio para writeups: se completa con hoy si el frontmatter no
  // lo trae (fallback histórico, sin cambios).
  return doc ? { ...doc, date: doc.date ?? today(), platform } : null;
};

// Fetch and parse a specific writeup markdown file (URL-composing wrapper over
// fetchWriteupDocByPath — contrato histórico sin cambios).
export const fetchWriteup = async (
  platform: string,
  slug: string
): Promise<WriteupContent | null> =>
  fetchWriteupDocByPath(`/writeups/${platform}/${slug}.md`, slug, platform);

// Fetch and parse a project markdown document through an explicit site path
// (e.g. /projects/<slug>.md or sibling /projects/<slug>.en.md).
export const fetchProjectDocByPath = async (
  filePath: string,
  slug: string
): Promise<ContentDoc | null> => {
  const doc = await fetchMarkdownDoc(filePath, slug, 'project');
  // date es obligatorio para projects: mismo fallback de hoy que fetchWriteup.
  return doc ? { ...doc, date: doc.date ?? today() } : null;
};

// Fetch and parse a project markdown file (flat: /projects/<slug>.md)
export const fetchProject = async (slug: string): Promise<ContentDoc | null> =>
  fetchProjectDocByPath(`/projects/${slug}.md`, slug);

// Fetch and parse a certificate markdown file (flat: /certificates/<slug>.md).
// Certificates do not require `date`: this NEVER fabricates one — a certificate
// without a date in its frontmatter is returned without a date (R3-cert-date-fabricated).
export const fetchCertificate = async (slug: string): Promise<CertificateDoc | null> => {
  return fetchMarkdownDoc(`/certificates/${slug}.md`, slug, 'certificate');
};
