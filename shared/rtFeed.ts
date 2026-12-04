/**
 * CIV-4000: how Atlas reads a GTFS-realtime feed, in one place: the time limit (the archiver's and local-api's), the
 * API-key rule (a key in the URL under `apikey` unless the config names another parameter, or an `apikey` header) and
 * the decode options. The archiver (workers/gtfs-rt-archiver/src/fetchFeed.ts), the recorder's feed list
 * (shared/liveRecorderFeeds.ts) and local-api's fetch (local-api/rtFeedFetch.ts) all read these.
 */

/** Each fetch's time limit. */
export const FEED_TIMEOUT_MS = 15_000;
/** The URL parameter a key goes in when the config names none. */
export const DEFAULT_API_KEY_PARAM = 'apikey';
/** How a live feed is decoded: enums come out as their names ("STOPPED_AT"), not numbers. */
export const FEED_DECODE_OPTIONS = { longs: Number, enums: String, bytes: String } as const;

export interface FeedKeyOptions { apiKeyParam?: string; apiKeyParamName?: string; apiKeyHeader?: string }

/** The feed's URL and headers with its key, if any, put where the config says. */
export function withFeedKey(url: string, opts: FeedKeyOptions, headers: Record<string, string> = {}): { url: string; headers: Record<string, string> } {
  let finalUrl = url;
  const out = { ...headers };
  if (opts.apiKeyParam) {
    const name = opts.apiKeyParamName ?? DEFAULT_API_KEY_PARAM;
    finalUrl += `${finalUrl.includes('?') ? '&' : '?'}${name}=${encodeURIComponent(opts.apiKeyParam)}`;
  }
  if (opts.apiKeyHeader) out.apikey = opts.apiKeyHeader;
  return { url: finalUrl, headers: out };
}
