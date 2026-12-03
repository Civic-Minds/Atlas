/**
 * CIV-3946 (CIV-3534 P13-a): how Nearby routes folds a route's rows into its one line, and the order the lines are
 * listed in. useNearbyRoutes reads each of a route's rows near the user (routeReading's list) and merges them here.
 */
import type { NearbyRoute } from '../hooks/useNearbyRoutes';
import { compareHeadwayThenNumber } from './sortCompare';

/** One row's reading, as routeReading's `list` gives it. */
export interface NearbyRouteReading {
  headway: number | null;
  limited: boolean;
  noRegular?: boolean;
  sharedHeadway?: number;
  wideRange?: true;
  edgeText?: string;
  colorHeadway?: number;
}

/** The stop the row was found at. */
export interface NearbyRouteStop {
  stopName: string;
  distanceMeters: number;
}

/**
 * The route's line after one more of its rows: the most frequent row gives the number and everything read with it
 * (shared range, edge words, dot colour); on a tie the row already there stays. "Limited" and "Irregular" hold only
 * while no row has a number. The nearest stop is kept.
 */
export function mergeNearbyRouteReading(existing: NearbyRoute, reading: NearbyRouteReading, stop: NearbyRouteStop): NearbyRoute {
  const next: NearbyRoute = { ...existing };
  if (reading.headway != null && (next.headway === null || reading.headway < next.headway)) {
    next.headway = reading.headway;
    next.sharedHeadway = reading.sharedHeadway;
    next.wideRange = reading.wideRange;
    next.edgeText = reading.edgeText;
    next.colorHeadway = reading.colorHeadway;
  }
  next.limited = next.headway == null && (next.limited || reading.limited);
  next.noRegular = next.headway == null && (next.noRegular === true || reading.noRegular === true);
  if (stop.distanceMeters < next.distanceMeters) {
    next.distanceMeters = stop.distanceMeters;
    next.nearestStopName = stop.stopName;
  }
  return next;
}

/** The list's order: most frequent first, then by route number (compareHeadwayThenNumber). */
export function sortNearbyRoutes(rows: readonly NearbyRoute[]): NearbyRoute[] {
  return [...rows].sort((a, b) => compareHeadwayThenNumber(
    { headway: a.headway, shortName: a.routeShortName, longName: a.routeLongName },
    { headway: b.headway, shortName: b.routeShortName, longName: b.routeLongName },
  ));
}
