#!/usr/bin/env npx tsx
/**
 * CIV-3671 (the one-week bar, CIV-3490): the daily deploy run redeploys the Live recorder (atlas-live-recorder) by itself,
 * by Live's five rules, so it never runs old code for weeks:
 *   1. only when the files it bundles (scripts/live/recorder-sources.mjs, plus wrangler.recorder.toml) changed since the
 *      build its last deploy is stamped with (an unstamped or unknown build counts as changed);
 *   2. a wrangler dry run first: a bundle that fails is never uploaded;
 *   3. outside the hourly pack minutes (PACK_FIRST_MINUTE, one recording agency a minute, UTC), waiting them out;
 *   4. then each recording agency's newest snapshot is read until one lands after the deploy; none within
 *      SNAPSHOT_WAIT_MS rolls back to the version before and fails the run;
 *   5. run where `npm ci` has installed node_modules (the daily run does it first), since the bundle needs them.
 * A redeploy loses no minute: the recorder is a stateless cron Worker, and a run already going finishes on the old code.
 *
 *   npx tsx scripts/live/recorder-daily-deploy.ts [--check]   (--check: say what it would do, deploy nothing)
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { PACK_FIRST_MINUTE } from '../../workers/gtfs-rt-archiver/src/v2';
import { RECORDER_SLUGS } from '../../shared/liveArchiveFeeds';
import { LIVE_V2_PREFIX } from '../../shared/liveSlots';
import { DEFAULT_LIVE_ARCHIVE_BUCKET } from '../../shared/rules/live';
// @ts-expect-error plain .mjs script, no types
import { recorderSources } from './recorder-sources.mjs';
import { cloudflareClient, newestObject } from '../audit/audit-live-state';

export const RECORDER_WORKER = 'atlas-live-recorder';
export const RECORDER_TOML = 'workers/gtfs-rt-archiver/wrangler.recorder.toml';
const WORKER_DIR = 'workers/gtfs-rt-archiver';
const WRANGLER = ['--yes', 'wrangler@4.164.0'];
/** How long a new build has to write its first snapshot before it's rolled back. */
export const SNAPSHOT_WAIT_MS = 4 * 60_000;

// ---------- pure parts (unit-tested) ----------

/** The UTC minutes the recorder packs the hour before: one recording agency a minute from PACK_FIRST_MINUTE. */
export function packMinutes(agencies: number = RECORDER_SLUGS.length): { first: number; last: number } {
  return { first: PACK_FIRST_MINUTE, last: PACK_FIRST_MINUTE + Math.max(agencies, 1) - 1 };
}

/** Milliseconds to wait from `nowMs` until the clock is past the pack minutes (0 when it already is). */
export function waitOutPackMinutes(nowMs: number, window = packMinutes()): number {
  const d = new Date(nowMs);
  const minute = d.getUTCMinutes();
  if (minute < window.first || minute > window.last) return 0;
  const clear = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours(), window.last + 1);
  return clear - nowMs;
}

export interface RecorderDeployment { id: string; created_on: string; annotations?: Record<string, string>; versions?: { version_id: string }[] }

/** The build (commit) the latest deployment is stamped with by deploy-recorder.sh's "build <sha>" message, and the version before it. */
export function latestBuild(deployments: RecorderDeployment[]): { sha: string | null; createdOn: string | null; previousVersion: string | null } {
  const sorted = [...deployments].sort((a, b) => a.created_on.localeCompare(b.created_on));
  const latest = sorted.at(-1);
  const before = sorted.at(-2);
  const sha = /build ([0-9a-f]{40})/.exec(latest?.annotations?.['workers/message'] ?? '')?.[1] ?? null;
  return { sha, createdOn: latest?.created_on ?? null, previousVersion: before?.versions?.[0]?.version_id ?? null };
}

export type DeployDecision = { deploy: true; reason: string } | { deploy: false; reason: string };

/**
 * Rule 1, the changed-files gate. `stamp` is the deployed build's commit when the deploy is stamped and that commit is in
 * this checkout's history, else null; `changed` lists the recorder's files that differ between it and HEAD.
 */
export function deployDecision(stamp: string | null, changed: readonly string[]): DeployDecision {
  if (stamp == null) return { deploy: true, reason: 'its running build is unstamped or not in this history, so its files can\'t be compared' };
  if (changed.length === 0) return { deploy: false, reason: `it runs ${stamp.slice(0, 9)} and none of the files it bundles changed since` };
  return { deploy: true, reason: `${changed.length} of its file(s) changed since ${stamp.slice(0, 9)}: ${changed.join(', ')}` };
}

/**
 * Rule 1's file list: the recorder's files among `git diff --name-only` output. CIV-3778 (code scanning alert 60): git is
 * asked for every changed name and the list is filtered here, so no path built from this script's location reaches the
 * command line.
 */
export function changedRecorderFiles(diffNames: string, files: readonly string[]): string[] {
  const recorder = new Set(files);
  return [...new Set(diffNames.split('\n').filter(name => recorder.has(name)))].sort();
}

/** True when any snapshot is newer than the deploy: the new build is recording. */
export function recordedSince(newest: readonly (string | null)[], deployedAtMs: number): boolean {
  return newest.some(t => t != null && Date.parse(t) > deployedAtMs);
}

// ---------- the run ----------

const run = (cmd: string, args: string[], cwd = '.') => execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

async function main() {
  const checkOnly = process.argv.includes('--check');
  if (!existsSync('node_modules')) throw new Error('No node_modules here: run npm ci first (the recorder\'s bundle needs them).');

  const { sha, createdOn, previousVersion } = latestBuild(JSON.parse(run('npx', [...WRANGLER, 'deployments', 'list', '--name', RECORDER_WORKER, '--json'], WORKER_DIR)));
  const known = sha != null && (() => { try { run('git', ['cat-file', '-e', `${sha}^{commit}`]); return true; } catch { return false; } })();
  const files: string[] = [...recorderSources(), RECORDER_TOML];
  const changed = known ? changedRecorderFiles(run('git', ['diff', '--name-only', '--no-renames', sha!, 'HEAD']), files) : [];
  const decision = deployDecision(known ? sha : null, changed);
  console.log(`Live recorder (deployed ${createdOn ?? 'never'}): ${decision.deploy ? 'deploying' : 'not deploying'}: ${decision.reason}.`);
  if (!decision.deploy || checkOnly) return;

  // Rule 2: the bundle must build before anything is uploaded.
  run('npx', [...WRANGLER, 'deploy', '-c', 'wrangler.recorder.toml', '--dry-run', '--outdir', '../../tmp/recorder-dry-run'], WORKER_DIR);
  console.log('Dry run bundled.');

  // Rule 3: never in the pack minutes.
  const wait = waitOutPackMinutes(Date.now());
  if (wait > 0) { console.log(`In the pack minutes (:${String(packMinutes().first).padStart(2, '0')}–:${packMinutes().last} UTC): waiting ${Math.ceil(wait / 1000)} s.`); await sleep(wait + 5_000); }

  const deployedAt = Date.now();
  run('bash', ['scripts/live/deploy-recorder.sh']);
  console.log(`Deployed ${RECORDER_WORKER} at ${new Date(deployedAt).toISOString()}.`);

  // Rule 4: a snapshot from the new build, or roll back.
  const { get, account } = await cloudflareClient();
  for (const until = deployedAt + SNAPSHOT_WAIT_MS; Date.now() < until;) {
    await sleep(30_000);
    const newest = await Promise.all(RECORDER_SLUGS.map(slug => newestObject(get, account, DEFAULT_LIVE_ARCHIVE_BUCKET, `${LIVE_V2_PREFIX}/${slug}/`).then(o => o?.last_modified ?? null).catch(() => null)));
    if (recordedSince(newest, deployedAt)) { console.log('The new build is recording: a snapshot landed after the deploy.'); return; }
  }
  if (!previousVersion) throw new Error('No snapshot after the deploy, and no earlier version to roll back to.');
  run('npx', [...WRANGLER, 'rollback', previousVersion, '--name', RECORDER_WORKER, '--message', 'CIV-3671: no snapshot after the daily deploy', '--yes'], WORKER_DIR);
  throw new Error(`No snapshot within ${SNAPSHOT_WAIT_MS / 60_000} min of the deploy: rolled ${RECORDER_WORKER} back to ${previousVersion}.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(e => { console.error(`::error::${e instanceof Error ? e.message : e}`); process.exit(1); });
}
