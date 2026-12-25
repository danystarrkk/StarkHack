import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { assertValidWriteupLinks } from '../lib/content-kinds.js';
import { generateIndex } from '../scripts/generate-index.js';

// Fixtures always live outside the repository, in a fresh OS temp directory.
const tempDirs: string[] = [];

function makeTempWriteupsDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'starkhack-generate-index-'));
  tempDirs.push(dir);
  return dir;
}

function writeWriteup(
  root: string,
  platform: string,
  filename: string,
  frontmatterLines: string[],
  body = '# Writeup body'
): string {
  const platformDir = path.join(root, platform);
  fs.mkdirSync(platformDir, { recursive: true });
  const filePath = path.join(platformDir, filename);
  const file = ['---', ...frontmatterLines, '---', '', body, ''].join('\n');
  fs.writeFileSync(filePath, file);
  return filePath;
}

// Writes a markdown file with no frontmatter block at all.
function writeRawWriteup(root: string, platform: string, filename: string, text: string): string {
  const platformDir = path.join(root, platform);
  fs.mkdirSync(platformDir, { recursive: true });
  const filePath = path.join(platformDir, filename);
  fs.writeFileSync(filePath, text);
  return filePath;
}

// --- Multi-kind sources (Phase 1: writeup | project | certificate) -----------

// A fresh temp base holding all three content roots. The roots may not exist on
// disk: generateIndex must tolerate absent roots exactly like a missing writeups
// root (no crash, no entries).
function makeTempSource(): { writeup: string; project: string; certificate: string } {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'starkhack-generate-index-'));
  tempDirs.push(base);
  return {
    writeup: path.join(base, 'writeups'),
    project: path.join(base, 'projects'),
    certificate: path.join(base, 'certificates'),
  };
}

// Flat content root (projects/certificates): <root>/*.md, no platform level.
function writeFlat(root: string, filename: string, frontmatterLines: string[], body = '# Body'): string {
  fs.mkdirSync(root, { recursive: true });
  const filePath = path.join(root, filename);
  fs.writeFileSync(filePath, ['---', ...frontmatterLines, '---', '', body, ''].join('\n'));
  return filePath;
}

// Valid taxonomy baseline for flat kinds: from the approved extension on,
// every project and certificate needs a `group` of its kind and >=1 tag of its
// kind's vocabulary. Fixtures spread these so each test breaks exactly one rule.
const projectTaxonomy = ['group: "scripts"', 'tags: ["CLI Utilities", "Recon"]'];
const certificateTaxonomy = ['group: "formacion"', 'tags: ["Networking", "Cloud"]'];

const cliModuleUrl = new URL('../scripts/generate-index.js', import.meta.url).href;

// Runs the CLI entry point in a child process so exit codes and stderr are observable.
function runCliInChildProcess(writeupsDir: string, outputFile: string) {
  const code = [
    `import { runCli } from ${JSON.stringify(cliModuleUrl)};`,
    `runCli(${JSON.stringify(writeupsDir)}, ${JSON.stringify(outputFile)});`,
  ].join('');
  return spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8' });
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('generateIndex', () => {
  it('excludes drafts while including entries with draft false or no draft key', () => {
    const root = makeTempWriteupsDir();
    writeWriteup(root, 'hackmyvm', 'drafted.md', ['title: "Drafted"', 'date: 2026-01-01', 'draft: true']);
    writeWriteup(root, 'hackmyvm', 'published.md', ['title: "Published"', 'date: 2026-01-02', 'draft: false']);
    writeWriteup(root, 'hackmyvm', 'implicit.md', ['title: "Implicit"', 'date: 2026-01-03']);

    const slugs = generateIndex(root).map((item) => item.slug);

    expect(slugs).toHaveLength(2);
    expect(slugs).not.toContain('drafted');
    expect(slugs).toContain('published');
    expect(slugs).toContain('implicit');
  });

  it('orders writeups by date descending', () => {
    const root = makeTempWriteupsDir();
    writeWriteup(root, 'hackmyvm', 'older.md', ['title: "Older"', 'date: 2024-01-01']);
    writeWriteup(root, 'hackmyvm', 'newest.md', ['title: "Newest"', 'date: 2025-06-15']);
    writeWriteup(root, 'hackmyvm', 'oldest.md', ['title: "Oldest"', 'date: 2023-12-31']);

    const slugs = generateIndex(root).map((item) => item.slug);

    expect(slugs).toEqual(['newest', 'older', 'oldest']);
  });

  it('derives platform from the directory name, slug from the filename, and a /writeups path', () => {
    const root = makeTempWriteupsDir();
    writeWriteup(root, 'hackmyvm', 'machine-one.md', ['title: "Machine One"', 'date: 2026-01-01']);

    const index = generateIndex(root);

    expect(index).toHaveLength(1);
    expect(index[0].platform).toBe('hackmyvm');
    expect(index[0].slug).toBe('machine-one');
    expect(index[0].path).toBe('/writeups/hackmyvm/machine-one.md');
    expect(index[0].title).toBe('Machine One');
  });

  it('ignores non-directory entries in the writeups directory', () => {
    const root = makeTempWriteupsDir();
    writeWriteup(root, 'hackmyvm', 'real.md', ['title: "Real"', 'date: 2026-01-01']);
    fs.writeFileSync(path.join(root, 'README.md'), '# Not a platform\n');
    fs.writeFileSync(path.join(root, 'stray.txt'), 'noise\n');

    const index = generateIndex(root);

    expect(index).toHaveLength(1);
    expect(index[0].slug).toBe('real');
  });

  it('returns an empty index for a non-existent directory', () => {
    const root = makeTempWriteupsDir();
    const missing = path.join(root, 'does-not-exist');

    expect(generateIndex(missing)).toEqual([]);
  });

  it('returns an empty index for an empty writeups directory', () => {
    const root = makeTempWriteupsDir();

    expect(generateIndex(root)).toEqual([]);
  });

  it('throws with the file path when a writeup has no frontmatter', () => {
    const root = makeTempWriteupsDir();
    const filePath = writeRawWriteup(root, 'hackmyvm', 'bare.md', '# Just a body, no frontmatter\n');

    expect(() => generateIndex(root)).toThrow(filePath);
  });

  it('throws with the file path when the frontmatter YAML is invalid', () => {
    const root = makeTempWriteupsDir();
    const filePath = writeWriteup(root, 'hackmyvm', 'invalid.md', ['title: "Broken"', 'tags: [unclosed']);

    expect(() => generateIndex(root)).toThrow(filePath);
  });

  it('rejects a non-draft writeup missing title while skipping a draft missing title', () => {
    const root = makeTempWriteupsDir();
    // The draft sorts first: it must be skipped before validation, not rejected.
    const draftPath = writeWriteup(root, 'hackmyvm', 'a-draft.md', ['draft: true']);
    const livePath = writeWriteup(root, 'hackmyvm', 'b-live.md', ['date: 2026-01-02']);

    let thrown: unknown;
    try {
      generateIndex(root);
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(Error);
    const message = (thrown as Error).message;
    expect(message).toContain(livePath);
    expect(message).toContain('title');
    expect(message).not.toContain(draftPath);

    // A draft missing every field is still just skipped.
    const draftOnlyRoot = makeTempWriteupsDir();
    writeWriteup(draftOnlyRoot, 'hackmyvm', 'draft-only.md', ['draft: true']);
    expect(generateIndex(draftOnlyRoot)).toEqual([]);
  });

  it('names every missing required field in the error message', () => {
    const root = makeTempWriteupsDir();
    const filePath = writeWriteup(root, 'hackmyvm', 'nofields.md', ['description: "No title, no date"']);

    let message = '';
    try {
      generateIndex(root);
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain(filePath);
    expect(message).toContain('title');
    expect(message).toContain('date');
  });

  it('treats empty required fields as missing', () => {
    const root = makeTempWriteupsDir();
    const filePath = writeWriteup(root, 'hackmyvm', 'empty-title.md', ['title: ""', 'date: 2026-01-01']);

    let message = '';
    try {
      generateIndex(root);
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain(filePath);
    expect(message).toContain('title');
    expect(message).not.toContain('date');
  });

  it('rejects an array title even though it is present (R3-002)', () => {
    const root = makeTempWriteupsDir();
    const filePath = writeWriteup(root, 'hackmyvm', 'array-title.md', [
      'title: ["not", "a", "string"]',
      'date: 2026-09-15',
    ]);

    expect(() => generateIndex(root)).toThrow(filePath);
  });

  it('rejects a numeric title even though it is present (R3-002)', () => {
    const root = makeTempWriteupsDir();
    const filePath = writeWriteup(root, 'hackmyvm', 'numeric-title.md', [
      'title: 123',
      'date: 2026-09-15',
    ]);

    expect(() => generateIndex(root)).toThrow(filePath);
  });
});

describe('generateIndex multi-kind sources', () => {
  it('throws with the file path when a project lacks image', () => {
    const source = makeTempSource();
    const filePath = writeFlat(source.project, 'no-image.md', ['title: "No Image"', 'date: 2026-01-01', ...projectTaxonomy]);

    let message = '';
    try {
      generateIndex(source);
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain(filePath);
    expect(message).toContain('image');
  });

  it('throws with the file path when a certificate lacks order', () => {
    const source = makeTempSource();
    const filePath = writeFlat(source.certificate, 'no-order.md', [
      'title: "No Order"',
      'image: "/certificates/no-order/media/cover.webp"',
      'description: "Missing order"',
      ...certificateTaxonomy,
    ]);

    let message = '';
    try {
      generateIndex(source);
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain(filePath);
    expect(message).toContain('order');
  });

  it('rejects a string certificate order ("3")', () => {
    const source = makeTempSource();
    const filePath = writeFlat(source.certificate, 'string-order.md', [
      'title: "String Order"',
      'order: "3"',
      'image: "/x.webp"',
      'description: "d"',
      ...certificateTaxonomy,
    ]);

    let message = '';
    try {
      generateIndex(source);
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain(filePath);
    expect(message).toContain('order');
  });

  it('rejects a fractional certificate order (2.5)', () => {
    const source = makeTempSource();
    const filePath = writeFlat(source.certificate, 'fractional-order.md', [
      'title: "Fractional"',
      'order: 2.5',
      'image: "/x.webp"',
      'description: "d"',
      ...certificateTaxonomy,
    ]);

    let message = '';
    try {
      generateIndex(source);
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain(filePath);
    expect(message).toContain('order');
  });

  it('rejects two certificates that share an order', () => {
    const source = makeTempSource();
    const first = writeFlat(source.certificate, 'aaa-first.md', [
      'title: "First"',
      'order: 7',
      'image: "/a.webp"',
      'description: "a"',
      ...certificateTaxonomy,
    ]);
    const second = writeFlat(source.certificate, 'bbb-second.md', [
      'title: "Second"',
      'order: 7',
      'image: "/b.webp"',
      'description: "b"',
      ...certificateTaxonomy,
    ]);

    let message = '';
    try {
      generateIndex(source);
    } catch (error) {
      message = (error as Error).message;
    }

    // The error is a hard failure naming both the offending file and the file
    // that already owns the order (whichever the scan saw first).
    expect(message).toContain(first);
    expect(message).toContain(second);
    expect(message).toContain('7');
  });

  it('rejects a writeup level outside Easy | Medium | Hard', () => {
    const source = makeTempSource();
    const filePath = writeWriteup(source.writeup, 'hackmyvm', 'bad-level.md', [
      'title: "Bad Level"',
      'date: 2026-01-01',
      'level: Medio', // Spanish value — the level-derived cover would silently break
    ]);

    let message = '';
    try {
      generateIndex(source);
    } catch (error) {
      message = (error as Error).message;
    }

    // Fail-loud with the offending path and the full closed vocabulary.
    expect(message).toContain(filePath);
    expect(message).toContain('Medio');
    expect(message).toContain('"Easy"');
    expect(message).toContain('"Medium"');
    expect(message).toContain('"Hard"');
  });

  it('accepts every valid level and a writeup without level (level stays optional)', () => {
    const source = makeTempSource();
    writeWriteup(source.writeup, 'hackmyvm', 'easy.md', [
      'title: "Easy"', 'date: 2026-01-03', 'level: Easy',
    ]);
    writeWriteup(source.writeup, 'hackmyvm', 'hard.md', [
      'title: "Hard"', 'date: 2026-01-02', 'level: Hard',
    ]);
    writeWriteup(source.writeup, 'hackmyvm', 'nolevel.md', [
      'title: "No Level"', 'date: 2026-01-01',
    ]);

    const index = generateIndex(source);
    expect(index).toHaveLength(3);
  });

  it('skips draft writeups with an invalid level (drafts are never validated)', () => {
    const source = makeTempSource();
    writeWriteup(source.writeup, 'hackmyvm', 'draft-bad-level.md', [
      'draft: true', 'level: Medio',
    ]);

    expect(generateIndex(source)).toEqual([]);
  });

  it('throws with the file path when a writeup lacks title', () => {
    const source = makeTempSource();
    const filePath = writeWriteup(source.writeup, 'hackmyvm', 'no-title.md', ['date: 2026-01-01']);

    let message = '';
    try {
      generateIndex(source);
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain(filePath);
    expect(message).toContain('title');
  });

  it('throws with the file path when a flat-root markdown file has no frontmatter', () => {
    const source = makeTempSource();
    fs.mkdirSync(source.project, { recursive: true });
    const filePath = path.join(source.project, 'bare.md');
    fs.writeFileSync(filePath, '# Just a body, no frontmatter\n');

    expect(() => generateIndex(source)).toThrow(filePath);
  });

  it("tags writeup entries with kind: 'writeup' and keeps today's shape", () => {
    const source = makeTempSource();
    writeWriteup(source.writeup, 'hackmyvm', 'machine-one.md', ['title: "Machine One"', 'date: 2026-01-01']);

    const index = generateIndex(source);

    expect(index).toHaveLength(1);
    expect(index[0]).toEqual({
      title: 'Machine One',
      date: '2026-01-01',
      kind: 'writeup',
      platform: 'hackmyvm',
      slug: 'machine-one',
      path: '/writeups/hackmyvm/machine-one.md',
    });
  });

  it('builds project entries with kind, no platform key, and a /projects path', () => {
    const source = makeTempSource();
    writeFlat(source.project, 'portfolio.md', [
      'title: "Portfolio"',
      'date: 2026-02-02',
      'image: "/projects/portfolio/media/cover.webp"',
      ...projectTaxonomy,
    ]);

    const index = generateIndex(source);

    expect(index).toHaveLength(1);
    expect(index[0].kind).toBe('project');
    expect(index[0].slug).toBe('portfolio');
    expect(index[0].path).toBe('/projects/portfolio.md');
    expect(index[0]).not.toHaveProperty('platform');
  });

  it('builds certificate entries with kind, integer order, and a /certificates path', () => {
    const source = makeTempSource();
    writeFlat(source.certificate, 'oscp.md', [
      'title: "OSCP"',
      'order: 4',
      'image: "/certificates/oscp/media/cover.webp"',
      'description: "Offensive Security Certified Professional"',
      ...certificateTaxonomy,
    ]);

    const index = generateIndex(source);

    expect(index).toHaveLength(1);
    expect(index[0].kind).toBe('certificate');
    expect(index[0].slug).toBe('oscp');
    expect(index[0].path).toBe('/certificates/oscp.md');
    expect(index[0].order).toBe(4);
    expect(index[0]).not.toHaveProperty('platform');
  });

  it('tolerates absent project and certificate roots', () => {
    const source = makeTempSource();
    writeWriteup(source.writeup, 'hackmyvm', 'one.md', ['title: "One"', 'date: 2026-01-01']);

    expect(generateIndex(source)).toHaveLength(1);
    expect(generateIndex({})).toEqual([]);
  });

  it('sorts dated entries newest first, undated entries last, certificates by ascending order', () => {
    const source = makeTempSource();
    writeWriteup(source.writeup, 'hackmyvm', 'old.md', ['title: "Old"', 'date: 2024-01-01']);
    writeWriteup(source.writeup, 'hackmyvm', 'new.md', ['title: "New"', 'date: 2025-01-01']);
    writeFlat(source.project, 'dated-project.md', ['title: "Dated"', 'date: 2026-06-06', 'image: "/p.webp"', ...projectTaxonomy]);
    // Certificates are the only kind that may omit `date`.
    writeFlat(source.certificate, 'cert-3.md', ['title: "Three"', 'order: 3', 'image: "/3.webp"', 'description: "d3"', ...certificateTaxonomy]);
    writeFlat(source.certificate, 'cert-1.md', ['title: "One"', 'order: 1', 'image: "/1.webp"', 'description: "d1"', ...certificateTaxonomy]);

    const slugs = generateIndex(source).map((item) => item.slug);

    // Documented ordering rule: (1) dated entries first, newest first;
    // (2) entries without a date sort last; (3) certificates use `order` as
    // their stable secondary key, so the undated tail reads cert-1, cert-3.
    expect(slugs).toEqual(['dated-project', 'new', 'old', 'cert-1', 'cert-3']);
  });

  it('sorts dated certificates among the dated entries by date, not by order', () => {
    const source = makeTempSource();
    writeFlat(source.certificate, 'cert-a.md', [
      'title: "A"',
      'order: 1',
      'date: 2026-01-01',
      'image: "/a.webp"',
      'description: "a"',
      ...certificateTaxonomy,
    ]);
    writeFlat(source.certificate, 'cert-b.md', [
      'title: "B"',
      'order: 2',
      'date: 2025-01-01',
      'image: "/b.webp"',
      'description: "b"',
      ...certificateTaxonomy,
    ]);

    const slugs = generateIndex(source).map((item) => item.slug);

    expect(slugs).toEqual(['cert-a', 'cert-b']);
  });
});

// ---------------------------------------------------------------------------
// Writeup link sections (writeup-links A1): `machineLinks` / `toolLinks` from
// the writeup frontmatter. Absent (or null) keys are VALID — the sections stay
// empty and nothing is invented. A present block must satisfy the approved
// contract, fail-loud naming the filePath, the entry index, the field and the
// offending value; a valid block reaches the index entry untouched.
// ---------------------------------------------------------------------------

describe('assertValidWriteupLinks — writeup machineLinks / toolLinks contract', () => {
  const filePath = 'public/writeups/hackmyvm/wave.md';

  // Runs the fail-loud assert and returns its message so each test can pin the
  // filePath / entry index / field / offending value wording.
  function linksMessage(data: Record<string, unknown>): string {
    let message = '';
    let threw = false;
    try {
      assertValidWriteupLinks(data, filePath);
    } catch (error) {
      threw = true;
      message = (error as Error).message;
    }
    if (!threw) {
      throw new Error('expected assertValidWriteupLinks to reject the data');
    }
    return message;
  }

  it('accepts absent and null link keys plus empty arrays (a writeup without links stays valid)', () => {
    expect(() => assertValidWriteupLinks({}, filePath)).not.toThrow();
    expect(() =>
      assertValidWriteupLinks({ machineLinks: null, toolLinks: null }, filePath)
    ).not.toThrow();
    expect(() =>
      assertValidWriteupLinks({ machineLinks: [], toolLinks: [] }, filePath)
    ).not.toThrow();
  });

  it('accepts a valid machineLinks + toolLinks block with every optional field', () => {
    expect(() =>
      assertValidWriteupLinks(
        {
          machineLinks: [
            {
              title: 'HackMyVM',
              url: 'https://hackmyvm.eu/machines/show/Wave',
              badge: 'HMV',
              type: 'platform',
            },
            { title: 'Target IP', url: '10.10.10.10', type: 'ip' },
          ],
          toolLinks: [
            {
              name: 'linPEAS',
              url: 'https://github.com/peass-ng/PEASS-ng',
              description: 'Linux enumeration',
              developedByAuthor: false,
              githubStars: '9.5k',
              badge: 'SH',
            },
            { name: 'nmap', url: 'https://nmap.org' },
          ],
        },
        filePath
      )
    ).not.toThrow();
  });

  it('accepts toolLinks githubStars as a number as well as a string', () => {
    expect(() =>
      assertValidWriteupLinks(
        {
          toolLinks: [
            { name: 'nmap', url: 'https://nmap.org', githubStars: 9500 },
            { name: 'ffuf', url: 'https://github.com/ffuf/ffuf', githubStars: '13.2k' },
          ],
        },
        filePath
      )
    ).not.toThrow();
  });

  it('rejects a machineLinks key that is not an array, naming the filePath and the value', () => {
    const message = linksMessage({ machineLinks: 42 });
    expect(message).toContain(filePath);
    expect(message).toContain('machineLinks');
    expect(message).toContain('expected an array');
    expect(message).toContain('42');
  });

  it('rejects a toolLinks key that is not an array', () => {
    const message = linksMessage({ toolLinks: 'nope' });
    expect(message).toContain(filePath);
    expect(message).toContain('toolLinks');
    expect(message).toContain('"nope"');
  });

  it('rejects a machineLinks url with a non-http scheme (security: shared scheme allowlist)', () => {
    const message = linksMessage({
      machineLinks: [{ title: 'Evil', url: 'javascript:alert(1)' }],
    });
    expect(message).toContain(filePath);
    expect(message).toContain('machineLinks');
    expect(message).toContain('#0');
    expect(message).toContain('"url"');
    expect(message).toContain('safe URL scheme');
    expect(message).toContain('javascript:alert(1)');
  });

  it('rejects a toolLinks url with a data: scheme and the scheme-relative //host form', () => {
    const dataMessage = linksMessage({
      toolLinks: [{ name: 'evil', url: 'data:text/html;base64,PHNjcmlwdD4=' }],
    });
    expect(dataMessage).toContain('toolLinks');
    expect(dataMessage).toContain('safe URL scheme');
    const protocolRelative = linksMessage({
      machineLinks: [{ title: 'Evil', url: '//evil.example/steal' }],
    });
    expect(protocolRelative).toContain('safe URL scheme');
    expect(protocolRelative).toContain('//evil.example/steal');
  });

  it('rejects an entry that is not a plain object (array / null)', () => {
    const message = linksMessage({ machineLinks: [{ title: 'ok', url: 'https://ok' }, null] });
    expect(message).toContain('#1');
    expect(message).toContain('plain object');
    expect(message).toContain('null');
  });

  it('rejects a machineLinks entry missing the required title (entry index, field, value)', () => {
    const message = linksMessage({
      machineLinks: [{ title: 'ok', url: 'https://ok' }, { url: 'https://hackmyvm.eu/x' }],
    });
    expect(message).toContain(filePath);
    expect(message).toContain('#1');
    expect(message).toContain('title');
    expect(message).toContain('undefined');
  });

  it('rejects a toolLinks entry missing the required name', () => {
    const message = linksMessage({ toolLinks: [{ url: 'https://nmap.org' }] });
    expect(message).toContain('#0');
    expect(message).toContain('name');
  });

  it('rejects an empty-string url even though the field is present', () => {
    const message = linksMessage({ toolLinks: [{ name: 'nmap', url: '' }] });
    expect(message).toContain('url');
    expect(message).toContain('""');
  });

  it('rejects an invalid machineLinks type and lists exactly the 4 allowed values', () => {
    const message = linksMessage({
      machineLinks: [{ title: 'x', url: 'https://x', type: 'web' }],
    });
    expect(message).toContain(filePath);
    expect(message).toContain('type');
    expect(message).toContain('"web"');
    expect(message).toContain('"platform"');
    expect(message).toContain('"download"');
    expect(message).toContain('"ip"');
    expect(message).toContain('"cve"');
  });

  it('rejects a non-boolean developedByAuthor, naming the offending value', () => {
    const message = linksMessage({
      toolLinks: [{ name: 'x', url: 'https://x', developedByAuthor: 'yes' }],
    });
    expect(message).toContain('developedByAuthor');
    expect(message).toContain('"yes"');
  });

  it('rejects wrong types for the remaining optional fields', () => {
    expect(linksMessage({ machineLinks: [{ title: 'x', url: 'https://x', badge: '' }] })).toContain(
      'badge'
    );
    expect(linksMessage({ toolLinks: [{ name: 'x', url: 'https://x', description: 7 }] })).toContain(
      'description'
    );
    expect(
      linksMessage({ toolLinks: [{ name: 'x', url: 'https://x', githubStars: true }] })
    ).toContain('githubStars');
    expect(linksMessage({ toolLinks: [{ name: 'x', url: 'https://x', badge: {} }] })).toContain(
      'badge'
    );
  });

  it('rejects a required field that is present but not a non-empty string', () => {
    const numeric = linksMessage({ machineLinks: [{ title: 42, url: 'https://x' }] });
    expect(numeric).toContain('title');
    expect(numeric).toContain('42');
    const whitespace = linksMessage({ toolLinks: [{ name: 'x', url: '   ' }] });
    expect(whitespace).toContain('url');
    expect(whitespace).toContain('"   "');
  });

  it('collects every offending entry and field into one fail-loud error', () => {
    const message = linksMessage({
      machineLinks: [{ title: 'ok', url: '' }],
      toolLinks: 'nope',
    });
    expect(message).toContain('machineLinks');
    expect(message).toContain('toolLinks');
    expect(message).toContain('url');
    expect(message).toContain('"nope"');
  });
});

describe('generateIndex writeup link sections (writeup-links A1)', () => {
  it('preserves machineLinks and toolLinks verbatim in the index entry (passthrough pin)', () => {
    const source = makeTempSource();
    writeWriteup(source.writeup, 'hackmyvm', 'wave.md', [
      'title: "Wave"',
      'date: 2026-01-01',
      'machineLinks:',
      '  - title: "HackMyVM"',
      '    url: "https://hackmyvm.eu/machines/show/Wave"',
      '    badge: "HMV"',
      '    type: platform',
      '  - title: "Target IP"',
      '    url: "10.10.10.10"',
      '    type: ip',
      'toolLinks:',
      '  - name: "linPEAS"',
      '    url: "https://github.com/peass-ng/PEASS-ng"',
      '    description: "Linux enumeration"',
      '    developedByAuthor: false',
      '    githubStars: 9500',
      '    badge: "SH"',
      '  - name: "nmap"',
      '    url: "https://nmap.org"',
    ]);

    const index = generateIndex(source);

    expect(index).toHaveLength(1);
    expect(index[0].machineLinks).toEqual([
      {
        title: 'HackMyVM',
        url: 'https://hackmyvm.eu/machines/show/Wave',
        badge: 'HMV',
        type: 'platform',
      },
      { title: 'Target IP', url: '10.10.10.10', type: 'ip' },
    ]);
    expect(index[0].toolLinks).toEqual([
      {
        name: 'linPEAS',
        url: 'https://github.com/peass-ng/PEASS-ng',
        description: 'Linux enumeration',
        developedByAuthor: false,
        githubStars: 9500,
        badge: 'SH',
      },
      { name: 'nmap', url: 'https://nmap.org' },
    ]);
  });

  it('fails generate-index with the file path when a writeup links block is invalid', () => {
    const source = makeTempSource();
    const filePath = writeWriteup(source.writeup, 'hackmyvm', 'bad-links.md', [
      'title: "Bad Links"',
      'date: 2026-01-01',
      'toolLinks:',
      '  - name: "nmap"',
      '    url: ""',
    ]);

    let message = '';
    try {
      generateIndex(source);
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain(filePath);
    expect(message).toContain('url');
    expect(message).toContain('""');
  });
});

describe('generateIndex project/certificate group and tag validation', () => {
  it('throws with the file path when a project has no group', () => {
    const source = makeTempSource();
    const filePath = writeFlat(source.project, 'no-group.md', [
      'title: "No Group"',
      'date: 2026-01-01',
      'image: "/x.webp"',
      'tags: ["CLI Utilities"]',
    ]);

    let message = '';
    try {
      generateIndex(source);
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain(filePath);
    expect(message).toContain('group');
  });

  it('throws naming the offending group value and the valid options (project)', () => {
    const source = makeTempSource();
    const filePath = writeFlat(source.project, 'bad-group.md', [
      'title: "Bad Group"',
      'date: 2026-01-01',
      'image: "/x.webp"',
      'group: "otro"',
      'tags: ["CLI Utilities"]',
    ]);

    let message = '';
    try {
      generateIndex(source);
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain(filePath);
    expect(message).toContain('otro');
    expect(message).toContain('scripts');
    expect(message).toContain('automatizaciones');
    expect(message).toContain('herramientas');
  });

  it('throws when a project has no tags or an empty tags list', () => {
    const source = makeTempSource();
    const noTagsPath = writeFlat(source.project, 'no-tags.md', [
      'title: "No Tags"',
      'date: 2026-01-01',
      'image: "/x.webp"',
      'group: "scripts"',
    ]);

    let message = '';
    try {
      generateIndex(source);
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain(noTagsPath);

    const emptyTagsRoot = makeTempSource();
    const emptyTagsPath = writeFlat(emptyTagsRoot.project, 'empty-tags.md', [
      'title: "Empty Tags"',
      'date: 2026-01-01',
      'image: "/x.webp"',
      'group: "scripts"',
      'tags: []',
    ]);

    let emptyMessage = '';
    try {
      generateIndex(emptyTagsRoot);
    } catch (error) {
      emptyMessage = (error as Error).message;
    }

    expect(emptyMessage).toContain(emptyTagsPath);
  });

  it('throws naming the file and the offending tag when a project tag is outside PROJECT_TAGS', () => {
    const source = makeTempSource();
    const filePath = writeFlat(source.project, 'bad-tag.md', [
      'title: "Bad Tag"',
      'date: 2026-01-01',
      'image: "/x.webp"',
      'group: "scripts"',
      'tags: ["Not A Project Tag"]',
    ]);

    let message = '';
    try {
      generateIndex(source);
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain(filePath);
    expect(message).toContain('Not A Project Tag');
  });

  it('throws with the file path when a certificate has no group', () => {
    const source = makeTempSource();
    const filePath = writeFlat(source.certificate, 'no-group.md', [
      'title: "No Group"',
      'order: 1',
      'image: "/x.webp"',
      'description: "d"',
      'tags: ["Networking"]',
    ]);

    let message = '';
    try {
      generateIndex(source);
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain(filePath);
    expect(message).toContain('group');
  });

  it('throws naming the offending group value and the valid options (certificate)', () => {
    const source = makeTempSource();
    const filePath = writeFlat(source.certificate, 'bad-group.md', [
      'title: "Bad Group"',
      'order: 1',
      'image: "/x.webp"',
      'description: "d"',
      'group: "otro"',
      'tags: ["Networking"]',
    ]);

    let message = '';
    try {
      generateIndex(source);
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain(filePath);
    expect(message).toContain('otro');
    expect(message).toContain('certificaciones');
    expect(message).toContain('formacion');
    expect(message).toContain('eventos');
  });

  it('throws when a certificate has no tags or an empty tags list', () => {
    const source = makeTempSource();
    const noTagsPath = writeFlat(source.certificate, 'no-tags.md', [
      'title: "No Tags"',
      'order: 1',
      'image: "/x.webp"',
      'description: "d"',
      'group: "formacion"',
    ]);

    let message = '';
    try {
      generateIndex(source);
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain(noTagsPath);

    const emptyTagsRoot = makeTempSource();
    const emptyTagsPath = writeFlat(emptyTagsRoot.certificate, 'empty-tags.md', [
      'title: "Empty Tags"',
      'order: 1',
      'image: "/x.webp"',
      'description: "d"',
      'group: "formacion"',
      'tags: []',
    ]);

    let emptyMessage = '';
    try {
      generateIndex(emptyTagsRoot);
    } catch (error) {
      emptyMessage = (error as Error).message;
    }

    expect(emptyMessage).toContain(emptyTagsPath);
  });

  it('throws naming the file and the offending tag when a certificate tag is outside CERTIFICATE_TAGS', () => {
    const source = makeTempSource();
    const filePath = writeFlat(source.certificate, 'bad-tag.md', [
      'title: "Bad Tag"',
      'order: 1',
      'image: "/x.webp"',
      'description: "d"',
      'group: "formacion"',
      'tags: ["Not A Certificate Tag"]',
    ]);

    let message = '';
    try {
      generateIndex(source);
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain(filePath);
    expect(message).toContain('Not A Certificate Tag');
  });

  it('rejects a project tag from the certificate vocabulary (vocabularies are per-kind)', () => {
    const source = makeTempSource();
    const filePath = writeFlat(source.project, 'cert-tag.md', [
      'title: "Cert Tag"',
      'date: 2026-01-01',
      'image: "/x.webp"',
      'group: "scripts"',
      'tags: ["Incident Response"]',
    ]);

    let message = '';
    try {
      generateIndex(source);
    } catch (error) {
      message = (error as Error).message;
    }

    expect(message).toContain(filePath);
    expect(message).toContain('Incident Response');
  });

  it('indexes a fully valid project carrying its group and tags', () => {
    const source = makeTempSource();
    writeFlat(source.project, 'recon-tool.md', [
      'title: "Recon Tool"',
      'date: 2026-03-03',
      'image: "/projects/recon-tool/media/cover.webp"',
      'group: "herramientas"',
      'tags:',
      '  - Recon',
      '  - OSINT',
    ]);

    const index = generateIndex(source);

    expect(index).toHaveLength(1);
    expect(index[0].kind).toBe('project');
    expect(index[0].group).toBe('herramientas');
    expect(index[0].tags).toEqual(['Recon', 'OSINT']);
    expect(index[0].slug).toBe('recon-tool');
  });

  it('indexes a fully valid certificate carrying its group and tags', () => {
    const source = makeTempSource();
    writeFlat(source.certificate, 'oscp.md', [
      'title: "OSCP"',
      'order: 1',
      'image: "/certificates/oscp/media/cover.webp"',
      'description: "Offensive Security"',
      'group: "formacion"',
      'tags:',
      '  - Web Security',
      '  - Systems',
    ]);

    const index = generateIndex(source);

    expect(index).toHaveLength(1);
    expect(index[0].kind).toBe('certificate');
    expect(index[0].group).toBe('formacion');
    expect(index[0].tags).toEqual(['Web Security', 'Systems']);
    expect(index[0].slug).toBe('oscp');
  });

  it('skips drafts before validating group and tags (a draft needs no metadata)', () => {
    const source = makeTempSource();
    writeFlat(source.project, 'a-draft-project.md', ['draft: true', 'group: "otro"', 'tags: []']);
    writeFlat(source.certificate, 'b-draft-certificate.md', ['draft: true']);

    expect(generateIndex(source)).toEqual([]);
  });
});

describe('generateIndex byte-stable ordering (R3-byte-stability-readdir)', () => {
  it('orders equal-dated flat entries by filename even when readdir returns them scrambled', () => {
    const source = makeTempSource();
    // Same date for both files: nothing but the file-name tiebreak may decide.
    writeFlat(source.project, 'z.md', ['title: "Zed"', 'date: 2026-01-01', 'image: "/z.webp"', ...projectTaxonomy]);
    writeFlat(source.project, 'a.md', ['title: "Ay"', 'date: 2026-01-01', 'image: "/a.webp"', ...projectTaxonomy]);

    // POSIX does not guarantee readdirSync order: force the scrambled listing
    // ['z.md', 'a.md'] so the output must not inherit it.
    const originalReaddirSync = fs.readdirSync;
    vi.spyOn(fs, 'readdirSync').mockImplementation(
      ((dir: fs.PathLike): string[] => {
        if (String(dir) === source.project) return ['z.md', 'a.md'];
        return originalReaddirSync(dir) as unknown as string[];
      }) as unknown as typeof fs.readdirSync,
    );

    const slugs = generateIndex(source).map((item) => item.slug);

    expect(slugs).toEqual(['a', 'z']);
  });

  it('orders equal-dated platformed entries by filename even when readdir returns them scrambled', () => {
    const source = makeTempSource();
    writeWriteup(source.writeup, 'hackmyvm', 'z.md', ['title: "Zed"', 'date: 2026-01-01']);
    writeWriteup(source.writeup, 'hackmyvm', 'a.md', ['title: "Ay"', 'date: 2026-01-01']);

    const platformDir = path.join(source.writeup, 'hackmyvm');
    const originalReaddirSync = fs.readdirSync;
    vi.spyOn(fs, 'readdirSync').mockImplementation(
      ((dir: fs.PathLike): string[] => {
        if (String(dir) === platformDir) return ['z.md', 'a.md'];
        return originalReaddirSync(dir) as unknown as string[];
      }) as unknown as typeof fs.readdirSync,
    );

    const slugs = generateIndex(source).map((item) => item.slug);

    expect(slugs).toEqual(['a', 'z']);
  });
});

// S3: `categories` is typed `string[]` (types.ts Frontmatter) but frontmatter
// may carry a scalar or a mixed-type array. The generator NORMALIZES ON EMIT: a
// scalar becomes a one-element array, arrays keep their element order but every
// element is coerced to string, absent/empty stays absent.
describe('generateIndex categories normalization (S3)', () => {
  it('emits a scalar categories value as a one-element array', () => {
    const root = makeTempWriteupsDir();
    writeWriteup(root, 'tryhackme', 'jackpot.md', [
      'title: "Jackpot"',
      'date: 2026-11-08',
      'categories: TryHackMe',
    ]);

    const entry = generateIndex(root)[0];

    expect(entry.categories).toEqual(['TryHackMe']);
    expect(Array.isArray(entry.categories)).toBe(true);
  });

  it('passes an array categories value through unchanged', () => {
    const root = makeTempWriteupsDir();
    writeWriteup(root, 'hackmyvm', 'wave.md', [
      'title: "Wave"',
      'date: 2026-01-01',
      'categories: ["TryHackMe", "HackMyVM"]',
    ]);

    const entry = generateIndex(root)[0];

    expect(entry.categories).toEqual(['TryHackMe', 'HackMyVM']);
  });

  it('coerces non-string array elements to strings on emit', () => {
    const root = makeTempWriteupsDir();
    writeWriteup(root, 'hackmyvm', 'mixed.md', [
      'title: "Mixed"',
      'date: 2026-01-05',
      'categories: ["ok", 2]',
    ]);

    const entry = generateIndex(root)[0];

    expect(entry.categories).toEqual(['ok', '2']);
  });

  it('keeps absent or empty categories absent on emit', () => {
    const root = makeTempWriteupsDir();
    writeWriteup(root, 'hackmyvm', 'absent.md', ['title: "Absent"', 'date: 2026-01-01']);
    writeWriteup(root, 'hackmyvm', 'nullvalue.md', [
      'title: "Null value"',
      'date: 2026-01-02',
      'categories:',
    ]);
    writeWriteup(root, 'hackmyvm', 'emptystring.md', [
      'title: "Empty string"',
      'date: 2026-01-03',
      'categories: ""',
    ]);
    writeWriteup(root, 'hackmyvm', 'emptyarray.md', [
      'title: "Empty array"',
      'date: 2026-01-04',
      'categories: []',
    ]);

    const entries = generateIndex(root);

    expect(entries).toHaveLength(4);
    for (const entry of entries) {
      expect('categories' in entry).toBe(false);
    }
  });
});

// S3b/S4 invariant: the `prebuild` regen must never dirty the checkout — the
// committed public/index.json is exactly what `generateIndex` over the real
// content roots produces. `generateIndex` is pure (no writes), so this probe
// compares without touching the tree.
describe('committed public/index.json matches regeneration (S3b/S4 invariant)', () => {
  it('generateIndex over the real content reproduces the committed index', () => {
    const real = generateIndex({
      writeup: 'public/writeups',
      project: 'public/projects',
      certificate: 'public/certificates',
    });
    const committed = JSON.parse(fs.readFileSync('public/index.json', 'utf8'));
    expect(JSON.parse(JSON.stringify(real))).toEqual(committed);
    for (const entry of real) {
      if ('categories' in entry) expect(Array.isArray(entry.categories)).toBe(true);
    }
  });
});

describe('generate-index CLI', () => {
  it('writes the index and prints the generated count', () => {
    const root = makeTempWriteupsDir();
    writeWriteup(root, 'hackmyvm', 'one.md', ['title: "One"', 'date: 2026-01-01']);
    writeWriteup(root, 'hackmyvm', 'two.md', ['title: "Two"', 'date: 2026-01-02']);
    const outputFile = path.join(root, 'index.json');

    const result = runCliInChildProcess(root, outputFile);

    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe('Generated index.json with 2 writeups.');
    expect(JSON.parse(fs.readFileSync(outputFile, 'utf8'))).toHaveLength(2);
  });

  it('prints a one-line error to stderr and exits 1 on invalid metadata', () => {
    const root = makeTempWriteupsDir();
    const filePath = writeWriteup(root, 'hackmyvm', 'broken.md', ['date: 2026-01-01']);
    const outputFile = path.join(root, 'index.json');

    const result = runCliInChildProcess(root, outputFile);

    expect(result.status).toBe(1);
    expect(result.stderr).toContain(filePath);
    // Clean failure: exactly one stderr line, no stack trace, no half-written index.
    expect(result.stderr.trim().split('\n')).toHaveLength(1);
    expect(fs.existsSync(outputFile)).toBe(false);
  });
});
