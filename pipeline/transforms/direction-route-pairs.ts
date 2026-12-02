import type { GtfsData } from '../../types/gtfs.js';

/**
 * CIV-3788 (#2094): an agency that publishes each direction of a route as its own route_id, with no direction_id. STL
 * (Laval) gives route 12 as OCTO2612E (toward Pont-Viau) and OCTO2612O (toward Métro Cartier), so Atlas read each
 * direction as a route of its own and the slower direction never decided the route (FREQUENCY_RULES rules 4 and 11).
 *
 * The agency config names the route_id suffix pairs (STL: E/O and N/S). Two route_ids that differ only by a pair's
 * suffixes and share a short name are one route: the first suffix's trips become direction 0 and the second's direction
 * 1, all under the first route_id, and the route reads both long names, in that order. A pair is joined only while
 * neither route's trips carry a direction_id, so a feed that starts publishing directions is left as published and the
 * pair shows up as unpaired. No general rule: the suffixes are set per agency.
 */
export interface DirectionRoutePairs {
  /** Route_id suffix pairs: [direction 0, direction 1], e.g. [["E", "O"], ["N", "S"]]. */
  suffixes: Array<[string, string]>;
}

export interface DirectionRoutePairResult {
  gtfs: GtfsData;
  /** Routes joined from two route_ids. */
  paired: number;
  /** Route_ids ending in a configured suffix that found no partner (or carried a direction_id), left as published. */
  unpaired: string[];
}

export function pairDirectionRoutes(gtfs: GtfsData, config: DirectionRoutePairs): DirectionRoutePairResult {
  const routes = gtfs.routes ?? [];
  const trips = gtfs.trips ?? [];
  const byId = new Map(routes.map(r => [r.route_id, r]));
  const hasDirection = new Set(trips.filter(t => t.direction_id != null && String(t.direction_id).trim() !== '').map(t => t.route_id));
  const tripRoute = new Map<string, { routeId: string; direction: '0' | '1' }>();
  const dropRoutes = new Set<string>();
  const longNames = new Map<string, string>();
  const unpaired: string[] = [];
  const seen = new Set<string>();
  for (const route of routes) {
    for (const [a, b] of config.suffixes) {
      const id = route.route_id;
      const end = id.endsWith(a) ? a : id.endsWith(b) ? b : null;
      if (!end || seen.has(id)) continue;
      const stem = id.slice(0, id.length - end.length);
      const first = byId.get(stem + a);
      const second = byId.get(stem + b);
      const ok = first && second && (first.route_short_name ?? '') === (second.route_short_name ?? '')
        && !hasDirection.has(first.route_id) && !hasDirection.has(second.route_id);
      if (!ok) { unpaired.push(id); seen.add(id); continue; }
      seen.add(first.route_id); seen.add(second.route_id);
      tripRoute.set(first.route_id, { routeId: first.route_id, direction: '0' });
      tripRoute.set(second.route_id, { routeId: first.route_id, direction: '1' });
      dropRoutes.add(second.route_id);
      const names = [first.route_long_name, second.route_long_name].map(n => (n ?? '').trim()).filter(Boolean);
      longNames.set(first.route_id, [...new Set(names)].join(' – '));
    }
  }
  if (dropRoutes.size === 0) return { gtfs, paired: 0, unpaired };
  return {
    gtfs: {
      ...gtfs,
      routes: routes.filter(r => !dropRoutes.has(r.route_id)).map(r => (longNames.has(r.route_id) ? { ...r, route_long_name: longNames.get(r.route_id)! } : r)),
      trips: trips.map(t => {
        const to = tripRoute.get(t.route_id);
        return to ? { ...t, route_id: to.routeId, direction_id: to.direction } : t;
      }),
    },
    paired: dropRoutes.size,
    unpaired,
  };
}
