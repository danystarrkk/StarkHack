import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { TocHeading } from '../src/components/MarkdownRenderer';
import { WriteupPage } from '../src/components/WriteupPage';
import { ProjectPage } from '../src/components/ProjectPage';

const H2_ROOTED_HEADINGS: TocHeading[] = [
  { id: 'objetivo', level: 2, text: 'Objetivo', cleanText: 'Objetivo' },
  { id: 'alcance', level: 3, text: 'Alcance', cleanText: 'Alcance' },
  { id: 'detalle', level: 4, text: 'Detalle fino', cleanText: 'Detalle fino' },
  { id: 'resolucion', level: 2, text: 'Resolución', cleanText: 'Resolución' },
];

const H1_ROOTED_HEADINGS: TocHeading[] = [
  { id: 'enumeracion', level: 1, text: 'Enumeración', cleanText: 'Enumeración' },
  { id: 'mitigaciones', level: 1, text: 'Mitigaciones', cleanText: 'Mitigaciones' },
  { id: 'cabeceras', level: 2, text: 'Validación HTTP', cleanText: 'Validación HTTP' },
  { id: 'buffer', level: 3, text: 'Buffer Overflow', cleanText: 'Buffer Overflow' },
];

describe('TocList visual hierarchy', () => {
  it('differentiates h2 titles, h3 subtitles, and h4 deep items with spacing and active states', async () => {
    const { TocList } = await import('../src/components/TocList');
    const html = renderToStaticMarkup(
      createElement(TocList, {
        headings: H2_ROOTED_HEADINGS,
        activeHeadingId: 'alcance',
        onSelect: () => undefined,
      })
    );

    const items = html.match(/<li[\s\S]*?<\/li>/g) ?? [];
    expect(items).toHaveLength(4);

    // First h2: primary title (inactive), no top margin
    expect(items[0]).toContain('data-level="2"');
    expect(items[0]).not.toContain('mt-2.5');
    expect(items[0]).toContain('pl-3 py-1');
    expect(items[0]).toContain('text-[13.5px]');
    expect(items[0]).toContain('font-medium');
    expect(items[0]).toContain('text-[#CBD5E1]');

    // h3 subtitle (active): indented with subtle branch
    expect(items[1]).toContain('data-level="3"');
    expect(items[1]).toContain('pl-6 py-0.5');
    expect(items[1]).toContain('text-[12px]');
    expect(items[1]).toContain('text-[#60A7BF]');
    expect(items[1]).toContain('font-medium');
    expect(items[1]).toContain('border-l border-[#232A36]');

    // h4 deep subtitle (inactive)
    expect(items[2]).toContain('data-level="4"');
    expect(items[2]).toContain('pl-9');
    expect(items[2]).toContain('text-[11.5px]');
    expect(items[2]).toContain('text-[#647082]');

    // Second h2: gets vertical separation mt-2.5
    expect(items[3]).toContain('data-level="2"');
    expect(items[3]).toContain('mt-2.5');
    expect(items[3]).toContain('pl-3 py-1');
  });

  it('applies active primary title styling to the active h2 heading', async () => {
    const { TocList } = await import('../src/components/TocList');
    const html = renderToStaticMarkup(
      createElement(TocList, {
        headings: H2_ROOTED_HEADINGS,
        activeHeadingId: 'resolucion',
        onSelect: () => undefined,
      })
    );

    const items = html.match(/<li[\s\S]*?<\/li>/g) ?? [];
    expect(items[3]).toContain('text-[#60A7BF]');
    expect(items[3]).toContain('font-semibold');
    // Inactive h3 uses muted text-[#778191] and font-normal
    expect(items[1]).toContain('text-[#778191]');
    expect(items[1]).toContain('font-normal');
  });

  it('normalizes relative depth for h1-rooted writeups while preserving raw heading level', async () => {
    const { TocList } = await import('../src/components/TocList');
    const html = renderToStaticMarkup(
      createElement(TocList, {
        headings: H1_ROOTED_HEADINGS,
        activeHeadingId: 'enumeracion',
        onSelect: () => undefined,
      })
    );

    const items = html.match(/<li[\s\S]*?<\/li>/g) ?? [];
    expect(items).toHaveLength(4);

    // First h1: active primary section
    expect(items[0]).toContain('data-level="1"');
    expect(items[0]).toContain('pl-3 py-1');
    expect(items[0]).toContain('text-[13.5px]');
    expect(items[0]).toContain('font-semibold');

    // Second h1: separated primary section
    expect(items[1]).toContain('data-level="1"');
    expect(items[1]).toContain('mt-2.5');
    expect(items[1]).toContain('pl-3 py-1');

    // h2 under h1: rendered as subtitle tier
    expect(items[2]).toContain('data-level="2"');
    expect(items[2]).toContain('pl-6 py-0.5');
    expect(items[2]).toContain('text-[12px]');
    expect(items[2]).toContain('text-[#778191]');

    // h3 under h1: rendered as deep tier
    expect(items[3]).toContain('data-level="3"');
    expect(items[3]).toContain('pl-9');
    expect(items[3]).toContain('text-[11.5px]');
    expect(items[3]).toContain('text-[#647082]');
  });
});

describe('WriteupPage and ProjectPage integrate hierarchical TocList', () => {
  it('renders hierarchical TOC classes inside WriteupPage', () => {
    const html = renderToStaticMarkup(
      createElement(WriteupPage, {
        writeup: {
          id: 'demo',
          title: 'Demo',
          iconType: 'wave',
          markdownContent: '## Fase 1\n\n### Subfase\n\n## Fase 2',
        },
        onBack: () => undefined,
      })
    );
    expect(html).toContain('pl-3 py-1');
    expect(html).toContain('pl-6 py-0.5');
    expect(html).toContain('mt-2.5');
  });

  it('renders hierarchical TOC classes inside ProjectPage', () => {
    const html = renderToStaticMarkup(
      createElement(ProjectPage, {
        project: {
          id: 'demo-proj',
          title: 'Demo Project',
          iconType: 'gear',
          readme: '## Arquitectura\n\n### Motor\n\n#### Detalle\n\n## Uso',
        },
        onBack: () => undefined,
      })
    );
    expect(html).toContain('pl-3 py-1');
    expect(html).toContain('pl-6 py-0.5');
    expect(html).toContain('pl-9');
    expect(html).toContain('mt-2.5');
  });
});
