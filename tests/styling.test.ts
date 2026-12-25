import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel: string): string => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('matte editorial design system (src/index.css)', () => {
  const css = read('src/index.css');

  it('uses Tailwind v4 @import and matte nocturnal tokens in @theme', () => {
    expect(css).toContain('@import "tailwindcss";');
    expect(css).toContain('--color-background: #0C0F14;');
    expect(css).toContain('--color-surface: #13171F;');
    expect(css).toContain('--color-surface-elevated: #1A202B;');
    expect(css).toContain('--color-outline: #232A36;');
    expect(css).toContain('--color-primary: #60A7BF;');
    expect(css).toContain('--color-status-easy: #7BB07E;');
    expect(css).toContain('--color-status-warning: #C8A96A;');
    expect(css).toContain('--color-status-alert: #C87F84;');
  });

  it('defines matte editorial utilities and prefers-reduced-motion guard', () => {
    expect(css).toContain('.matte-aluminum');
    expect(css).toContain('.spotlight-card');
    expect(css).toContain('.film-grain-overlay');
    expect(css).toContain('.terminal-cursor');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
  });
});

describe('detail hero background', () => {
  it.each(['src/components/WriteupPage.tsx', 'src/components/ProjectPage.tsx'])(
    '%s renders the full-width hero background scrim without the full artwork lightbox',
    (file) => {
      const src = read(file);
      expect(src).toContain('bg-gradient-to-r from-[#0C0F14]');
      expect(src).toContain('bg-gradient-to-t from-[#0C0F14]');
      expect(src).not.toContain('viewFullArt');
      expect(src).not.toContain('createPortal(');
    }
  );
});

describe('clean contact links & retired legacy files', () => {
  it('contains no YouTube links or placeholders in AboutScreen, Footer, or i18n', () => {
    for (const file of [
      'src/components/AboutScreen.tsx',
      'src/components/Footer.tsx',
      'src/lib/i18n.ts',
    ]) {
      const src = read(file).toLowerCase();
      expect(src).not.toContain('youtube');
      expect(src).not.toContain('hacking noob');
      expect(src).not.toContain('pegar_url');
    }
  });

  it('has removed newfront/ and dead legacy files', () => {
    for (const dead of [
      'newfront',
      'tailwind.config.js',
      'src/components/ConstellationBackground.tsx',
      'src/components/HeroConstellation.tsx',
      'src/lib/reveal.ts',
      'src/lib/terminalData.ts',
    ]) {
      expect(fs.existsSync(path.join(ROOT, dead)), `${dead} should be deleted`).toBe(false);
    }
  });
});
