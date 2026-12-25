// Project detail view-model contract: the PURE builder `buildProjectView`
// (src/lib/projectView.ts) turns a project resolved from the REAL content
// pipeline — the index entry mapped with toUiProject plus its real `group`
// and its real markdown document body (pipeline doc.content from
// public/projects/<slug>.md, carried on `project.readme`) — into exactly what
// ProjectPage renders: markdown body, chips, tags, metadata and the sections
// TOC.
//
// Hard rules under test:
//   1. The body is ALWAYS the real pipeline markdown (the retired template
//      content map is deleted; nothing else can supply a body, and the old
//      generated fallback used to fabricate data and crash on
//      pipeline-mapped objects).
//   2. Chips/badges render only what the real data has: the group-derived
//      badge (the documented PROJECT_GROUP_LABELS map) and the real date. The
//      invented status badge ("• • ACTIVE") and the template-only subBadge
//      are gone for good.
//   3. Tags / description / date / number come from the real entry only, and
//      absent optional fields can NEVER crash the builder (the template-era
//      fallback threw on pipeline-mapped objects).
//   4. Sidebar links come ONLY from fields with a real source (githubUrl →
//      one repo link; explicit projectLinks / toolLinks when the data really
//      carries them). No link is ever invented — the sections hide when there
//      is no real source. Stars / versions / badges stay absent, never
//      invented.
//   5. The TOC is extracted from the real markdown body: fenced-code comments
//      are not headings, and every TOC anchor matches the id MarkdownRenderer
//      actually renders (so the sidebar links scroll to the right place).
//
// Correctness is pinned over synthetic pipeline-shaped entries
// (ContentIndexItem) assembled exactly like ProjectDetailRoute assembles them
// — the same approach tests/router.test.ts uses for the project resolution
// paths — so the builder contract stays independent of whichever entries the
// real index carries.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { toUiProject } from '../src/lib/contentAdapter';
import { MarkdownRenderer } from '../src/components/MarkdownRenderer';
import { buildProjectView } from '../src/lib/projectView';
import type { ContentIndexItem } from '../types';
import type { Project, ProjectLink, ProjectViewSource, ToolLink } from '../src/types';

// ---------------------------------------------------------------------------
// Synthetic pipeline-shaped fixtures
// ---------------------------------------------------------------------------

const PIPELINE_ENTRY: ContentIndexItem = {
  kind: 'project',
  slug: 'autorecon-ng',
  path: '/projects/autorecon-ng.md',
  title: 'AutoRecon-NG',
  date: '2026-01-15',
  group: 'herramientas',
  description: 'Framework de reconocimiento automatizado.',
  tags: ['#Recon', '  Pentesting  ', ''],
};

const PIPELINE_README = [
  '# AutoRecon-NG',
  '',
  'Framework **asíncrono** de reconocimiento.',
  '',
  '```bash',
  '# comentario de shell, no es un encabezado',
  'python3 autorecon-ng.py --target 10.10.10.0/24',
  '```',
  '',
  '## Arquitectura',
  '',
  '### Motor de escaneo',
  '',
  '## Instalación',
].join('\n');

// Exactly what ProjectDetailRoute builds from the resolved pipeline detail:
// the mapped index entry + its real group + the real markdown body
// (ProjectViewSource = the pipeline Project + its real raw group).
// `readme: null` = the pipeline detail has no body for this project.
const pipelineProject = (
  entry: ContentIndexItem = PIPELINE_ENTRY,
  position = 1,
  readme: string | null = PIPELINE_README
): ProjectViewSource => ({
  ...toUiProject(entry, position),
  ...(entry.group !== undefined ? { group: entry.group } : {}),
  ...(readme !== null ? { readme } : {}),
});

// The smallest object the pipeline can resolve: no group / date / description
// / tags / readme at all.
const BARE_ENTRY: ContentIndexItem = {
  kind: 'project',
  slug: 'nuevo-proyecto',
  path: '/projects/nuevo-proyecto.md',
  title: 'Nuevo Proyecto',
};
const BARE_SOURCE: Project = pipelineProject(BARE_ENTRY, 2, null);

// A second pipeline entry (different slug and group) used to pin
// group-derived badges and icons against more than one shape.
const ALT_ENTRY: ContentIndexItem = {
  kind: 'project',
  slug: 'krustykrab',
  path: '/projects/krustykrab.md',
  title: 'KrustyKrab',
  date: '2026-02-01',
  group: 'scripts',
};

// ---------------------------------------------------------------------------
// 1. Body: the REAL markdown, never template content
// ---------------------------------------------------------------------------

describe('buildProjectView — body source', () => {
  it('renders the real pipeline markdown as the body', () => {
    const view = buildProjectView(pipelineProject());
    expect(view.markdownContent).toBe(PIPELINE_README);
    expect(view.markdownContent).toContain('python3 autorecon-ng.py');
    expect(view.markdownContent).toContain('## Arquitectura');
  });

  it('an absent readme yields an empty body', () => {
    const view = buildProjectView(pipelineProject(PIPELINE_ENTRY, 1, null));
    expect(view.markdownContent).toBe('');
  });
});

// ---------------------------------------------------------------------------
// 2. Chips: group-derived badge + real date only — no invented badges
// ---------------------------------------------------------------------------

describe('buildProjectView — chips and group-derived badge/icon', () => {
  it('renders the group badge from the real group and the date chip only when the date exists', () => {
    const view = buildProjectView(pipelineProject());
    expect(view.groupBadge).toBe('HERRAMIENTA');
    expect(view.chips).toEqual([
      { kind: 'group', label: 'HERRAMIENTA', tone: 'group' },
      { kind: 'date', label: 'FECHA: 2026-01-15', tone: 'neutral' },
    ]);
  });

  it('derives the badge through the documented PROJECT_GROUP_LABELS map, case-insensitively', () => {
    const badgeFor = (group: string) =>
      buildProjectView(pipelineProject({ ...ALT_ENTRY, group })).groupBadge;
    expect(badgeFor('herramientas')).toBe('HERRAMIENTA');
    expect(badgeFor('scripts')).toBe('SCRIPT');
    expect(badgeFor('Automatizaciones')).toBe('AUTOMATIZACIÓN');
  });

  it('has no group badge when the group is missing or non-canonical — never an invented one', () => {
    for (const entry of [BARE_ENTRY, { ...ALT_ENTRY, group: 'exploit' }, { ...ALT_ENTRY, group: '' }]) {
      const view = buildProjectView(pipelineProject(entry));
      expect(view.groupBadge).toBeUndefined();
      expect(view.chips.map((c) => c.kind)).not.toContain('group');
      expect(view.chips.map((c) => c.label).join(' | ')).not.toMatch(/EXPLOIT/);
    }
  });

  it('passes through the group-derived icon (contentAdapter map via toUiProject) without relabeling', () => {
    expect(buildProjectView(pipelineProject()).iconType).toBe('gear'); // herramientas
    expect(
      buildProjectView(pipelineProject({ ...ALT_ENTRY, group: 'scripts' }, 3)).iconType
    ).toBe('code');
    expect(buildProjectView(BARE_SOURCE).iconType).toBe('shield'); // no group → honest fallback
  });

  it('never emits the invented ACTIVE status badge, the template-only subBadge, or empty chips', () => {
    const sources = [
      BARE_SOURCE,
      pipelineProject(),
      pipelineProject(ALT_ENTRY, 3, null),
    ];
    for (const source of sources) {
      const labels = buildProjectView(source)
        .chips.map((chip) => chip.label)
        .join(' | ');
      expect(labels).not.toMatch(/ACTIVE/i);
      expect(labels).not.toMatch(/undefined/);
      expect(labels).not.toMatch(/:\s*$/); // no empty "FECHA: " chips
    }
  });

  it('has no chips at all when the entry has neither group nor date', () => {
    expect(buildProjectView(BARE_SOURCE).chips).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 3. Metadata & tags: real entry data only, crash-safe on absent fields
// ---------------------------------------------------------------------------

describe('buildProjectView — metadata and tags', () => {
  it('maps only the real metadata the entry supplies and nothing more', () => {
    const view = buildProjectView(pipelineProject());
    expect(view.id).toBe('autorecon-ng');
    expect(view.title).toBe('AutoRecon-NG');
    expect(view.date).toBe('2026-01-15');
    expect(view.description).toBe('Framework de reconocimiento automatizado.');
    expect(view.number).toBe('#01'); // real listing position (toUiProject contract)
  });

  it('uses only the real tags of the entry, normalized', () => {
    expect(buildProjectView(pipelineProject()).tags).toEqual(['Recon', 'Pentesting']);
  });

  it('takes no tags from template data', () => {
    const view = buildProjectView(
      pipelineProject({ ...PIPELINE_ENTRY, tags: undefined }, 1, null)
    );
    expect(view.tags).toEqual([]);
  });

  it('absent optional fields can never crash the builder (template-era fallback regression)', () => {
    expect(() => buildProjectView(BARE_SOURCE)).not.toThrow();
    const view = buildProjectView(BARE_SOURCE);
    expect(view.date).toBeUndefined();
    expect(view.description).toBeUndefined();
    expect(view.tags).toEqual([]);
    expect(view.number).toBe('#02');
    expect(view.markdownContent).toBe('');
  });
});

// ---------------------------------------------------------------------------
// 4. Links: ONLY from fields with a real source — sections hide otherwise
// ---------------------------------------------------------------------------

describe('buildProjectView — sidebar links', () => {
  it('hides both link sections (empty lists) when the real data has no link source at all', () => {
    const view = buildProjectView(pipelineProject(PIPELINE_ENTRY, 1, null));
    expect(view.projectLinks).toEqual([]);
    expect(view.toolLinks).toEqual([]);
    expect(view.repoUrl).toBeUndefined();
  });

  it('never fabricates links when the real data carries no link source', () => {
    const view = buildProjectView(pipelineProject(PIPELINE_ENTRY, 1, null));
    const urls = [...view.projectLinks, ...view.toolLinks].map((l) => l.url);
    expect(urls).toEqual([]);
    // not even the template-era fake links can reappear
    expect(urls).not.toContain('https://github.com/starkhack/autorecon-ng');
    expect(urls).not.toContain('https://github.com/danystark/stark-recon-suite');
  });

  it('derives the repo sidebar link from the real githubUrl only', () => {
    const source: Project = { ...BARE_SOURCE, githubUrl: 'https://github.com/starkhack/real-repo' };
    const view = buildProjectView(source);
    expect(view.repoUrl).toBe('https://github.com/starkhack/real-repo');
    expect(view.projectLinks).toEqual([
      { title: 'GITHUB REPO', url: 'https://github.com/starkhack/real-repo', type: 'github' },
    ]);
  });

  it('passes through explicit projectLinks / toolLinks the real data supplies, verbatim', () => {
    const projectLinks: ProjectLink[] = [
      { title: 'Documentación', url: 'https://example.test/docs', type: 'docs' },
    ];
    const toolLinks: ToolLink[] = [
      { name: 'herramienta', url: 'https://example.test/tool', description: 'recurso de referencia' },
    ];
    const view = buildProjectView({ ...BARE_SOURCE, projectLinks, toolLinks });
    expect(view.projectLinks).toEqual(projectLinks);
    expect(view.toolLinks).toEqual(toolLinks);
  });
});

// ---------------------------------------------------------------------------
// 5. Sections TOC from the real markdown — correct and anchored
// ---------------------------------------------------------------------------

describe('buildProjectView — sections TOC', () => {
  it('extracts the real section list from the pipeline readme', () => {
    const view = buildProjectView(pipelineProject());
    expect(view.headings.map((h) => h.cleanText)).toEqual([
      'AutoRecon-NG',
      'Arquitectura',
      'Motor de escaneo',
      'Instalación',
    ]);
    expect(view.headings[0].level).toBe(1);
    expect(view.headings[1].level).toBe(2);
    expect(view.headings[2].level).toBe(3);
  });

  it('fenced-code comments are not headings', () => {
    const view = buildProjectView({
      ...BARE_SOURCE,
      readme: [
        '# Real',
        '',
        '```bash',
        '# comentario de shell, no es un encabezado',
        'echo "# tampoco"',
        '```',
        '',
        '## También real',
        '',
        '# Real',
      ].join('\n'),
    });
    expect(view.headings.map((h) => h.cleanText)).toEqual(['Real', 'También real', 'Real']);
  });

  it('every TOC anchor matches the id MarkdownRenderer renders', () => {
    const duplicated = [
      '# Duplicado',
      '',
      '```bash',
      '# comentario dentro de código',
      '```',
      '',
      '## Duplicado',
      '',
      '# Duplicado',
      '',
      '# !!',
      '',
      '## Válido',
    ].join('\n');
    const fixtures = [PIPELINE_README, duplicated];
    for (const markdown of fixtures) {
      const { headings } = buildProjectView({ ...BARE_SOURCE, readme: markdown });
      const markup = renderToStaticMarkup(createElement(MarkdownRenderer, { content: markdown }));
      expect(headings.length).toBeGreaterThan(0);
      for (const heading of headings) {
        expect(markup, `anchor ${heading.id} must exist in the rendered document`).toContain(
          `id="${heading.id}"`
        );
      }
    }
  });
});

// ---------------------------------------------------------------------------
// Purity + the page itself (rendered): real body in, invented badges out
// ---------------------------------------------------------------------------

describe('buildProjectView — purity', () => {
  it('is pure and synchronous', () => {
    const source = pipelineProject();
    const before = structuredClone(source);
    const first = buildProjectView(source);
    const second = buildProjectView(source);
    expect(first).not.toBeInstanceOf(Promise);
    expect(first).toEqual(second);
    expect(first).not.toBe(second);
    expect(source).toEqual(before); // input untouched
  });
});

describe('ProjectPage (rendered with real pipeline data)', () => {
  // Dynamic import keeps the RED failure honest: ProjectPage must consume the
  // new builder instead of the template content map (whose generated fallback
  // fabricates data and crashes on pipeline-mapped objects).
  const renderPage = async (source: Project): Promise<string> => {
    const { ProjectPage } = await import('../src/components/ProjectPage');
    return renderToStaticMarkup(
      createElement(ProjectPage, { project: source, onBack: () => undefined })
    );
  };

  it('renders the real markdown body for /projects/autorecon-ng', async () => {
    const markup = await renderPage(pipelineProject());
    // Real pipeline body fragments (none of them exist in the template body):
    expect(markup).toContain('python3 autorecon-ng.py');
    expect(markup).toContain('10.10.10.0/24');
    expect(markup).toContain('Motor de escaneo');
    // The renderer formats inline markdown (bold becomes <strong>), so the raw
    // `**` markers are gone — but the real words of the pipeline paragraph are
    // rendered.
    expect(markup).toContain('de reconocimiento.');
    // The curated template body is NOT the rendered source.
    expect(markup).not.toContain('Clonación del repositorio oficial');
  });

  it('renders a minimal pipeline project without crashing (the template-era fallback threw on it)', async () => {
    const markup = await renderPage(BARE_SOURCE);
    expect(markup).toContain('Nuevo Proyecto');
  });

  it('shows no invented badges and hides template-only chrome on real data', async () => {
    const markup = await renderPage(pipelineProject());
    expect(markup).not.toMatch(/ACTIVE/);
    expect(markup).not.toMatch(/undefined/);
    expect(markup).toContain('HERRAMIENTA'); // real group-derived badge
  });

  it('keeps the hero background cover image without rendering a full-artwork lightbox button', async () => {
    const markup = await renderPage({
      ...pipelineProject(PIPELINE_ENTRY, 1, null),
      image: '/projects/autorecon-ng/media/cover.webp',
    });
    expect(markup).toContain('src="/projects/autorecon-ng/media/cover.webp"');
    expect(markup).not.toContain('Ver arte completo');
    expect(markup).not.toContain('View full artwork');
  });

  it('renders GitHub only in the header and omits the redundant sidebar links card', async () => {
    const withoutLinks = await renderPage(pipelineProject(PIPELINE_ENTRY, 1, null));
    expect(withoutLinks).not.toContain('Recursos y enlaces');
    expect(withoutLinks).not.toContain('>Herramientas<');

    const withRepo = await renderPage({
      ...pipelineProject(PIPELINE_ENTRY, 1, null),
      githubUrl: 'https://github.com/starkhack/real-repo',
    });
    expect(withRepo).toContain('GitHub ↗');
    expect(withRepo).toContain('https://github.com/starkhack/real-repo');
    expect(withRepo).not.toContain('Recursos y enlaces');
    expect(withRepo).not.toContain('GITHUB REPO');
    expect(withRepo).not.toContain('>Herramientas<');
  });
});

// ---------------------------------------------------------------------------
// Security (url-scheme-hardening T5): render-time guard over frontmatter-driven
// anchors — unsafe schemes never become href attributes even if the index was
// hand-edited past the pipeline validation.
// ---------------------------------------------------------------------------

describe('ProjectPage render — unsafe URL schemes never reach the DOM', () => {
  it('drops repoUrl / projectLinks / toolLinks anchors with an unsafe scheme', async () => {
    const { ProjectPage } = await import('../src/components/ProjectPage');
    const markup = renderToStaticMarkup(
      createElement(ProjectPage, {
        project: {
          ...BARE_SOURCE,
          githubUrl: 'javascript:alert(1)',
          projectLinks: [{ title: 'docs', url: 'javascript:alert(2)', type: 'docs' }],
          toolLinks: [{ name: 'evil', url: 'data:text/html;base64,AAAA', description: 'payload' }],
        },
        onBack: () => undefined,
      })
    );
    expect(markup).not.toContain('javascript:');
    expect(markup).not.toContain('data:text/html');
    expect(markup).not.toContain('GITHUB REPO');
  });

  it('still renders a safe githubUrl as the repo anchor', async () => {
    const { ProjectPage } = await import('../src/components/ProjectPage');
    const markup = renderToStaticMarkup(
      createElement(ProjectPage, {
        project: { ...BARE_SOURCE, githubUrl: 'https://github.com/danystarrkk/StarkHack' },
        onBack: () => undefined,
      })
    );
    expect(markup).toContain('href="https://github.com/danystarrkk/StarkHack"');
  });
});
