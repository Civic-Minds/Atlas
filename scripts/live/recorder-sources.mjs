// CIV-3658: the repo files the Live recorder Worker (workers/gtfs-rt-archiver) bundles: its entry and every local file it
// imports, followed through. The daily deploy's parity step asks git which of these changed since the recorder's last
// deploy, so a hand-deployed recorder that has fallen behind main is reported. Prints one repo-relative path per line.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const RECORDER_ENTRY = 'workers/gtfs-rt-archiver/src/index.ts';
const IMPORT = /(?:from\s+|import\s*\(\s*|import\s+)['"](\.{1,2}\/[^'"]+)['"]/g;
const EXTENSIONS = ['', '.ts', '.tsx', '.mts', '.js', '.mjs', '.json', '/index.ts'];

function resolveImport(from, spec) {
  const base = resolve(dirname(from), spec);
  for (const candidate of [base, base.replace(/\.js$/, '')]) {
    for (const ext of EXTENSIONS) if (existsSync(candidate + ext) && !candidate.endsWith('/')) {
      const path = candidate + ext;
      if (/\.(ts|tsx|mts|js|mjs|json)$/.test(path)) return path;
    }
  }
  return null;
}

export function recorderSources(entry = RECORDER_ENTRY) {
  const seen = new Set();
  const queue = [resolve(ROOT, entry)];
  while (queue.length) {
    const file = queue.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    if (file.endsWith('.json')) continue;
    for (const [, spec] of readFileSync(file, 'utf8').matchAll(IMPORT)) {
      const target = resolveImport(file, spec);
      if (target && !seen.has(target)) queue.push(target);
    }
  }
  return [...seen].map(f => relative(ROOT, f)).sort();
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const f of recorderSources()) console.log(f);
}
