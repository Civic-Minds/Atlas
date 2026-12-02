/**
 * CIV-3786: sweep route cards for basic broken text ("to Route", blank figures, raw IDs, duplicated rows), with counts by
 * kind and agency. Read-only: reads release agency files, never writes to R2.
 *
 *   npx tsx scripts/audit/audit-card-text.ts [--out findings.json] [--dir <folder of <slug>.json>] [--slugs a,b]
 *
 * With no --dir it reads the live release (atlas/release.json) for every agency in public/data/index.json.
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { R2_PUBLIC_URL } from '../../shared/config.js';
import { normalizeRouteFilterFeatures } from '../../shared/routeHeadwayFilter';
import type { ShapeProperties } from '../../src/hooks/useIntervalStats';
import { cardTextFindings, type CardTextFinding } from './cardTextCheck';

const args = process.argv.slice(2);
const opt = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const out = opt('--out');
const dir = opt('--dir');
const only = new Set((opt('--slugs') ?? '').split(',').filter(Boolean));

async function getJson(url: string): Promise<{ features?: GeoJSON.Feature[]; releaseId?: string } | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
    return res.ok ? await res.json() : null;
  } catch { return null; }
}

/** Each agency's slug and a loader for its release file. */
async function sources(): Promise<Array<{ slug: string; load: () => Promise<{ features?: GeoJSON.Feature[] } | null> }>> {
  if (dir) {
    return readdirSync(dir).filter(f => f.endsWith('.json')).map(f => basename(f, '.json'))
      .filter(slug => only.size === 0 || only.has(slug))
      .map(slug => ({ slug, load: async () => JSON.parse(readFileSync(resolve(dir, `${slug}.json`), 'utf8')) }));
  }
  const pointer = await getJson(`${R2_PUBLIC_URL}/atlas/release.json?v=${Date.now().toString(36)}`);
  if (!pointer?.releaseId) throw new Error('No release id in atlas/release.json');
  const indexPath = resolve('public/data/index.json');
  if (!existsSync(indexPath)) throw new Error('public/data/index.json is missing (run npm run build:agency-index)');
  const index = JSON.parse(readFileSync(indexPath, 'utf8'));
  const slugs: string[] = (Array.isArray(index) ? index : index.agencies).map((a: { slug: string }) => a.slug);
  return slugs.filter(slug => only.size === 0 || only.has(slug))
    .map(slug => ({ slug, load: () => getJson(`${R2_PUBLIC_URL}/atlas/releases/${pointer.releaseId}/agencies/${slug}.json`) }));
}

export async function runCardTextAudit(): Promise<{ findings: CardTextFinding[]; agencies: number; failed: Array<{ slug: string; reason: string }> }> {
  const findings: CardTextFinding[] = [];
  const failed: Array<{ slug: string; reason: string }> = [];
  let agencies = 0;
  for (const { slug, load } of await sources()) {
    const j = await load();
    if (!j?.features) { failed.push({ slug, reason: 'no agency file' }); continue; }
    agencies++;
    try {
      normalizeRouteFilterFeatures(j.features as never);
      findings.push(...cardTextFindings(slug, j.features.map(f => f.properties as ShapeProperties), j.features));
    } catch (error) {
      failed.push({ slug, reason: error instanceof Error ? error.message : String(error) });
    }
  }
  return { findings, agencies, failed };
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('audit-card-text.ts')) {
  const { findings, agencies, failed } = await runCardTextAudit();
  const byKind = new Map<string, Map<string, number>>();
  for (const f of findings) {
    const m = byKind.get(f.kind) ?? byKind.set(f.kind, new Map()).get(f.kind)!;
    m.set(f.agency, (m.get(f.agency) ?? 0) + 1);
  }
  console.log(`${agencies} agencies read, ${findings.length} findings${failed.length ? `, ${failed.length} agencies not read` : ''}`);
  for (const [kind, m] of byKind) {
    const total = [...m.values()].reduce((a, b) => a + b, 0);
    console.log(`${kind}: ${total} in ${m.size} agencies (${[...m].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([a, n]) => `${a} ${n}`).join(', ')})`);
  }
  if (out) writeFileSync(out, JSON.stringify({ findings, failed }, null, 1));
}
