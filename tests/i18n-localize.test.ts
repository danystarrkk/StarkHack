import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { UI_TEXT, getUi } from '../src/lib/i18n';
import { localizeOptional, localizeProjectHeadings, localizeText } from '../src/lib/localize';
import { toUiCertification, toUiProject } from '../src/lib/contentAdapter';
import { generateIndex } from '../scripts/generate-index.js';
import { resolveProjectDetail, resolveWriteupDetail } from '../src/screens/detailRoutes';
import type { ContentIndexItem } from '../types';

describe('static ES/EN i18n dictionaries', () => {
  it('loads static es and en JSON dictionaries with matching top-level sections', () => {
    expect(Object.keys(UI_TEXT.es).sort()).toEqual(Object.keys(UI_TEXT.en).sort());
    expect(getUi('es').nav.searchPlaceholder).toBe('Buscar...');
    expect(getUi('en').nav.searchPlaceholder).toBe('Search...');
    expect(getUi('es').writeups.published).toBe('publicados');
    expect(getUi('en').writeups.published).toBe('published');
    expect(getUi('es').projects.viewProject).toBe('Ver proyecto →');
    expect(getUi('en').projects.viewProject).toBe('View project →');
  });

  it('maps the Credentials section title and the 3 unified certificate categories in both ES and EN', () => {
    expect(getUi('es').nav.certifications).toBe('Credenciales');
    expect(getUi('es').certs.title).toBe('Credenciales');
    expect(getUi('en').nav.certifications).toBe('Credentials');
    expect(getUi('en').certs.title).toBe('Credentials');

    expect(getUi('es').certs.categories.CERTIFICACIONES).toBe('Certificaciones');
    expect(getUi('es').certs.categories.FORMACION).toBe('Formación / Cursos');
    expect(getUi('es').certs.categories.EVENTOS).toBe('Eventos y Competencias');

    expect(getUi('en').certs.categories.CERTIFICACIONES).toBe('Certifications');
    expect(getUi('en').certs.categories.FORMACION).toBe('Training / Courses');
    expect(getUi('en').certs.categories.EVENTOS).toBe('Events & Competitions');
  });
});

describe('frontmatter localization helpers with automatic ES fallback', () => {
  it('returns English when lang is en and English field is non-empty, otherwise falls back to Spanish', () => {
    expect(localizeText('Título ES', 'Title EN', 'es')).toBe('Título ES');
    expect(localizeText('Título ES', 'Title EN', 'en')).toBe('Title EN');
    expect(localizeText('Título ES', undefined, 'en')).toBe('Título ES');
    expect(localizeText('Título ES', '   ', 'en')).toBe('Título ES');

    expect(localizeOptional('Desc ES', 'Desc EN', 'en')).toBe('Desc EN');
    expect(localizeOptional('Desc ES', undefined, 'en')).toBe('Desc ES');
    expect(localizeOptional(undefined, undefined, 'en')).toBeUndefined();
  });

  it('passes optional title_en and description_en through contentAdapter without fabricating missing fields', () => {
    const projectItem: ContentIndexItem = {
      kind: 'project',
      slug: 'rigforce',
      path: '/projects/rigforce.md',
      title: 'RigForce',
      description: 'Desc ES',
      description_en: 'Desc EN',
      group: 'automatizaciones',
    };
    const uiProject = toUiProject(projectItem, 1);
    expect(uiProject.descriptionEn).toBe('Desc EN');
    expect(uiProject).not.toHaveProperty('titleEn');

    const certItem: ContentIndexItem = {
      kind: 'certificate',
      slug: 'iess',
      path: '/certificates/iess.md',
      title: 'Hackatón ES',
      title_en: 'Hackathon EN',
      description: 'Desc ES',
      description_en: 'Desc EN',
      order: 9,
      group: 'eventos',
    };
    const uiCert = toUiCertification(certItem, 1);
    expect(uiCert.titleEn).toBe('Hackathon EN');
    expect(uiCert.descriptionEn).toBe('Desc EN');
  });
});

describe('localizeProjectHeadings', () => {
  const sample = [
    '## Objetivo',
    '',
    'Automatizar RigForce en Arch Linux y KaliGhost.',
    '',
    '## Problema',
    '',
    '```bash',
    '## Objetivo',
    'echo "## Resultado"',
    './rigforce.sh --dry-run',
    '```',
    '',
    '## Resolución',
    '',
    '## Conocimientos aplicados',
    '',
    '## Resultado',
  ].join('\n');

  it('leaves Spanish markdown completely untouched', () => {
    expect(localizeProjectHeadings(sample, 'es')).toBe(sample);
  });

  it('translates the 5 template headings in English while preserving code blocks, commands, and tool names', () => {
    const translated = localizeProjectHeadings(sample, 'en');
    expect(translated).toContain('## Objective');
    expect(translated).toContain('## Problem');
    expect(translated).toContain('## Resolution');
    expect(translated).toContain('## Skills applied');
    expect(translated).toContain('## Result');
    // Code block contents and proper tool names stay verbatim.
    expect(translated).toContain('```bash\n## Objetivo\necho "## Resultado"\n./rigforce.sh --dry-run\n```');
    expect(translated).toContain('RigForce');
    expect(translated).toContain('KaliGhost');
  });
});

describe('sibling .en.md indexing (generateIndex)', () => {
  const tmpDirs: string[] = [];

  afterEach(() => {
    while (tmpDirs.length > 0) {
      const dir = tmpDirs.pop();
      if (dir) fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('associates sibling .en.md via pathEn without duplicating writeup or project entries', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'starkhack-en-md-'));
    tmpDirs.push(root);

    const projectsDir = path.join(root, 'projects');
    const writeupsDir = path.join(root, 'writeups');
    const hmvDir = path.join(writeupsDir, 'hackmyvm');
    fs.mkdirSync(projectsDir, { recursive: true });
    fs.mkdirSync(hmvDir, { recursive: true });

    fs.writeFileSync(
      path.join(projectsDir, 'rigforce.md'),
      [
        '---',
        'title: RigForce',
        'date: "2026-12-25"',
        'group: automatizaciones',
        'image: /projects/rigforce/media/cover.webp',
        'tags: [Bash]',
        'description: Descripción ES',
        '---',
        '## Objetivo',
        'Cuerpo ES',
      ].join('\n')
    );
    fs.writeFileSync(
      path.join(projectsDir, 'rigforce.en.md'),
      [
        '---',
        'title: RigForce',
        'date: "2026-12-25"',
        'group: automatizaciones',
        'image: /projects/rigforce/media/cover.webp',
        'tags: [Bash]',
        'description: Description EN from sibling',
        '---',
        '## Objective',
        'Body EN',
      ].join('\n')
    );

    fs.writeFileSync(
      path.join(hmvDir, 'wave.md'),
      ['---', 'title: Wave', 'date: "2026-01-01"', '---', 'Writeup ES'].join('\n')
    );
    fs.writeFileSync(
      path.join(hmvDir, 'wave.en.md'),
      [
        '---',
        'title: Wave (EN)',
        'date: "2026-01-01"',
        'description: English summary',
        '---',
        'Writeup EN',
      ].join('\n')
    );
    fs.writeFileSync(
      path.join(hmvDir, 'espo.md'),
      ['---', 'title: Espo', 'date: "2026-01-02"', '---', 'Only ES'].join('\n')
    );

    const index = generateIndex({ project: projectsDir, writeup: writeupsDir });
    const projects = index.filter((item) => item.kind === 'project');
    const writeups = index.filter((item) => item.kind === 'writeup');

    expect(projects).toHaveLength(1);
    expect(projects[0].slug).toBe('rigforce');
    expect(projects[0].path).toBe('/projects/rigforce.md');
    expect(projects[0].pathEn).toBe('/projects/rigforce.en.md');
    expect(projects[0].description_en).toBe('Description EN from sibling');

    expect(writeups).toHaveLength(2);
    const wave = writeups.find((w) => w.slug === 'wave')!;
    const espo = writeups.find((w) => w.slug === 'espo')!;
    expect(wave.pathEn).toBe('/writeups/hackmyvm/wave.en.md');
    expect(wave.title_en).toBe('Wave (EN)');
    expect(wave.description_en).toBe('English summary');
    expect(espo).not.toHaveProperty('pathEn');
  });
});

describe('detail route .en.md loading with automatic Spanish fallback', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const mockFetch = (routes: Record<string, { ok: boolean; body: string }>) => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL) => {
        const url = String(input);
        const match = routes[url];
        if (!match) {
          return new Response('Not Found', { status: 404 });
        }
        return new Response(match.body, {
          status: match.ok ? 200 : 404,
          headers: { 'Content-Type': url.endsWith('.json') ? 'application/json' : 'text/markdown' },
        });
      })
    );
  };

  it('loads .en.md for projects in EN and falls back cleanly to .md in ES or when .en.md is missing', async () => {
    const indexJson = JSON.stringify([
      {
        kind: 'project',
        slug: 'rigforce',
        path: '/projects/rigforce.md',
        pathEn: '/projects/rigforce.en.md',
        title: 'RigForce',
        date: '2026-12-25',
        group: 'automatizaciones',
        image: '/projects/rigforce/media/cover.webp',
        description: 'Desc ES',
        description_en: 'Desc EN',
      },
      {
        kind: 'writeup',
        platform: 'hackmyvm',
        slug: 'espo',
        path: '/writeups/hackmyvm/espo.md',
        title: 'Espo',
        date: '2026-01-02',
      },
    ]);

    mockFetch({
      '/index.json': { ok: true, body: indexJson },
      '/projects/rigforce.md': {
        ok: true,
        body: '---\ntitle: RigForce\ndate: "2026-12-25"\ndescription: Desc ES\n---\n\n## Objetivo\nTexto en español.\n',
      },
      '/projects/rigforce.en.md': {
        ok: true,
        body: '---\ntitle: RigForce\ndate: "2026-12-25"\ndescription: Desc EN\n---\n\n## Objective\nEnglish full body.\n',
      },
      '/writeups/hackmyvm/espo.md': {
        ok: true,
        body: '---\ntitle: Espo\ndate: "2026-01-02"\n---\n\nWriteup en español.\n',
      },
    });

    const projectEn = await resolveProjectDetail('rigforce', 'en');
    expect(projectEn?.isLocalizedDoc).toBe(true);
    expect(projectEn?.doc.content).toContain('English full body.');

    const projectEs = await resolveProjectDetail('rigforce', 'es');
    expect(projectEs?.isLocalizedDoc).toBeUndefined();
    expect(projectEs?.doc.content).toContain('Texto en español.');

    // Writeup without .en.md falls back seamlessly to Spanish .md when lang === 'en'
    const writeupFallback = await resolveWriteupDetail('hackmyvm', 'espo', 'en');
    expect(writeupFallback?.isLocalizedDoc).toBeUndefined();
    expect(writeupFallback?.doc.content).toContain('Writeup en español.');
  });
});
