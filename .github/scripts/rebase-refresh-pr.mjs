#!/usr/bin/env node
/**
 * CIV-4641 (Atlas-Internal#1320): rebuild a bot pull request's branch on current main when main has moved under it and
 * the pull request conflicts, instead of the feeds it carries being dropped (the 12-07 weekly refresh: PR #2275 closed
 * on a conflict, 208 agencies' feed versions and dates never reached main).
 *
 * The branch is one bot commit on top of the main it was opened from. For each JSON file that commit changed, the keys
 * it changed (added, edited or removed, at the top level) are applied to main's current copy of the file; every other
 * key keeps main's value, so a config edit made on main meanwhile survives. A file the commit added is taken whole; a
 * file main has since deleted stays deleted. Non-JSON files are taken from the bot commit. Then one new commit on
 * main replaces the branch (force-pushed).
 *
 *   node .github/scripts/rebase-refresh-pr.mjs <branch> [--push]
 *
 * Without --push it only rebuilds the branch locally and prints what it did.
 */
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 }).trim();
const gitOr = (fallback, ...args) => { try { return git(...args); } catch { return fallback; } };

/** The keys `after` changed relative to `before` (top level), applied to `onto`. Exported for the test. */
export function applyChangedKeys(before, after, onto) {
  const out = { ...onto };
  for (const k of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const was = JSON.stringify(before[k]), now = JSON.stringify(after[k]);
    if (was === now) continue;
    if (!(k in after)) delete out[k];
    else out[k] = after[k];
  }
  // Keep main's key order, with keys the bot added at the end in the bot's order.
  const ordered = {};
  for (const k of Object.keys(onto)) if (k in out) ordered[k] = out[k];
  for (const k of Object.keys(after)) if (!(k in ordered) && k in out) ordered[k] = out[k];
  return ordered;
}

const stringify = (value, like) => JSON.stringify(value, null, 2) + (like.endsWith('\n') ? '\n' : '');

function main() {
  const [branch, ...rest] = process.argv.slice(2);
  if (!branch) { console.error('usage: rebase-refresh-pr.mjs <branch> [--push]'); process.exit(2); }
  const push = rest.includes('--push');
  git('fetch', '--quiet', 'origin', 'main', branch);
  const head = git('rev-parse', `origin/${branch}`);
  const base = git('rev-parse', `${head}^`);
  const subject = git('log', '-1', '--format=%s', head);
  const changed = git('diff', '--name-status', '--no-renames', base, head).split('\n').filter(Boolean).map(l => l.split('\t'));
  git('checkout', '--quiet', '-B', branch, 'origin/main');
  let merged = 0, taken = 0, skipped = 0;
  for (const [status, file] of changed) {
    const onMain = gitOr(null, 'show', `origin/main:${file}`);
    if (status === 'D') { if (onMain !== null) { git('rm', '--quiet', file); taken++; } continue; }
    const after = git('show', `${head}:${file}`);
    if (status === 'A' || !file.endsWith('.json')) {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, after.endsWith('\n') ? after : `${after}\n`);
      git('add', file); taken++; continue;
    }
    if (onMain === null) { skipped++; continue; }
    const before = git('show', `${base}:${file}`);
    const next = stringify(applyChangedKeys(JSON.parse(before), JSON.parse(after), JSON.parse(onMain)), `${onMain}\n`);
    writeFileSync(file, next);
    git('add', file); merged++;
  }
  if (!git('diff', '--cached', '--name-only')) {
    console.log(`Nothing left to carry: main already has every change ${branch} made.`);
    return;
  }
  git('-c', 'user.name=github-actions[bot]', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com', 'commit', '--quiet', '-m', subject);
  console.log(`Rebuilt ${branch} on main: ${merged} JSON files merged key by key, ${taken} taken whole, ${skipped} skipped (deleted on main).`);
  if (push) git('push', '--quiet', '--force', 'origin', `HEAD:${branch}`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
