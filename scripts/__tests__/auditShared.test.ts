import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { agencyIdPickFrom } from '../../pipeline/filterGtfs.js';
import type { ProcessOptions } from '../../pipeline/process-core.js';
import { auditProcessOptions, mapWithConcurrency } from '../audit/auditShared.js';

// CIV-4273 (CIV-3534): the audit scripts' copied helpers now live in scripts/audit/auditShared.ts. These pin the shared
// versions to the copies they replaced.
const root = resolve(import.meta.dirname, '..', '..');

// The copy audit-edge-transition-terminal.ts and reprocess-route-audit.ts each carried, word for word, less its
// edgeTransitionAudit: true (not a ProcessOptions field, so the pipeline typecheck rejects it; ignored at run time).
function oldProcessOptions(slug: string): ProcessOptions {
  const sourcePath = resolve(root, 'config/agencies', `${slug}.json`);
  const source = existsSync(sourcePath) ? JSON.parse(readFileSync(sourcePath, 'utf8')) as Record<string, unknown> : {};
  return {
    slug,
    force: true,
    agencyId: agencyIdPickFrom(source.agencyId),
    preprocess: typeof source.preprocess === 'string' || Array.isArray(source.preprocess) ? source.preprocess as ProcessOptions['preprocess'] : undefined,
    excludeRouteShortNames: Array.isArray(source.excludeRouteShortNames) ? source.excludeRouteShortNames as string[] : undefined,
    excludeTripHeadsigns: Array.isArray(source.excludeTripHeadsigns) ? source.excludeTripHeadsigns as string[] : undefined,
    mergeEquivalentShapeVariants: source.mergeEquivalentShapeVariants === true,
  };
}

// audit-agency-identity.ts's copy (audit-current-gtfs.ts's is the shared one, word for word).
async function oldMapWithConcurrency<T, R>(items: T[], concurrency: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = [];
  let next = 0;
  const worker = async () => {
    for (let index = next++; index < items.length; index = next++) results[index] = await fn(items[index]);
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return results;
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

describe('audit shared helpers (CIV-4273)', () => {
  it('auditProcessOptions matches the old copy for every agency config, and for a slug with no config', () => {
    const slugs = readdirSync(resolve(root, 'config/agencies')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
    expect(slugs.length).toBeGreaterThan(50);
    for (const slug of [...slugs, 'no-such-agency']) expect(auditProcessOptions(slug), slug).toEqual(oldProcessOptions(slug));
  });

  it('mapWithConcurrency keeps item order under uneven delays, like the old copy, and never runs more than asked', async () => {
    const items = Array.from({ length: 23 }, (_, i) => i);
    const delays = items.map(i => (i * 7) % 5);
    for (const concurrency of [1, 2, 3, 8, 40]) {
      let running = 0; let peak = 0;
      const fn = async (i: number) => { running++; peak = Math.max(peak, running); await sleep(delays[i]); running--; return `v${i}`; };
      const now = await mapWithConcurrency(items, concurrency, fn);
      expect(peak).toBeLessThanOrEqual(concurrency);
      expect(now).toEqual(await oldMapWithConcurrency(items, concurrency, fn));
      expect(now).toEqual(items.map(i => `v${i}`));
    }
    expect(await mapWithConcurrency([], 4, async x => x)).toEqual(await oldMapWithConcurrency([], 4, async x => x));
  });
});
