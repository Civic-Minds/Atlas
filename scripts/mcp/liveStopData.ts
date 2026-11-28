/**
 * CIV-3233: where stop_now reads a stop's live arrivals: the Live stop card's own reader (atlas-live-read /live/stop,
 * shared/computeLiveStop.ts on the agency's trip updates), so the MCP and the card read one calculation. The hosted
 * Worker calls it through its service binding (useLiveStopFetch); the local server over HTTP.
 */
import type { LiveStopResult } from '../../shared/computeLiveStop';
import { liveCloudUrl } from '../../shared/liveCloud';

type Fetch = (url: string, init?: RequestInit) => Promise<Response>;
let doFetch: Fetch = (url, init) => fetch(url, init);
/** The hosted Worker's binding to atlas-live-read (a Worker can't fetch another on workers.dev). */
export function useLiveStopFetch(f: Fetch): void { doFetch = f; }

/** One stop's live arrivals, as the card reads them, or null when the reader can't answer (no feed, unknown stop). */
export async function readLiveStop(slug: string, stopId: string): Promise<LiveStopResult | null> {
  try {
    // The reader limits calls per address; the MCP's own limits already apply, so it names itself.
    const res = await doFetch(liveCloudUrl('stop', { agency: slug, stop: stopId }), { headers: { 'x-real-ip': 'atlas-studio-mcp' } });
    return res.ok ? (await res.json()) as LiveStopResult : null;
  } catch { return null; }
}
