import { execSync } from 'node:child_process';
import { build } from 'esbuild';
import { describe, expect, it } from 'vitest';

// #2067 (CIV-3691): no typecheck reads scripts/, so a script whose import was renamed or removed broke silently
// (build-bustang-connections.ts imported distanceMeters for two weeks after CIV-1592 removed it). Every script is bundled
// here, packages left out, so a missing file or export fails this test the day it happens.
const SCRIPTS = execSync('git ls-files scripts', { encoding: 'utf8' })
  .split('\n').filter(f => /\.(ts|mts|mjs)$/.test(f) && !/__tests__\/|\.test\.|\.d\.ts$/.test(f));

// Known broken, each with its issue; this list may only shrink.
const KNOWN_BROKEN: Record<string, string> = {
  'scripts/audit/audit-edge-transition-sample.ts': '#2068',
  'scripts/audit/compare-edge-transition-omaha.ts': '#2068',
};

async function bundleError(file: string): Promise<string | null> {
  try {
    await build({ entryPoints: [file], bundle: true, platform: 'node', format: 'esm', packages: 'external', write: false, logLevel: 'silent' });
    return null;
  } catch (e) {
    return (e as { errors?: { text: string }[] }).errors?.[0]?.text ?? String(e);
  }
}

describe('every script\'s imports resolve (#2067)', () => {
  it('bundles each script under scripts/', async () => {
    expect(SCRIPTS.length).toBeGreaterThan(100);
    const broken: string[] = [];
    for (const file of SCRIPTS) {
      const error = await bundleError(file);
      if (error && !KNOWN_BROKEN[file]) broken.push(`${file}: ${error}`);
    }
    expect(broken).toEqual([]);
  }, 120_000);

  it('lists only scripts that are still broken', async () => {
    for (const file of Object.keys(KNOWN_BROKEN)) {
      expect(SCRIPTS, file).toContain(file);
      expect(await bundleError(file), `${file} bundles now: take it off KNOWN_BROKEN`).not.toBeNull();
    }
  });

  it('catches the slip it was written for', async () => {
    expect(await bundleError('scripts/build/build-bustang-connections.ts')).toBeNull();
  });
});
