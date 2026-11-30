// CIV-1092 refactor sweep: process each agency's local zip (no R2) and write its whole result as JSON,
// so the before and after runs can be compared file by file. Usage: tsx tmp/civ1092-sweep.ts <outDir> <slug>...
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { processGtfsBuffer } from '../pipeline/process-core';

const [outDir, ...slugs] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const feeds = resolve(import.meta.dirname, '../../_feeds');
const replacer = (_k: string, v: unknown) => (v instanceof Map ? Object.fromEntries(v) : v instanceof Set ? [...v] : v);

for (const slug of slugs) {
  const zips = readdirSync(resolve(feeds, slug)).filter(f => f.endsWith('.zip')).sort();
  const zip = zips[zips.length - 1];
  const t0 = Date.now();
  try {
    const result = await processGtfsBuffer(readFileSync(resolve(feeds, slug, zip)), undefined, { slug, force: true } as never);
    const json = JSON.stringify(result, replacer);
    writeFileSync(resolve(outDir, `${slug}.json`), json);
    console.log(slug, zip, createHash('sha256').update(json).digest('hex').slice(0, 16), `${json.length} bytes`, `${Math.round((Date.now() - t0) / 1000)}s`);
  } catch (e) {
    console.log(slug, zip, 'ERROR', (e as Error).message.slice(0, 200));
  }
}
