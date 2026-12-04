import { agencyFileCache } from './agencyFileCache.js';
import { publishedJson } from './publishedFiles.js';

/**
 * Route names by GTFS route_id for an agency, from its published route file (the one the map draws), for an agency the
 * Live map shows from the archiver's feed (CIV-2046), which has no polled-route config naming its routes. Read once per
 * agency and kept; a failed read is retried after a few minutes.
 */
export type RouteName = { shortName: string; displayName: string };

async function load(slug: string): Promise<Map<string, RouteName>> {
  const data = await publishedJson<{ features?: Array<{ properties?: { routeId?: string; routeShortName?: string; routeLongName?: string } }> }>(slug, '');
  const names = new Map<string, RouteName>();
  for (const f of data.features ?? []) {
    const p = f.properties;
    if (!p?.routeId || names.has(p.routeId)) continue;
    const short = p.routeShortName?.trim() || p.routeLongName?.trim() || p.routeId;
    names.set(p.routeId, { shortName: short, displayName: p.routeShortName?.trim() ? p.routeLongName?.trim() ?? '' : '' });
  }
  return names;
}

export const routeNames: (slug: string, now?: number) => Promise<Map<string, RouteName>> = agencyFileCache(load, () => new Map<string, RouteName>());
