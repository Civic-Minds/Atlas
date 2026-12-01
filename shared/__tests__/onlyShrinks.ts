import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect } from 'vitest';

// CIV-3616 (refactor Phase 0, CIV-3534 §3): a baseline that can only shrink. Each guard counts what it finds today, by
// key (a file, a route, a pair); the count may go down or the key go away, never up, and no new key may appear. That
// checks every later refactor without forcing a value change now (a pass/fail gate would). When counts drop, lock the
// smaller numbers in with SHRINK_BASELINES=1 (rewrites the file with only the lower counts; it never raises or adds one).
export const BASELINE_DIR = join(__dirname, '../../scripts/__tests__/baselines');

export interface Baseline {
  /** What the guard counts and why the listed keys are allowed for now. */
  about: string;
  counts: Record<string, number>;
  /** Optional per-key note, e.g. the Linear item that fixes a known disagreement. */
  notes?: Record<string, string>;
}

export function readBaseline(name: string): Baseline {
  return JSON.parse(readFileSync(join(BASELINE_DIR, `${name}.json`), 'utf8')) as Baseline;
}

/** Fails on a new key or a count above the baseline; with SHRINK_BASELINES=1, writes back the lower counts. */
export function expectOnlyShrinks(name: string, found: Record<string, number>, seed?: Omit<Baseline, 'counts'>): void {
  const path = join(BASELINE_DIR, `${name}.json`);
  // A new guard's first run (SEED_BASELINES=1, no file yet) writes today's counts; after that the file only shrinks.
  if (!existsSync(path) && seed && process.env.SEED_BASELINES === '1') {
    const counts = Object.fromEntries(Object.entries(found).filter(([, n]) => n > 0).sort(([a], [b]) => a.localeCompare(b)));
    writeFileSync(path, JSON.stringify({ ...seed, counts }, null, 2) + '\n');
  }
  const baseline = readBaseline(name);
  const grew = Object.entries(found)
    .filter(([k, n]) => n > 0 && (baseline.counts[k] == null || n > baseline.counts[k]))
    .map(([k, n]) => `${k}: ${n}${baseline.counts[k] != null ? ` (baseline ${baseline.counts[k]})` : ' (new)'}`);
  if (process.env.SHRINK_BASELINES === '1') {
    const counts = Object.fromEntries(Object.entries(baseline.counts)
      .map(([k, n]) => [k, Math.min(n, found[k] ?? 0)] as const).filter(([, n]) => n > 0));
    const notes = baseline.notes && Object.fromEntries(Object.entries(baseline.notes).filter(([k]) => counts[k] != null));
    writeFileSync(join(BASELINE_DIR, `${name}.json`), JSON.stringify({ ...baseline, counts, ...(notes ? { notes } : {}) }, null, 2) + '\n');
  }
  expect(grew, `${name}: grew past its baseline (scripts/__tests__/baselines/${name}.json can only shrink)`).toEqual([]);
}

/** Code text with comments blanked, line numbers kept. */
export const stripComments = (text: string): string =>
  text.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, '')).replace(/(^|[^:'"`\w\\])\/\/.*$/gm, '$1');
