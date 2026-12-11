#!/usr/bin/env node
/**
 * Lint check (CIV-4750): runs ESLint (eslint.config.js) over src/, shared/, api/ and workers/. Any error fails
 * (rules-of-hooks). Two kinds of finding that exist today are listed per file in scripts/lint-baseline.json, which may
 * only shrink, like the copied-code baseline: exhaustive-deps warnings ("files") and imports of files .vercelignore
 * leaves out of the upload ("boundaries", CIV-5079). A file with more than its count fails, and a file with fewer fails
 * until the baseline is lowered.
 *
 * Usage:
 *   node scripts/audit/check-lint.mjs            check against the baseline (CI and merge checks, npm run check:lint)
 *   node scripts/audit/check-lint.mjs --list     also print every finding
 *   node scripts/audit/check-lint.mjs --shrink   rewrite the baseline with today's lower counts (never raises one)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(import.meta.dirname, '..', '..');
const BASELINE = join(ROOT, 'scripts', 'lint-baseline.json');
const DEPS_RULE = 'react-hooks/exhaustive-deps';
const BOUNDARY_RULE = 'atlas/import-boundary';
const args = process.argv.slice(2);

let ESLint;
try {
  ({ ESLint } = await import('eslint'));
} catch {
  console.error('check:lint: ESLint is not installed here. Run npm ci (or npm install) in the main checkout.');
  process.exit(1);
}

const results = await new ESLint({ cwd: ROOT }).lintFiles(['src', 'shared', 'api', 'workers']);
const counts = {};
const boundaryCounts = {};
const errors = [];
for (const result of results) {
  const file = relative(ROOT, result.filePath);
  for (const m of result.messages) {
    const line = `${file}:${m.line} ${m.ruleId ?? 'parse'}: ${m.message}`;
    if (args.includes('--list')) console.log(line);
    if (m.ruleId === DEPS_RULE && m.severity === 1) counts[file] = (counts[file] ?? 0) + 1;
    else if (m.ruleId === BOUNDARY_RULE) boundaryCounts[file] = (boundaryCounts[file] ?? 0) + 1;
    else errors.push(line);
  }
}

const baseline = JSON.parse(readFileSync(BASELINE, 'utf8'));
const listed = baseline.files ?? {};
const listedBoundaries = baseline.boundaries ?? {};
const lowered = (list, now) => Object.fromEntries(Object.entries(list).filter(([f]) => now[f]).map(([f, n]) => [f, Math.min(n, now[f])]));
const total = list => Object.values(list).reduce((a, b) => a + b, 0);

if (args.includes('--shrink')) {
  const files = lowered(listed, counts);
  const boundaries = lowered(listedBoundaries, boundaryCounts);
  writeFileSync(BASELINE, JSON.stringify({ ...baseline, files, boundaries }, null, 2) + '\n');
  console.log(`Baseline: ${total(listed)} -> ${total(files)} hook findings, ${total(listedBoundaries)} -> ${total(boundaries)} boundary imports.`);
  process.exit(0);
}

const grewIn = (now, list) => Object.entries(now).filter(([f, n]) => n > (list[f] ?? 0)).map(([f, n]) => `${f}: ${n} (baseline ${list[f] ?? 0})`);
const shrankIn = (now, list) => Object.entries(list).filter(([f, n]) => (now[f] ?? 0) < n).map(([f, n]) => `${f}: ${now[f] ?? 0} (baseline ${n})`);
const grew = grewIn(counts, listed);
const grewBoundaries = grewIn(boundaryCounts, listedBoundaries);
const shrank = [...shrankIn(counts, listed), ...shrankIn(boundaryCounts, listedBoundaries)];

for (const e of errors) console.error(`ERROR ${e}`);
if (grew.length) {
  console.error(`New ${DEPS_RULE} findings (run with --list to see them; add the dependency after checking the effect, or say why not):`);
  for (const g of grew) console.error(`  ${g}`);
}
if (grewBoundaries.length) {
  console.error(`New imports of files .vercelignore leaves out of the upload (${BOUNDARY_RULE}; run with --list to see them; move the shared code into shared/):`);
  for (const g of grewBoundaries) console.error(`  ${g}`);
}
if (shrank.length) {
  console.error('Baseline entries shrank or are gone: run node scripts/audit/check-lint.mjs --shrink and commit the baseline.');
  for (const s of shrank) console.error(`  ${s}`);
}
if (errors.length || grew.length || grewBoundaries.length || shrank.length) process.exit(1);
console.log(`No new lint findings (${results.length} files; ${total(counts)} hook and ${total(boundaryCounts)} boundary findings known).`);
