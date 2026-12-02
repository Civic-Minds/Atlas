/**
 * Local only: every measured gap at each stop of one Live route (the gaps-through-the-day chart), the -gaps.json file
 * scripts/live/live-segment-delay.ts writes beside the route analysis. Loaded by the full analysis only when it is shown.
 */
import { liveFiles } from './liveFiles.js';
import { liveFollowsRoute } from '../shared/livePollingConfig.js';

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}

async function handler(req: Request): Promise<Response> {
  const params = new URL(req.url, 'http://localhost').searchParams;
  const agency = params.get('agency')?.trim();
  const route = params.get('route')?.trim();
  // Whitelist: only a route Live follows (liveFollowsRoute, the one list: polled and analysed routes, CIV-3825) maps to a
  // file name, so no other path input reaches the filesystem.
  const slug = agency?.toLowerCase();
  if (!slug || !route || !liveFollowsRoute(slug, route)) return json({ status: 'unknown_route' }, 404);
  try {
    // The cloud's published files, or LIVE_SEGMENTS_DIR when set (CIV-2186).
    const raw = await liveFiles().read(`${slug}-${route}-gaps.json`);
    if (raw == null) return json({ status: 'no_analysis' });
    return json({ status: 'ready', ...JSON.parse(raw) });
  } catch {
    return json({ status: 'no_analysis' });
  }
}

export default { fetch: handler };
