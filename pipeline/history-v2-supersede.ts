#!/usr/bin/env npx tsx
/**
 * CIV-3209: write superseding sidecars for one agency's latest History period, from a pinned rebuild with today's code.
 *
 *   npx tsx pipeline/history-v2-supersede.ts --slug ttc --published <dir> --rebuilt <dir> [--out plan.json]
 *   ATLAS_HISTORY_V2=1 npx tsx pipeline/history-v2-supersede.ts ... --write --ticket CIV-3209
 *
 * <published>/history-v2/{slug}/{periodKey}.json are the published sidecars (history-v2-fetch-pinned.ts --latest-only),
 * <rebuilt>/history-v2/{slug}/{periodKey}.json the rebuild (backfill-history-v2.ts --pin-from, its full-rebuild/).
 * For the latest published period only (the entry History shows), routes whose figures differ (any headline or time of
 * day, periodFiguresChangedRoutes) are listed; with --write the rebuilt sidecar goes to
 * history-v2-superseding/{slug}/{periodKey}/{refDate}.json beside the first sidecar, which is never touched. Same
 * figures write nothing. A write needs ATLAS_HISTORY_V2=1 and an approval ticket listing the agency.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { HistoryV2Sidecar } from '../shared/historyV2.js';
import { latestSupersedingKeys, periodFiguresChangedRoutes, SUPERSEDING_PREFIX, supersedingKey } from './historyV2.js';
import { assertWriteGate, isEntryPoint, parseFlags } from './historyPublishLib.js';

/** CIV-3209: Ryan's go (2026-11-28, "write now as built"): the agencies whose latest period the estimate found changed. */
export const APPROVED_SUPERSEDING: Readonly<Record<string, readonly string[]>> = {
  'CIV-3209': [
    'cta', 'gcrta', 'lacmta', 'marta', 'mta-bus-company', 'nashvillemta', 'nyct-bus-bronx', 'nyct-bus-brooklyn',
    'nyct-bus-manhattan', 'nyct-bus-queens', 'nyct-subway', 'translink', 'ttc',
  ],
};

export function assertSupersedingApproved(ticket: string | undefined, slug: string): void {
  if (!ticket || !APPROVED_SUPERSEDING[ticket]?.includes(slug)) throw new Error(`--write refused: ${slug} is not approved for superseding sidecars under ${ticket ?? '(no ticket)'}`);
}

const readSidecars = (dir: string, slug: string): HistoryV2Sidecar[] => {
  const d = resolve(dir, 'history-v2', slug);
  if (!existsSync(d)) return [];
  return readdirSync(d).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(resolve(d, f), 'utf8')) as HistoryV2Sidecar);
};

/** The period History shows for an agency: its published sidecar with the latest refDate (period key breaks a tie). */
export function latestPublished(sidecars: readonly HistoryV2Sidecar[]): HistoryV2Sidecar | undefined {
  return [...sidecars].sort((a, b) => a.refDate.localeCompare(b.refDate) || a.periodKey.localeCompare(b.periodKey)).at(-1);
}

export interface SupersedePlan {
  slug: string;
  periodKey: string | null;
  keptRead: string | null;
  rebuiltRead: string | null;
  key: string | null;
  changed: Array<{ route: string; before: unknown; after: unknown }>;
  note: string;
}

export function planSupersede(slug: string, kept: HistoryV2Sidecar | undefined, rebuilt: HistoryV2Sidecar | undefined): SupersedePlan {
  const base = { slug, periodKey: kept?.periodKey ?? null, keptRead: kept?.refDate ?? null, rebuiltRead: rebuilt?.refDate ?? null, key: null, changed: [] };
  if (!kept) return { ...base, note: 'no published sidecar' };
  if (!rebuilt) return { ...base, note: `no rebuilt sidecar for period ${kept.periodKey}` };
  if (rebuilt.slug !== slug || rebuilt.periodKey !== kept.periodKey) return { ...base, note: `rebuilt sidecar is ${rebuilt.slug}/${rebuilt.periodKey}, not ${slug}/${kept.periodKey}` };
  const routes = periodFiguresChangedRoutes(kept.routes, rebuilt.routes);
  const pick = (r: HistoryV2Sidecar['routes'][string] | undefined) => (r ? { rep: r.rep, sat: r.sat, sun: r.sun } : null);
  return {
    ...base,
    key: routes.length > 0 ? supersedingKey(slug, kept.periodKey, rebuilt.refDate) : null,
    changed: routes.map(route => ({ route, before: pick(kept.routes[route]), after: pick(rebuilt.routes[route]) })),
    note: routes.length > 0 ? `${routes.length} route(s) changed` : 'same figures, nothing to write',
  };
}

async function main(): Promise<void> {
  await import('./loadEnv.js');
  const { values, bools } = parseFlags(process.argv.slice(2), ['--slug', '--published', '--rebuilt', '--out', '--ticket'], ['--write']);
  const slug = values['--slug'];
  if (!slug || !values['--published'] || !values['--rebuilt'] || !/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
    throw new Error('Usage: history-v2-supersede.ts --slug <slug> --published <dir> --rebuilt <dir> [--out plan.json] [--write --ticket CIV-3209]');
  }
  const write = bools.has('--write');
  assertWriteGate(write, process.env);
  if (write) assertSupersedingApproved(values['--ticket'], slug);

  let kept = latestPublished(readSidecars(values['--published'], slug));
  const r2 = write || process.env.R2_ACCESS_KEY_ID ? await import('./r2.js') : null;
  // A period superseded before: compare with its latest superseding sidecar, not the first.
  if (kept && r2) {
    const latest = latestSupersedingKeys(await r2.r2ListArchive(`${SUPERSEDING_PREFIX}${slug}/${kept.periodKey}/`)).get(`${slug}/${kept.periodKey}`);
    const raw = latest ? await r2.r2GetArchive(latest) : null;
    if (raw) { kept = JSON.parse(raw) as HistoryV2Sidecar; console.log(`${slug}: period ${kept.periodKey} already superseded (${latest}); comparing with it`); }
  }
  const rebuilt = kept ? readSidecars(values['--rebuilt'], slug).find(s => s.periodKey === kept!.periodKey) : undefined;
  const plan = planSupersede(slug, kept, rebuilt);
  console.log(`${slug}: period ${plan.periodKey ?? '-'} (kept read ${plan.keptRead ?? '-'}, rebuilt read ${plan.rebuiltRead ?? '-'}): ${plan.note}`);
  for (const c of plan.changed) console.log(`  ${c.route}: ${JSON.stringify(c.before)} -> ${JSON.stringify(c.after)}`);
  if (values['--out']) writeFileSync(values['--out'], JSON.stringify(plan, null, 2));
  if (!write || !plan.key || !rebuilt) { if (plan.key) console.log(`  dry run: would write ${plan.key}`); return; }

  const { r2ArchiveSink } = await import('./historyV2.js');
  const body = JSON.stringify(rebuilt);
  const put = await (await r2ArchiveSink()).put(plan.key, body);
  if (put === 'conflict') throw new Error(`${plan.key} already exists with other content; nothing written`);
  const back = await r2!.r2GetArchive(plan.key);
  if (back !== body) throw new Error(`${plan.key}: read-back differs from what was written`);
  console.log(`  ${put}: ${plan.key} (read back)`);
}

if (isEntryPoint(import.meta.url)) main().catch(err => { console.error(err instanceof Error ? err.message : err); process.exit(1); });
