import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  SocialIcon,
  inferSocialIconFromUrl,
  type SocialIconName,
} from '../src/components/SocialIcons';
import { Footer } from '../src/components/Footer';
import { AboutScreen } from '../src/components/AboutScreen';
import { ProjectPage } from '../src/components/ProjectPage';
import { WriteupPage } from '../src/components/WriteupPage';

describe('SocialIcon primitive', () => {
  const icons: SocialIconName[] = [
    'github',
    'linkedin',
    'email',
    'tryhackme',
    'hackmyvm',
    'external',
  ];

  it.each(icons)('renders %s as an accessible 16px monochrome SVG inheriting currentColor', (name) => {
    const html = renderToStaticMarkup(createElement(SocialIcon, { name }));
    expect(html).toContain('<svg');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('w-4 h-4');
    expect(html).toMatch(/(fill|stroke)="currentColor"/);
  });

  it('allows custom className overrides without losing accessibility attributes', () => {
    const html = renderToStaticMarkup(
      createElement(SocialIcon, { name: 'github', className: 'w-5 h-5 text-[#60A7BF]' })
    );
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('w-5 h-5');
    expect(html).toContain('text-[#60A7BF]');
  });
});

describe('inferSocialIconFromUrl', () => {
  it('maps known social, repository and CTF domains to the matching icon name', () => {
    expect(inferSocialIconFromUrl('https://github.com/danystarrkk/StarkHack')).toBe('github');
    expect(inferSocialIconFromUrl('https://www.linkedin.com/in/daniel-estrella-62ab62217')).toBe(
      'linkedin'
    );
    expect(inferSocialIconFromUrl('mailto:danielestrella17@gmail.com')).toBe('email');
    expect(inferSocialIconFromUrl('https://tryhackme.com/room/mrrobot')).toBe('tryhackme');
    expect(inferSocialIconFromUrl('https://hackmyvm.eu/machines/machine.php?vm=Wave')).toBe(
      'hackmyvm'
    );
  });

  it('falls back safely to external for other or malformed URLs', () => {
    expect(inferSocialIconFromUrl('https://nmap.org/')).toBe('external');
    expect(inferSocialIconFromUrl('https://evilgithub.com/repo')).toBe('external');
    expect(inferSocialIconFromUrl('not-a-valid-url')).toBe('external');
  });
});

describe('social and external link icon integration', () => {
  it('renders GitHub, LinkedIn, and Email icons with aligned flex layout in Footer', () => {
    const html = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Footer)));
    expect(html).toContain('inline-flex items-center gap-2');
    expect(html).toContain('data-social-icon="github"');
    expect(html).toContain('data-social-icon="linkedin"');
    expect(html).toContain('data-social-icon="email"');
  });

  it('renders GitHub, LinkedIn, and Email icons in AboutScreen contact card', () => {
    const html = renderToStaticMarkup(createElement(AboutScreen));
    expect(html).toContain('inline-flex items-center gap-2');
    expect(html).toContain('data-social-icon="github"');
    expect(html).toContain('data-social-icon="linkedin"');
    expect(html).toContain('data-social-icon="email"');
  });

  it('renders GitHub icon on ProjectPage repository button and domain icons on toolLinks', () => {
    const html = renderToStaticMarkup(
      createElement(ProjectPage, {
        project: {
          id: 'kalighost',
          title: 'KaliGhost',
          iconType: 'kernel',
          githubUrl: 'https://github.com/danystarrkk/KaliGhost',
          toolLinks: [
            { name: 'GitHub Repo', url: 'https://github.com/danystarrkk/KaliGhost', description: '' },
          ],
          readme: '# KaliGhost',
        },
        onBack: () => undefined,
      })
    );
    expect(html).toContain('data-social-icon="github"');
    expect(html).toContain('inline-flex items-center gap-2');
  });

  it('renders CTF platform icons for HackMyVM / TryHackMe machineLinks in WriteupPage', () => {
    const html = renderToStaticMarkup(
      createElement(WriteupPage, {
        writeup: {
          id: 'wave',
          title: 'Wave',
          iconType: 'wave',
          platformId: 'hackmyvm',
          markdownContent: '# Wave',
          machineLinks: [
            { title: 'HackMyVM Page', url: 'https://hackmyvm.eu/machines/machine.php?vm=Wave' },
            { title: 'TryHackMe Room', url: 'https://tryhackme.com/room/mrrobot' },
          ],
          toolLinks: [
            { name: 'Exploit Repo', url: 'https://github.com/danystarrkk/Hacking-Tools', description: '' },
          ],
        },
        onBack: () => undefined,
      })
    );
    expect(html).toContain('data-social-icon="hackmyvm"');
    expect(html).toContain('data-social-icon="tryhackme"');
    expect(html).toContain('data-social-icon="github"');
  });

  it('uses SocialIcon for GitHub repository links in ProjectsScreen', () => {
    const src = readFileSync(
      new URL('../src/components/ProjectsScreen.tsx', import.meta.url),
      'utf8'
    );
    expect(src).toContain("from './SocialIcons'");
    expect(src).toContain('<SocialIcon name="github"');
    expect(src).toContain('inline-flex items-center gap-2');
  });
});
