/**
 * CIV-4870: read-only probe. For each agency config, lists the archived GTFS zip reprocess would build from
 * (reprocessArchivePick) and the one restore-active-feeds would (restoreArchiveOrder), and where they differ, with the
 * restore pick's first service date so a not-yet-started feed shows. Reads the archive bucket only; writes nothing to R2.
 * Output: tmp/archive-pick-probe.tsv and a summary on stdout. Run by .github/workflows/archive-pick-probe.yml.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import '../loadEnv.js';
import { r2GetArchiveBuffer, r2ListArchiveObjects } from '../r2.js';
import { peekFeedDates } from '../archiveSelection.js';
import { reprocessArchivePick, restoreArchiveOrder, type ArchivePickAgency } from '../archivePick.js';
import { agencyTodayYmd } from '../../shared/feedAvailability.js';

type Agency = ArchivePickAgency & { slug: string; timezone?: string };

const dir = resolve('config/agencies');
const only = new Set((process.env.PROBE_SLUGS ?? '').split(/[\s,]+/).filter(Boolean));
const agencies: Agency[] = readdirSync(dir).filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(readFileSync(resolve(dir, f), 'utf8')) as Agency)
  .filter(a => a.slug && (only.size === 0 || only.has(a.slug)));

async function probe(agency: Agency): Promise<string[]> {
  const prefix = `gtfs/archive/${agency.slug}/`;
  const objects = await r2ListArchiveObjects(prefix);
  const zips = objects.filter(o => o.key.endsWith('.zip'));
  if (zips.length === 0) return [agency.slug, '0', '', '', 'no archive', '', '', ''];
  const today = agencyTodayYmd(agency as never);
  const cache = new Map<string, Buffer | null>();
  const get = async (key: string) => { if (!cache.has(key)) cache.set(key, await r2GetArchiveBuffer(key)); return cache.get(key)!; };
  const pick = await reprocessArchivePick(objects, agency, today, get);
  const candidates = [];
  for (const z of zips) {
    const body = await get(z.key);
    if (!body) continue;
    const d = await peekFeedDates(body);
    candidates.push({ key: z.key, info: { expiry: d.feedExpiry, version: d.feedVersion }, start: d.feedStart });
  }
  candidates.sort(restoreArchiveOrder);
  const restore = candidates.at(-1);
  const reprocessKey = pick && !('refuse' in pick) ? pick.key : '';
  const verdict = pick == null ? 'no archive' : 'refuse' in pick ? `reprocess refuses: ${pick.refuse}` : reprocessKey === restore?.key ? 'same' : 'differ';
  const notStarted = restore?.start && restore.start > today ? 'restore pick not started' : '';
  return [agency.slug, String(zips.length), reprocessKey.slice(prefix.length), (restore?.key ?? '').slice(prefix.length), verdict, restore?.start ?? '', notStarted, pick && !('refuse' in pick) ? pick.reason : ''];
}

const rows: string[][] = [];
const queue = [...agencies];
const workers = Array.from({ length: Number(process.env.PROBE_CONCURRENCY ?? 4) }, async () => {
  for (let a = queue.shift(); a; a = queue.shift()) {
    try { rows.push(await probe(a)); } catch (e) { rows.push([a.slug, '', '', '', `error: ${(e as Error).message}`, '', '', '']); }
  }
});
await Promise.all(workers);
rows.sort((a, b) => a[0].localeCompare(b[0]));
mkdirSync(resolve('tmp'), { recursive: true });
writeFileSync(resolve('tmp/archive-pick-probe.tsv'), ['slug\tzips\treprocess\trestore\tverdict\trestoreStart\tnote\treprocessReason', ...rows.map(r => r.join('\t'))].join('\n') + '\n');
const count = (f: (r: string[]) => boolean) => rows.filter(f).length;
console.log(`agencies ${rows.length}; same ${count(r => r[4] === 'same')}; differ ${count(r => r[4] === 'differ')}; reprocess refuses ${count(r => r[4].startsWith('reprocess refuses'))}; no archive ${count(r => r[4] === 'no archive')}; errors ${count(r => r[4].startsWith('error'))}; restore pick not started ${count(r => r[6] !== '')}`);
for (const r of rows.filter(r => r[4] === 'differ').slice(0, 40)) console.log(r.join('\t'));
