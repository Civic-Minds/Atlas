/**
 * Which route_ids Nearby routes shows as one row (#2075, CIV-3733).
 *
 * One row per route as the map keys it (agency + route_id), so different routes that share a number stay apart
 * (Metro St. Louis 1 Gold and 1 Main Street - State Street; JFK AirTrain's three lines; MTD 5 Green and Green Alternate).
 * The one exception keeps today's grouping: a route the feed splits into one route_id per direction, which shows as one
 * row. Laval STL is the case (OCTO2612E / OCTO2612O): exactly two route_ids under one number that differ only by a
 * last letter naming opposite directions. On the 2026-12-01 data that matched all 51 of STL's shared numbers and none
 * of the 53 elsewhere.
 */

const DIRECTION_SUFFIX = /^(.+?)([NSEWO])$/;
const OPPOSITE: Record<string, string> = { N: 'S', S: 'N', E: 'OW', W: 'E', O: 'E' };

/**
 * The row key part for `routeId` among `sameNumberIds` (every route_id the agency gives the same short name): the shared
 * base when the two form one route's per-direction pair, else the route_id itself.
 */
export function nearbyRouteGroupId(routeId: string, sameNumberIds: ReadonlySet<string>): string {
  if (sameNumberIds.size !== 2) return routeId;
  const own = DIRECTION_SUFFIX.exec(routeId);
  if (!own) return routeId;
  const other = [...sameNumberIds].find(id => id !== routeId);
  const theirs = other ? DIRECTION_SUFFIX.exec(other) : null;
  if (!theirs || theirs[1] !== own[1] || !OPPOSITE[own[2]].includes(theirs[2])) return routeId;
  return own[1];
}
