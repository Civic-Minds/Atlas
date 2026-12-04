/**
 * CIV-3834: the uptime check (.github/workflows/uptime-check.yml, every 15 minutes). One read-only GET each to the site,
 * the public data bucket, the hosted MCP and atlas-live-read. When one fails twice running (30 s apart), it opens one
 * GitHub issue, or updates the open one when what's down changes, and closes it when everything answers again.
 *
 *   npx tsx scripts/ops/uptime-check.ts [--dry-run]   (--dry-run: print the checks and what it would post; post nothing)
 *
 * The site sits behind Vercel's bot checkpoint, which answers a script with a challenge (429, x-vercel-mitigated:
 * challenge) rather than the page. That answer still shows the domain and Vercel's edge are up, so it counts as up;
 * a broken deployment behind the checkpoint can't be seen from here.
 */
import { pathToFileURL } from 'node:url';
import { LIVE_CLOUD_ORIGIN } from '../../shared/liveCloud.ts';
import { MCP_PILOT_ORIGIN } from '../../shared/mcpTesters.ts';
import { DEFAULT_R2_PUBLIC_URL, RELEASE_POINTER_KEY, SITE_URL } from '../../shared/rules/paths.ts';
import { INTERNAL_TEST_PARAM } from '../../src/lib/internalTest.ts';

export interface UptimeTarget { name: string; url: string; }

/**
 * Every request carries Atlas's own-visit marker (?atlas_internal=1, the app's existing flag), so no analytics counts
 * the check (Ryan, 2026-12-02: "it needs to have the flag to not add that visits to analytics").
 */
export function withInternalFlag(url: string): string {
  const u = new URL(url);
  u.searchParams.set(INTERNAL_TEST_PARAM, '1');
  return u.toString();
}

export const UPTIME_TARGETS: readonly UptimeTarget[] = [
  { name: 'Site', url: `${SITE_URL}/` },
  { name: 'Data (release pointer)', url: `${DEFAULT_R2_PUBLIC_URL}/${RELEASE_POINTER_KEY}` },
  { name: 'Hosted MCP', url: `${MCP_PILOT_ORIGIN}/health` },
  { name: 'Live read server (atlas-live-read)', url: `${LIVE_CLOUD_ORIGIN}/health` },
].map(t => ({ ...t, url: withInternalFlag(t.url) }));

export const UPTIME_ISSUE_TITLE = 'Uptime check: part of Atlas is not answering';
const FETCH_TIMEOUT_MS = 20_000;
const RETRY_AFTER_MS = 30_000;

/**
 * Why a response counts as down, or null when it is up. A bot challenge counts as up: the edge answered. That covers
 * Vercel's checkpoint on the site (429, x-vercel-mitigated: challenge) and Cloudflare's Bot Fight Mode on the data
 * bucket (403, cf-mitigated: challenge), which challenges every GitHub runner (#2170) and can't be skipped by a rule on
 * the free plan. A 403 without the challenge header is still down.
 */
export function downReason(status: number, mitigated: string | null): string | null {
  if (status >= 200 && status < 300) return null;
  if ((status === 429 || status === 403) && mitigated === 'challenge') return null;
  return `HTTP ${status}`;
}

/** The marker kept in the issue body: which checks were down when it was last updated. */
export function downMarker(names: readonly string[]): string {
  return `<!-- uptime-down: ${[...names].sort().join(' | ')} -->`;
}

export function markerNames(body: string | null | undefined): string[] {
  const m = /<!-- uptime-down: (.*?) -->/.exec(body ?? '');
  return m ? m[1].split(' | ').filter(Boolean) : [];
}

export type IssueAction =
  | { kind: 'none' }
  | { kind: 'open'; down: string[] }
  | { kind: 'update'; down: string[] }
  | { kind: 'close' };

/** What to do with the one uptime issue, from what's down now and the open issue (if any). */
export function issueAction(down: readonly string[], openIssueBody: string | null): IssueAction {
  const now = [...down].sort();
  if (openIssueBody === null) return now.length ? { kind: 'open', down: now } : { kind: 'none' };
  if (!now.length) return { kind: 'close' };
  const before = markerNames(openIssueBody);
  return before.join('|') === now.join('|') ? { kind: 'none' } : { kind: 'update', down: now };
}

export function issueBody(failures: readonly { name: string; url: string; reason: string }[], runUrl?: string): string {
  return [
    'The uptime check (CIV-3834) could not reach these, twice, 30 seconds apart:',
    '',
    ...failures.map(f => `- **${f.name}**: ${f.reason} (${f.url})`),
    '',
    ...(runUrl ? [`Run: ${runUrl}`, ''] : []),
    'This issue closes itself when everything answers again.',
    downMarker(failures.map(f => f.name)),
  ].join('\n');
}

async function check(target: UptimeTarget): Promise<string | null> {
  try {
    const res = await fetch(target.url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS), headers: { 'User-Agent': 'Atlas uptime check' } });
    await res.body?.cancel();
    return downReason(res.status, res.headers.get('x-vercel-mitigated') ?? res.headers.get('cf-mitigated'));
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

async function github(path: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
  });
  if (!res.ok) throw new Error(`GitHub ${init?.method ?? 'GET'} ${path}: HTTP ${res.status} ${await res.text()}`);
  return res;
}

async function main(): Promise<void> {
  const dryRun = process.argv.includes('--dry-run');
  const first = await Promise.all(UPTIME_TARGETS.map(check));
  const failures: { name: string; url: string; reason: string }[] = [];
  if (first.some(Boolean)) await new Promise(r => setTimeout(r, RETRY_AFTER_MS));
  for (const [i, target] of UPTIME_TARGETS.entries()) {
    const reason = first[i] ? await check(target) : null; // Only a check that failed is tried again.
    console.log(`${reason ? 'DOWN' : 'up  '} ${target.name}${reason ? `: ${reason}` : ''}`);
    if (reason) failures.push({ ...target, reason });
  }

  const runUrl = process.env.GITHUB_RUN_ID ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}` : undefined;
  const open = dryRun ? null : ((await (await github('/issues?state=open&creator=github-actions%5Bbot%5D&per_page=100')).json()) as { number: number; title: string; body: string | null; pull_request?: unknown }[])
    .find(i => !i.pull_request && i.title === UPTIME_ISSUE_TITLE) ?? null;
  const action = issueAction(failures.map(f => f.name), open ? open.body ?? '' : null);
  const body = issueBody(failures, runUrl);
  if (dryRun) { console.log(`Would ${action.kind === 'none' ? 'do nothing' : `${action.kind} the issue`}.${failures.length ? `\n\n${body}` : ''}`); return; }

  if (action.kind === 'open') {
    const created = (await (await github('/issues', { method: 'POST', body: JSON.stringify({ title: UPTIME_ISSUE_TITLE, body }) })).json()) as { number: number };
    console.log(`Opened #${created.number}.`);
  } else if (action.kind === 'update' && open) {
    await github(`/issues/${open.number}`, { method: 'PATCH', body: JSON.stringify({ body }) });
    await github(`/issues/${open.number}/comments`, { method: 'POST', body: JSON.stringify({ body: `Now down: ${action.down.join(', ')}.${runUrl ? ` Run: ${runUrl}` : ''}` }) });
    console.log(`Updated #${open.number}.`);
  } else if (action.kind === 'close' && open) {
    await github(`/issues/${open.number}/comments`, { method: 'POST', body: JSON.stringify({ body: `Everything answers again.${runUrl ? ` Run: ${runUrl}` : ''}` }) });
    await github(`/issues/${open.number}`, { method: 'PATCH', body: JSON.stringify({ state: 'closed', state_reason: 'completed' }) });
    console.log(`Closed #${open.number}: everything answers again.`);
  }
  // The run itself stays green: the issue is the alarm, so a red run every 15 minutes doesn't bury it.
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(error instanceof Error ? error.message : error); process.exit(1); });
}
