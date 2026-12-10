// Pins the npm entry points of the content pipeline (quality-gaps S4): every
// CLI stays reachable as an npm script, and every build regenerates the
// committed content index first (fail-loud on invalid content).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as {
  scripts: Record<string, string>;
};

describe('package.json scripts — content pipeline entry points', () => {
  it('registers every content CLI and the typecheck as npm scripts', () => {
    expect(pkg.scripts['content:index']).toBe('node scripts/generate-index.js');
    expect(pkg.scripts['content:add']).toBe('node scripts/add-content.js');
    expect(pkg.scripts['content:edit']).toBe('node scripts/edit-content.js');
    expect(pkg.scripts['content:registry']).toBe('node scripts/registry.js');
    expect(pkg.scripts['typecheck']).toBe('tsc --noEmit');
  });

  it('regenerates the content index before every build (prebuild → content:index)', () => {
    expect(pkg.scripts['prebuild']).toBe('npm run content:index');
    expect(pkg.scripts['build']).toBe('vite build');
    // repo-health-fixes S2: local gate == CI gate — test includes typecheck.
    expect(pkg.scripts['test']).toBe('npm run typecheck && npm run build && vitest run');
  });
});
