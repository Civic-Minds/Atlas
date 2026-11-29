#!/usr/bin/env npx tsx
/**
 * CIV-3267: the weekly watch for agency feed problems Atlas has reported (shared/data/reported-problems.json). Each
 * problem has a machine check; the job comments on the tracking issue (synced to Linear) the first week a problem reads
 * fixed, and once if it breaks again. Read-only towards agencies and Atlas data: it downloads public feeds and posts
 * only to its own GitHub issue. No R2 writes, no emails.
 *
 *   npx tsx scripts/feed-problem-watch.ts [--dry-run]
 *
 * GITHUB_TOKEN and GITHUB_REPOSITORY are needed to read and post comments (the workflow sets both). --dry-run prints
 * the checks and the comment it would post.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import JSZip from 'jszip';
import { peekFeedDates } from '../pipeline/archiveSelection.js';
import { recordedFeedExpiry } from '../pipeline/refreshMeta.js';
import { isEntryPoint } from '../pipeline/historyPublishLib.js';
import { compareDirections, rtTrips, staticTripsFromZip } from './live/rt-direction-check.js';
import { LIVE_ARCHIVE_POSITION_FEEDS, LIVE_ARCHIVE_TRIP_FEEDS } from '../shared/liveArchiveFeeds.js';

export type Check =
  | { type: 'feed-end-date'; slug: string }
  | { type: 'url-zip'; slug?: string; url?: string }
  | { type: 'rt-direction'; slug: string; routes: string[] }
  /** CIV-3279: a route's trips that start before a time of day (a trip coded 12 hours early). Fixed when none do. */
  | { type: 'early-trips'; slug: string; route: string; before: string };
export interface Problem { id: string; title: string; linear: string[]; check: Check }
export type Status = 'fixed' | 'broken';
export interface Result { id: string; status: Status | 'error'; detail: string }

const MARKER = /<!-- feed-watch:([a-z0-9-]+):(fixed|broken) -->/g;
const FETCH_TIMEOUT_MS = 120_000;

/** Each problem's last status the watch posted, from its comments' markers (oldest first). */
export function lastPosted(commentBodies: readonly string[]): Map<string, Status> {
  const out = new Map<string, Status>();
  for (const body of commentBodies) for (const m of body.matchAll(MARKER)) out.set(m[1], m[2] as Status);
  return out;
}

/**
 * What to post this week: a problem reading fixed that wasn't posted fixed before, and a problem reading broken whose
 * last post said fixed (a regression). A check that errored (feed unreachable for another reason) posts nothing.
 */
export function notices(results: readonly Result[], posted: ReadonlyMap<string, Status>): Array<Result & { status: Status; change: 'fixed' | 'broke again' }> {
  const out: Array<Result & { status: Status; change: 'fixed' | 'broke again' }> = [];
  for (const r of results) {
    if (r.status === 'fixed' && posted.get(r.id) !== 'fixed') out.push({ ...r, status: 'fixed', change: 'fixed' });
    else if (r.status === 'broken' && posted.get(r.id) === 'fixed') out.push({ ...r, status: 'broken', change: 'broke again' });
  }
  return out;
}

export function commentBody(list: ReadonlyArray<Result & { status: Status; change: string }>, problems: readonly Problem[], today: string): string {
  const byId = new Map(problems.map(p => [p.id, p]));
  const lines = list.map(n => {
    const p = byId.get(n.id)!;
    return `- **${p.title}**: ${n.change} (${n.detail}). Linear: ${p.linear.join(', ')}. <!-- feed-watch:${n.id}:${n.status} -->`;
  });
  return `Weekly feed problem watch, ${today}:\n\n${lines.join('\n')}\n\nA person should confirm before the agency's email item closes or Atlas changes anything.`;
}

const ymd = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, '');

async function download(url: string): Promise<{ ok: boolean; status: number; buf: Buffer | null }> {
  const res = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS), headers: { 'User-Agent': 'Atlas feed watch' } });
  return { ok: res.ok, status: res.status, buf: res.ok ? Buffer.from(await res.arrayBuffer()) : null };
}

const feedUrlOf = (slug: string) => (JSON.parse(readFileSync(resolve('config/agencies', `${slug}.json`), 'utf8')) as { feedUrl?: string }).feedUrl;

/** Trips on the route (by short name) whose first stop time is before `before` (HH:MM:SS), as "trip_id first-time". */
export async function earlyTrips(buf: Buffer, route: string, before: string): Promise<string[]> {
  const zip = await JSZip.loadAsync(buf);
  const rows = async (name: string): Promise<Array<Record<string, string>>> => {
    const text = (await zip.file(name)?.async('string'))?.replace(/^\uFEFF/, '') ?? '';
    const [head, ...lines] = text.split(/\r?\n/).filter(Boolean);
    const cols = (head ?? '').split(',');
    return lines.map(l => Object.fromEntries(l.split(',').map((v, i) => [cols[i], v.replace(/^"|"$/g, '')])));
  };
  const routeIds = new Set((await rows('routes.txt')).filter(r => r.route_short_name === route).map(r => r.route_id));
  const tripIds = new Set((await rows('trips.txt')).filter(t => routeIds.has(t.route_id)).map(t => t.trip_id));
  const first = new Map<string, { seq: number; time: string }>();
  for (const st of await rows('stop_times.txt')) {
    if (!tripIds.has(st.trip_id)) continue;
    const time = st.departure_time || st.arrival_time;
    const seq = Number(st.stop_sequence);
    if (!time) continue;
    const cur = first.get(st.trip_id);
    if (!cur || seq < cur.seq) first.set(st.trip_id, { seq, time });
  }
  const pad = (t: string) => t.padStart(8, '0');
  return [...first].filter(([, f]) => pad(f.time) < pad(before)).map(([id, f]) => `${id} ${f.time}`);
}

async function isGtfsZip(buf: Buffer): Promise<boolean> {
  try { const zip = await JSZip.loadAsync(buf); return Object.keys(zip.files).some(f => f.endsWith('trips.txt')); } catch { return false; }
}

export async function runCheck(p: Problem, today: string): Promise<Result> {
  const c = p.check;
  try {
    if (c.type === 'feed-end-date') {
      const url = feedUrlOf(c.slug);
      if (!url) return { id: p.id, status: 'error', detail: 'no feedUrl in the agency config' };
      const d = await download(url);
      if (!d.buf) return { id: p.id, status: 'broken', detail: `feed URL returned HTTP ${d.status}` };
      // The end Atlas itself records for the feed (feed_info, a placeholder calendar capped), so "fixed" means Atlas would show it current.
      const dates = await peekFeedDates(d.buf);
      const end = recordedFeedExpiry(dates.feedInfoEnd, dates.feedExpiry, today, dates.calendarOnlyEnd);
      return end && end >= today
        ? { id: p.id, status: 'fixed', detail: `the feed now runs to ${end}` }
        : { id: p.id, status: 'broken', detail: `the feed still ends ${end ?? 'with no dates'}` };
    }
    if (c.type === 'url-zip') {
      const url = c.url ?? (c.slug ? feedUrlOf(c.slug) : undefined);
      if (!url) return { id: p.id, status: 'error', detail: 'no URL' };
      const d = await download(url);
      if (!d.buf) return { id: p.id, status: 'broken', detail: `HTTP ${d.status}` };
      return (await isGtfsZip(d.buf))
        ? { id: p.id, status: 'fixed', detail: 'the URL now returns a GTFS zip' }
        : { id: p.id, status: 'broken', detail: 'the URL answers but not with a GTFS zip' };
    }
    if (c.type === 'early-trips') {
      const url = feedUrlOf(c.slug);
      const d = url ? await download(url) : null;
      if (!d?.buf) return { id: p.id, status: 'error', detail: 'feed unreachable' };
      const early = await earlyTrips(d.buf, c.route, c.before);
      return early.length === 0
        ? { id: p.id, status: 'fixed', detail: `no route ${c.route} trip starts before ${c.before.slice(0, 5)}` }
        : { id: p.id, status: 'broken', detail: `route ${c.route} still has ${early.join(', ')}` };
    }
    const url = feedUrlOf(c.slug);
    const d = url ? await download(url) : null;
    if (!d?.buf) return { id: p.id, status: 'error', detail: 'static feed unreachable' };
    const staticTrips = await staticTripsFromZip(d.buf);
    const feeds = [
      ...LIVE_ARCHIVE_POSITION_FEEDS.filter(f => f.slug === c.slug && !f.apiKeyHeader).map(f => ({ url: f.url, kind: 'positions' as const })),
      ...LIVE_ARCHIVE_TRIP_FEEDS.filter(f => f.slug === c.slug && !f.apiKeyHeader).map(f => ({ url: f.url, kind: 'trips' as const })),
    ];
    const want = new Set(c.routes);
    let compared = 0, mismatched = 0;
    for (const f of feeds) for (const row of compareDirections(staticTrips, await rtTrips(f.url, f.kind))) {
      if (!want.has(row.routeId)) continue;
      compared += row.compared; mismatched += row.mismatched;
    }
    if (!compared) return { id: p.id, status: 'error', detail: 'no trips on those routes to compare right now' };
    return mismatched === 0
      ? { id: p.id, status: 'fixed', detail: `${compared} trips compared, none mismatched` }
      : { id: p.id, status: 'broken', detail: `${mismatched} of ${compared} trips still mismatched` };
  } catch (err) {
    return { id: p.id, status: 'error', detail: err instanceof Error ? err.message.slice(0, 120) : 'failed' };
  }
}

async function github(path: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
  });
  if (!res.ok) throw new Error(`GitHub ${path}: HTTP ${res.status}`);
  return res;
}

async function main(): Promise<void> {
  const dryRun = process.argv.includes('--dry-run');
  const list = JSON.parse(readFileSync(resolve('shared/data/reported-problems.json'), 'utf8')) as { trackingIssue: number; problems: Problem[] };
  const today = ymd(new Date());
  const results: Result[] = [];
  for (const p of list.problems) {
    const r = await runCheck(p, today);
    results.push(r);
    console.log(`${r.status.padEnd(6)} ${p.id}: ${r.detail}`);
  }
  const bodies: string[] = [];
  if (!dryRun || process.env.GITHUB_TOKEN) {
    for (let page = 1; ; page++) {
      const batch = await (await github(`/issues/${list.trackingIssue}/comments?per_page=100&page=${page}`)).json() as Array<{ body?: string }>;
      bodies.push(...batch.map(c => c.body ?? ''));
      if (batch.length < 100) break;
    }
  }
  const todo = notices(results, lastPosted(bodies));
  if (!todo.length) { console.log('Nothing new to post.'); return; }
  const body = commentBody(todo, list.problems, `${today.slice(0, 4)}-${today.slice(4, 6)}-${today.slice(6)}`);
  if (dryRun) { console.log(`\nWould post on #${list.trackingIssue}:\n${body}`); return; }
  await github(`/issues/${list.trackingIssue}/comments`, { method: 'POST', body: JSON.stringify({ body }) });
  console.log(`Posted ${todo.length} change(s) on #${list.trackingIssue}.`);
}

if (isEntryPoint(import.meta.url)) main().catch(err => { console.error(err instanceof Error ? err.message : err); process.exit(1); });
