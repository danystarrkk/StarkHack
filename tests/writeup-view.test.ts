// Writeup detail view-model contract: the PURE builder `buildWriteupView`
// (src/lib/writeupView.ts) turns a writeup resolved from the REAL content
// pipeline — the index entry mapped with toUiWriteup plus its real markdown
// document body (pipeline doc.content, carried on `writeup.markdownContent`) —
// into exactly what WriteupPage renders: markdown body, chips, tags, links and
// the sections TOC.
//
// Hard rules under test:
//   1. The body is ALWAYS the real pipeline markdown. There is no template
//      data source at all anymore (the curated map was deleted once wave's
//      links were migrated verbatim into its frontmatter).
//   2. Chips render only what the real data has. The invented
//      "PWNED: ROOT (100%)" badge is gone for good; OS renders only when the
//      field exists, and the template-only `difficulty` field is NEVER
//      rendered (the real difficulty is `level`, surfaced by the directory).
//   3. Tags come from the real entry only, and absent os / difficulty /
//      vulnerabilities can NEVER crash the builder (the old tags useMemo
//      spread `...writeup.vulnerabilities`).
//   4. Links come from the writeup's frontmatter ONLY (writeup-links, single
//      source of truth): a present key renders verbatim — an explicit empty
//      array means "none"; an absent key resolves to [] (the page hides the
//      section). There is no fallback source; nothing is ever fabricated.
//   5. The TOC is extracted from the real markdown body: fenced-code comments
//      are not headings, and every TOC anchor matches the id MarkdownRenderer
//      actually renders (so the sidebar links scroll to the right place).
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { parseFrontmatter } from '../lib/frontmatter.js';
import { toUiWriteup } from '../src/lib/contentAdapter';
import { MarkdownRenderer } from '../src/components/MarkdownRenderer';
import { buildWriteupView } from '../src/lib/writeupView';
import type { WriteupIndexItem } from '../types';
import type { Writeup } from '../src/types';

// ---------------------------------------------------------------------------
// Real fixtures straight from the repository (same sources the route loads).
// ---------------------------------------------------------------------------

const REAL_INDEX = JSON.parse(readFileSync('public/index.json', 'utf8')) as WriteupIndexItem[];
const WAVE_ENTRY = REAL_INDEX.find((item) => item.slug === 'wave') as WriteupIndexItem;
const WAVE_BODY = parseFrontmatter<Record<string, never>>(
  readFileSync('public/writeups/hackmyvm/wave.md', 'utf8')
).content;

// Exactly what detailRoutes resolves and passes to WriteupPage for a real
// writeup: the mapped index entry + the real markdown body.
const WAVE_SOURCE: Writeup = {
  ...toUiWriteup(WAVE_ENTRY),
  markdownContent: WAVE_BODY,
};

// The smallest object the pipeline can resolve (no tags / os / difficulty /
// vulnerabilities / summary / markdown body at all).
const BARE_SOURCE: Writeup = {
  id: 'krustykrab',
  title: 'KrustyKrab',
  iconType: 'wave',
};

// Real-shaped frontmatter links (writeup-links): what toUiWriteup maps onto the
// Writeup when the human authors the keys — the ONLY link source.
const FRONTMATTER_LINKS: {
  machineLinks: NonNullable<Writeup['machineLinks']>;
  toolLinks: NonNullable<Writeup['toolLinks']>;
} = {
  machineLinks: [
    {
      title: 'HackMyVM // Wave (Perfil Oficial)',
      url: 'https://hackmyvm.eu/machines/machine.php?vm=Wave',
      type: 'platform',
    },
  ],
  toolLinks: [
    { name: 'ffuf', url: 'https://github.com/ffuf/ffuf', description: 'fuzzer de rutas web' },
  ],
};

// ---------------------------------------------------------------------------
// 1. Body: the REAL markdown, never template content
// ---------------------------------------------------------------------------

describe('buildWriteupView — body source', () => {
  it('renders the real pipeline markdown as the body', () => {
    const view = buildWriteupView(WAVE_SOURCE);
    expect(view.markdownContent).toBe(WAVE_BODY);
    // Derived from the real file (never a content literal): the body carries
    // its first markdown heading.
    const firstHeading = WAVE_BODY.match(/^# (.+)$/m)?.[1] ?? '';
    expect(firstHeading.length).toBeGreaterThan(0);
    expect(view.markdownContent).toContain(`# ${firstHeading}`);
  });

  // The old "never takes the body from the retired curated sample map" pin
  // died with that deleted map: nothing imports that data anymore, so the
  // concern is extinct (not merely untested) — the body has no other source by
  // construction.

  it('an absent markdown body yields an empty body', () => {
    const view = buildWriteupView({ ...BARE_SOURCE, markdownContent: undefined });
    expect(view.markdownContent).toBe('');
  });
});

// ---------------------------------------------------------------------------
// 2. Chips: only what the real data has — PWNED badge deleted for good
// ---------------------------------------------------------------------------

describe('buildWriteupView — chips', () => {
  it('renders only the platform chip for pipeline data (no difficulty / os source)', () => {
    const view = buildWriteupView(WAVE_SOURCE);
    expect(view.chips).toEqual([
      { kind: 'platform', label: 'HACKMYVM', tone: 'platform' },
    ]);
  });

  it('renders the OS chip only when the field exists', () => {
    const view = buildWriteupView({
      ...BARE_SOURCE,
      platformId: 'hackmyvm',
      os: 'LINUX',
    });
    expect(view.chips).toEqual([
      { kind: 'platform', label: 'HACKMYVM', tone: 'platform' },
      { kind: 'os', label: 'OS: LINUX', tone: 'neutral' },
    ]);
  });

  it('never renders the template-only difficulty field (the real difficulty is level)', () => {
    const view = buildWriteupView({
      ...BARE_SOURCE,
      platformId: 'hackmyvm',
      difficulty: 'MEDIO',
    });
    expect(view.chips).toEqual([{ kind: 'platform', label: 'HACKMYVM', tone: 'platform' }]);
  });

  it('never emits the invented PWNED / ROOT (100%) badge or any fabricated value', () => {
    const sources: Writeup[] = [
      BARE_SOURCE,
      WAVE_SOURCE,
      { ...BARE_SOURCE, platformId: 'hackmyvm', difficulty: 'DIFÍCIL', os: 'WINDOWS' },
    ];
    for (const source of sources) {
      const labels = buildWriteupView(source).chips.map((chip) => chip.label).join(' | ');
      expect(labels).not.toMatch(/PWNED/i);
      expect(labels).not.toMatch(/100%/);
      expect(labels).not.toMatch(/ROOT/);
      expect(labels).not.toMatch(/undefined/);
      expect(labels).not.toMatch(/:\s*$/); // no empty "OS: " chips
    }
  });

  it('has no platform chip when the pipeline supplies no platform', () => {
    const view = buildWriteupView(BARE_SOURCE);
    expect(view.platformName).toBeUndefined();
    expect(view.chips).toEqual([]);
  });

  it('derives the platform label honestly and never relabels unknown platforms', () => {
    const labelFor = (platformId: Writeup['platformId']) =>
      buildWriteupView({ ...BARE_SOURCE, platformId }).platformName;
    expect(labelFor('hackmyvm')).toBe('HackMyVM');
    expect(labelFor('HackTheBox')).toBe('HackTheBox');
    expect(labelFor('some-oscp-lab')).toBe('some-oscp-lab');
  });
});

// ---------------------------------------------------------------------------
// 3. Tags: real entry data only, crash-safe on absent optional fields
// ---------------------------------------------------------------------------

describe('buildWriteupView — tags', () => {
  it('does not crash when os / difficulty / vulnerabilities are all absent (old tags memo regression)', () => {
    expect(() => buildWriteupView(BARE_SOURCE)).not.toThrow();
    expect(buildWriteupView(BARE_SOURCE).tags).toEqual([]);
  });

  it('uses only the real tags of the entry, normalized', () => {
    const view = buildWriteupView({
      ...BARE_SOURCE,
      tags: ['#Privilege Escalation', '  File Upload  ', ''],
    });
    expect(view.tags).toEqual(['Privilege Escalation', 'File Upload']);
  });

  it('takes no tags from anywhere but the real entry (no template source exists)', () => {
    expect(buildWriteupView(BARE_SOURCE).tags).toEqual([]);
    expect(buildWriteupView({ ...WAVE_SOURCE, tags: undefined }).tags).toEqual([]);
  });

  it('maps the real metadata the entry supplies and nothing more', () => {
    const view = buildWriteupView(WAVE_SOURCE);
    expect(view.title).toBe('Wave');
    expect(view.summary).toBe(WAVE_ENTRY.description);
    expect(view.id).toBe('wave');
  });
});

// ---------------------------------------------------------------------------
// 4. Links: frontmatter is the ONLY source (no template/fallback data exists)
// ---------------------------------------------------------------------------

describe('buildWriteupView — machineLinks / toolLinks (frontmatter only)', () => {
  it('frontmatter links render verbatim (the single source of truth)', () => {
    const view = buildWriteupView({ ...WAVE_SOURCE, ...FRONTMATTER_LINKS });
    expect(view.machineLinks).toEqual(FRONTMATTER_LINKS.machineLinks);
    expect(view.toolLinks).toEqual(FRONTMATTER_LINKS.toolLinks);
  });

  it('wave mirrors its real frontmatter — today it carries NO links (frontmatter is the single source)', () => {
    // The human removed wave's machineLinks/toolLinks in the content reform;
    // nothing in the app can reinvent them (no fallback source exists).
    expect(WAVE_ENTRY.machineLinks).toBeUndefined();
    expect(WAVE_ENTRY.toolLinks).toBeUndefined();
    const view = buildWriteupView(WAVE_SOURCE);
    expect(view.machineLinks).toEqual([]);
    expect(view.toolLinks).toEqual([]);
  });

  it('absent links keys resolve to [] for ANY slug — wave included (no fallback source exists)', () => {
    const stripped = { ...WAVE_SOURCE, machineLinks: undefined, toolLinks: undefined };
    const view = buildWriteupView(stripped);
    expect(view.machineLinks).toEqual([]);
    expect(view.toolLinks).toEqual([]);
    const bare = buildWriteupView({ ...BARE_SOURCE, id: 'krustykrab' });
    expect(bare.machineLinks).toEqual([]);
    expect(bare.toolLinks).toEqual([]);
  });

  it('an explicit empty frontmatter array means "none" (never filled from anywhere)', () => {
    const view = buildWriteupView({ ...WAVE_SOURCE, machineLinks: [], toolLinks: [] });
    expect(view.machineLinks).toEqual([]);
    expect(view.toolLinks).toEqual([]);
  });

  it('never fabricates links: no option, argument or slug lookup can inject them', () => {
    const stripped = { ...WAVE_SOURCE, machineLinks: undefined, toolLinks: undefined };
    // The retired template override passed extras as a second argument; any
    // such argument must be inert — links come from the writeup or not at all.
    const withStaleArgument = (
      buildWriteupView as unknown as (
        w: Writeup,
        o?: Record<string, unknown>
      ) => ReturnType<typeof buildWriteupView>
    )(stripped, {
      template: {
        markdown: 'MARKDOWN DE PLANTILLA — NUNCA debe ser el cuerpo',
        machineLinks: [
          { title: 'Inyectado', url: 'https://example.test/injected', badge: 'FALSO', type: 'platform' },
        ],
        toolLinks: [
          { name: 'inyectada', url: 'https://example.test/injected-tool', description: 'falso' },
        ],
      },
    });
    expect(withStaleArgument).toEqual(buildWriteupView(stripped));
    const urls = [...withStaleArgument.machineLinks, ...withStaleArgument.toolLinks].map((l) => l.url);
    expect(urls).not.toContain(
      'https://github.com/danystark/stark-recon-suite' // the old generated fallback's fake link
    );
    expect(urls).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 5. Sections TOC from the real markdown — correct and anchored
// ---------------------------------------------------------------------------

describe('buildWriteupView — sections TOC', () => {
  it('extracts the real section list from the pipeline markdown', () => {
    const view = buildWriteupView(WAVE_SOURCE);
    // Derived from the real file (publish-fragile literals removed): the TOC
    // mirrors every markdown heading the body actually carries.
    const headingsFromBody = [...WAVE_BODY.matchAll(/^(#{1,6})\s+(.+)$/gm)].map((match) => ({
      level: match[1].length,
      text: match[2].trim(),
    }));
    expect(headingsFromBody.length).toBeGreaterThan(0);
    expect(view.headings).toHaveLength(headingsFromBody.length);
    expect(view.headings[0].level).toBe(headingsFromBody[0].level);
    expect(view.headings[0].cleanText.length).toBeGreaterThan(0);
    for (const heading of view.headings) {
      expect(heading.id).toBeTruthy(); // every entry is anchorable
    }
    // Levels round-trip: entry N carries the markdown level of heading N.
    expect(view.headings.map((h) => h.level)).toEqual(headingsFromBody.map((h) => h.level));
  });

  it('fenced-code comments are not headings', () => {
    const view = buildWriteupView({
      ...BARE_SOURCE,
      markdownContent: [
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
    const fixtures = [WAVE_BODY, buildWriteupView({
      ...BARE_SOURCE,
      markdownContent: [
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
      ].join('\n'),
    }).markdownContent];
    for (const markdown of fixtures) {
      const { headings } = buildWriteupView({ ...BARE_SOURCE, markdownContent: markdown });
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

describe('buildWriteupView — purity', () => {
  it('is pure and synchronous', () => {
    const before = structuredClone(WAVE_SOURCE);
    const first = buildWriteupView(WAVE_SOURCE);
    const second = buildWriteupView(WAVE_SOURCE);
    expect(first).not.toBeInstanceOf(Promise);
    expect(first).toEqual(second);
    expect(first).not.toBe(second);
    expect(WAVE_SOURCE).toEqual(before); // input untouched
  });
});

describe('WriteupPage (rendered with real pipeline data)', () => {
  // Dynamic import keeps the RED failure honest: today the view module does not
  // exist yet, and WriteupPage must consume it instead of template content.
  const renderPage = async (source: Writeup): Promise<string> => {
    const { WriteupPage } = await import('../src/components/WriteupPage');
    return renderToStaticMarkup(
      createElement(WriteupPage, { writeup: source, onBack: () => undefined })
    );
  };

  it('renders the real markdown body for /writeups/hackmyvm/wave', async () => {
    const markup = await renderPage(WAVE_SOURCE);
    expect(markup).toContain(WAVE_BODY.match(/^# (.+)$/m)?.[1] ?? 'missing-heading'); // first real heading, derived
    expect(markup).toContain('sudo arp-scan');
  });

  it('shows no invented badges and hides DIFICULTAD / OS on real data', async () => {
    const markup = await renderPage(WAVE_SOURCE);
    expect(markup).not.toMatch(/PWNED/i);
    expect(markup).not.toContain('DIFICULTAD:');
    expect(markup).not.toContain('OS:');
  });

  it('keeps the hero background cover image without rendering a full-artwork lightbox button', async () => {
    const markup = await renderPage({
      ...WAVE_SOURCE,
      image: '/writeups/hackmyvm/wave/media/cover.webp',
    });
    expect(markup).toContain('src="/writeups/hackmyvm/wave/media/cover.webp"');
    expect(markup).not.toContain('Ver arte completo');
    expect(markup).not.toContain('View full artwork');
  });

  it('renders link sections exactly when the resolved view carries them', async () => {
    const withLinks = await renderPage({ ...WAVE_SOURCE, ...FRONTMATTER_LINKS });
    expect(withLinks).toContain('Recursos y enlaces');
    expect(withLinks).toContain('Herramientas');
    const withoutLinks = await renderPage({
      ...BARE_SOURCE,
      id: 'krustykrab',
      markdownContent: '# Hola',
    });
    expect(withoutLinks).not.toContain('Recursos y enlaces');
    expect(withoutLinks).not.toContain('>Herramientas<');
    expect(withoutLinks).toContain('Hola'); // body still renders
  });
});

// ---------------------------------------------------------------------------
// Security (url-scheme-hardening S4): render-time guard on top of the pipeline
// validation — a body or index.json edited by hand can still reach the
// renderer, and unsafe schemes must never become DOM attributes.
// ---------------------------------------------------------------------------

describe('WriteupPage render — unsafe URL schemes never reach the DOM', () => {
  const renderBody = async (markdownContent: string): Promise<string> => {
    const { WriteupPage } = await import('../src/components/WriteupPage');
    return renderToStaticMarkup(
      createElement(WriteupPage, {
        writeup: { ...BARE_SOURCE, markdownContent },
        onBack: () => undefined,
      })
    );
  };

  it('never emits a javascript: href or a data: img src, and keeps the visible text', async () => {
    const markup = await renderBody(
      [
        '# Título',
        '[click aquí](javascript:alert(1))',
        '![foto](data:text/html;base64,PHNjcmlwdD4=)',
      ].join('\n\n')
    );
    expect(markup).not.toContain('href="javascript:');
    expect(markup).not.toContain('data:text/html');
    expect(markup).toContain('click aquí'); // the link text still renders as text
  });

  it('still renders safe https links and site-relative images as real elements without visible alt figcaption', async () => {
    const markup = await renderBody(
      ['# Título', '[ok](https://example.com/doc)', '![img2745](/writeups/x/media/01.webp)'].join(
        '\n\n'
      )
    );
    expect(markup).toContain('href="https://example.com/doc"');
    expect(markup).toContain('src="/writeups/x/media/01.webp"');
    expect(markup).toContain('alt="img2745"');
    expect(markup).not.toContain('<figcaption');
    expect(markup).not.toContain('>img2745<');
  });
});

describe('WriteupPage render — frontmatter link cards with unsafe schemes never render', () => {
  const renderLinks = async (links: {
    machineLinks?: Writeup['machineLinks'];
    toolLinks?: Writeup['toolLinks'];
  }): Promise<string> => {
    const { WriteupPage } = await import('../src/components/WriteupPage');
    return renderToStaticMarkup(
      createElement(WriteupPage, {
        writeup: { ...BARE_SOURCE, markdownContent: '# Título', ...links },
        onBack: () => undefined,
      })
    );
  };

  it('drops machineLinks/toolLinks entries whose url has an unsafe scheme (section hides when empty)', async () => {
    const markup = await renderLinks({
      machineLinks: [{ title: 'Evil', url: 'javascript:alert(1)' }],
      toolLinks: [{ name: 'evil', url: 'data:text/html;base64,AAAA', description: 'payload' }],
    });
    expect(markup).not.toContain('javascript:');
    expect(markup).not.toContain('data:text/html');
    expect(markup).not.toContain('Recursos y enlaces');
    expect(markup).not.toContain('>Herramientas<');
  });

  it('still renders safe link cards verbatim', async () => {
    const markup = await renderLinks({
      machineLinks: [{ title: 'HMV', url: 'https://hackmyvm.eu/x' }],
    });
    expect(markup).toContain('href="https://hackmyvm.eu/x"');
    expect(markup).toContain('Recursos y enlaces');
  });
});

describe('WriteupPage render — obfuscated schemes never reach the DOM (verifier probes)', () => {
  it('a body link with a TAB-in-scheme never renders an href', async () => {
    const { WriteupPage } = await import('../src/components/WriteupPage');
    const markup = renderToStaticMarkup(
      createElement(WriteupPage, {
        writeup: { ...BARE_SOURCE, markdownContent: '# T\n\n[click](java\tscript:alert(1))' },
        onBack: () => undefined,
      })
    );
    expect(markup).not.toContain('javascript:');
    expect(markup).toContain('click');
  });

  it('a frontmatter machineLinks backslash-host entry never renders an anchor', async () => {
    const { WriteupPage } = await import('../src/components/WriteupPage');
    const markup = renderToStaticMarkup(
      createElement(WriteupPage, {
        writeup: {
          ...BARE_SOURCE,
          markdownContent: '# T',
          machineLinks: [{ title: 'Evil', url: '\\evil.com/x' }],
        },
        onBack: () => undefined,
      })
    );
    expect(markup).not.toContain('href="\\evil.com/x"');
    expect(markup).not.toContain('ENLACES DE LA MÁQUINA');
  });
});
