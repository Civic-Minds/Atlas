import { LIVE_POLLING_ROUTES, isLiveApiServable, liveConfigRouteIds } from '../shared/livePollingConfig.js';
import { routeNames as loadRouteNames } from './routeNames.js';
import { computeLiveStop } from '../shared/computeLiveStop.js';
import { isRateLimited, rateLimitWebResponse } from '../shared/rateLimit.js';
import { requestHeader } from '../shared/request.js';
import { fetchRtFeed } from './rtFeedFetch.js';
import type { FeedKeyOptions } from '../shared/rtFeed.js';

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

/** The agency's trip updates, decoded; null when the feed can't be read (local-api/rtFeedFetch.ts, CIV-4000). */
async function fetchTripUpdates(url: string, opts: FeedKeyOptions): Promise<{ entity?: any[] } | null> {
  const res = await fetchRtFeed(url, opts);
  return res.ok ? res.data : null;
}

async function handler(req: Request): Promise<Response> {
  const ip = requestHeader(req, 'x-real-ip') ?? requestHeader(req, 'x-forwarded-for')?.split(',')[0].trim() ?? '127.0.0.1';
  if (isRateLimited(ip)) return rateLimitWebResponse();

  const params = new URL(req.url, 'http://localhost').searchParams;
  const agency = params.get('agency')?.trim();
  const stop = params.get('stop')?.trim();
  if (!agency || !stop) return json({ error: 'agency and stop are required' }, 400);
  if (stop.length > 64) return json({ error: 'Invalid stop' }, 400);

  // SSRF guard: only agencies in the live config (with keys present) reach an upstream.
  if (!isLiveApiServable(agency)) return json({ error: 'Unknown, inactive, or unconfigured agency' }, 404);

  const configs = LIVE_POLLING_ROUTES.filter(c => c.slug === agency);
  const cfg = configs[0];
  // The listed route ids and the ones the agency's current route file gives each route's short name (#1696).
  const routeFile = await loadRouteNames(agency);
  const routeNames = new Map<string, string>();
  for (const c of configs) for (const id of liveConfigRouteIds(c, routeFile)) routeNames.set(id, c.displayRouteShortName);

  const feed = await fetchTripUpdates(cfg.tripUpdatesUrl, {
    apiKeyParam: cfg.apiKeyParamEnvVar ? process.env[cfg.apiKeyParamEnvVar] : undefined,
    apiKeyParamName: cfg.apiKeyParamName,
    apiKeyHeader: cfg.apiKeyHeaderEnvVar ? process.env[cfg.apiKeyHeaderEnvVar] : undefined,
  });
  if (!feed) return json({ error: "Can't reach this feed right now." }, 502);

  const now = Math.floor(Date.now() / 1000);
  return json(computeLiveStop(feed, stop, now, { routeNames }));
}

export default { fetch: handler };
