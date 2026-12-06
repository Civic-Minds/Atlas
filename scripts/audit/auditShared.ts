// Helpers shared by the audit scripts (CIV-3534 batch 3): each was copied into two scripts. Each script keeps its own
// fetch code and User-Agent.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { agencyIdPickFrom } from '../../pipeline/filterGtfs.js';
import type { ProcessOptions } from '../../pipeline/process-core.js';

const root = resolve(import.meta.dirname, '..', '..');

/** The processing options an edge-transition audit run uses for one agency, read from its config/agencies file. The old
 * copies also passed edgeTransitionAudit: true, an option process-core has never had (it came in with the research
 * import of 2026-10-01), so it was dropped here; it was ignored at run time either way. */
export function auditProcessOptions(slug: string): ProcessOptions {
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

/** fn over items with at most `concurrency` running at once; results keep the items' order. */
export async function mapWithConcurrency<T, R>(items: T[], concurrency: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = [];
  let next = 0;
  async function worker(): Promise<void> {
    while (true) {
      const index = next++;
      if (index >= items.length) return;
      results[index] = await fn(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()));
  return results;
}
