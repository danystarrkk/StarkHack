// Pins the CI gate contract (repo-health-fixes S1/S2):
//   1. every branch is verified on push (feature branches get a gate too, not
//      only after opening a PR against main);
//   2. the committed content index must match the generator output — CI
//      regenerates `public/index.json` and fails on drift, so a stale copy can
//      never hide behind the `prebuild` regeneration.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const ci = readFileSync('.github/workflows/ci.yml', 'utf8');

describe('ci.yml gate', () => {
  it('runs on pushes to every branch (push without a branch filter)', () => {
    // `on:\n  push:` with no `branches:` key below it = all branches.
    expect(ci).toMatch(/on:\s*\n\s*push:\s*\n/);
  });

  it('fails when the committed index.json drifts from the generator', () => {
    expect(ci).toContain('npm run content:index');
    expect(ci).toContain('git diff --exit-code -- public/index.json');
  });

  it('regenerates the index before building (freshness gate runs first)', () => {
    const freshness = ci.indexOf('git diff --exit-code -- public/index.json');
    const build = ci.indexOf('npm test');
    expect(freshness).toBeGreaterThan(-1);
    expect(build).toBeGreaterThan(-1);
    expect(freshness).toBeLessThan(build);
  });
});
