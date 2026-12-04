/**
 * CIV-2183 / #1741: one feed fetch for every archiver shard, with one short retry on a 5xx answer.
 *
 * opendata.hamilton.ca answers HTTP 530 (Cloudflare can't reach the origin) about one minute in twenty; a second try a
 * few seconds later, inside the same minute, usually gets the feed. Only server errors are retried: a 4xx, a timeout or a
 * network failure is returned or thrown as before, so a broken feed doesn't double its wall time every run.
 */

/** Each attempt's time limit: the one Atlas uses for every live feed (shared/rtFeed.ts, CIV-4000). */
import { FEED_TIMEOUT_MS } from '../../../shared/rtFeed';
export { FEED_TIMEOUT_MS };
/** Wait before the retry: long enough for a passing origin hiccup, short enough to stay inside the minute. */
export const FEED_RETRY_DELAY_MS = 3_000;
/** Retries after the first attempt (so at most two fetches a feed a run). */
export const FEED_RETRIES = 1;
/**
 * #1799: Cloudflare lets one invocation hold 6 connections open at once; more fetches wait in a queue while their
 * timeout already runs, so the last feeds of a busy run timed out (Burlington, last of eight agencies, missed about half
 * its slots). Fetches beyond this wait here, before their timeout starts.
 */
export const MAX_OPEN_FETCHES = 6;

/** Runs work with at most `max` at once; the rest wait their turn, before their timeout starts. */
export type FetchLimiter = <T>(work: () => Promise<T>) => Promise<T>;

/**
 * #1959 (CIV-3223): one limiter per cron run, never one per isolate. The count used to live at module level, so two runs
 * in the same isolate shared it (a run can last a full minute while the next one starts at :12): a run whose fetches
 * waited on a slot only the other run could free never started any (2 ms CPU), and the platform ended it about 47 s in
 * with nothing written, so the reader had no snapshot and Live showed "Unavailable". Make a limiter at the start of
 * each run (scheduled) and pass it down.
 */
export function createFetchLimiter(max = MAX_OPEN_FETCHES): FetchLimiter {
  let open = 0;
  const waiting: Array<() => void> = [];
  return async <T>(work: () => Promise<T>): Promise<T> => {
    if (open >= max) await new Promise<void>(resolve => waiting.push(resolve));
    open++;
    try { return await work(); } finally { open--; waiting.shift()?.(); }
  };
}

export interface FetchFeedOptions {
  headers?: Record<string, string>;
  /** Test hook: replaces the wait before a retry. */
  sleep?: (ms: number) => Promise<void>;
  /** The run's own limiter (createFetchLimiter). Without one, this fetch is not held back. */
  limit?: FetchLimiter;
}

const unlimited: FetchLimiter = work => work();
const defaultSleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

/** Fetches a feed, retrying a 5xx answer up to FEED_RETRIES times. Returns the last response; the caller checks `ok`. */
export async function fetchFeed(url: string, options: FetchFeedOptions = {}): Promise<Response> {
  const sleep = options.sleep ?? defaultSleep;
  for (let attempt = 0; ; attempt++) {
    // The body is read inside the slot too, so the connection stays counted until the feed is in.
    const res = await (options.limit ?? unlimited)(async () => {
      const r = await fetch(url, { headers: options.headers, signal: AbortSignal.timeout(FEED_TIMEOUT_MS) });
      return r.status >= 500 ? r : new Response(await r.arrayBuffer(), { status: r.status, statusText: r.statusText, headers: r.headers });
    });
    if (res.status < 500 || attempt >= FEED_RETRIES) return res;
    // Free the failed body before waiting so the connection can be reused.
    await res.body?.cancel();
    await sleep(FEED_RETRY_DELAY_MS);
  }
}
