import { useMemo } from 'react';
import { routeKey } from './useIntervalStats';
import type { ShapeProperties, DayType, TimePeriod } from './useIntervalStats';
import { routeReading } from '../utils/routeReading';
import { routeLabels } from '../utils/format';
import { compareHeadwayThenNumber } from '../utils/sortCompare';
import { metresBetween, withinMetres } from '../../shared/geoDistance';
import { NEARBY_ROUTES_RADIUS_M } from '../../shared/rules/limits';
import { nearbyRouteGroupId } from '../utils/nearbyRouteGroups';


export interface NearbyRoute {
  rKey: string;
  routeShortName: string;
  /** Public short name; null when the feed only provides an internal route ID. */
  displayShortName: string | null;
  routeLongName: string | null;
  agencyName: string;
  agencySlug: string;
  headway: number | null;
  /** True when the row shows "limited" instead of a cadence (shared rule, #708). */
  limited: boolean;
  /** The filter finds no regular cadence in this period: shown as "Irregular", not a number. */
  noRegular?: boolean;
  /** Lower end of a shared-stretch range (display only). */
  sharedHeadway?: number;
  /** CIV-2909 / CIV-2967: how the range is read (routeListDisplay's flags, routeListBadgeLabel). */
  wideRange?: true;
  /** #1292: the card's late-start or early-end words when they explain the value (routeReading's list). */
  edgeText?: string;
  /** CIV-1447: the number the dot is coloured by, where slower than `headway`. */
  colorHeadway?: number;
  tier: string | null;
  nearestStopName: string;
  distanceMeters: number;
}

export function useNearbyRoutes(
  userLocation: { lat: number; lon: number } | null,
  layers: Record<string, GeoJSON.FeatureCollection>,
  currentDay: DayType,
  period: TimePeriod,
): NearbyRoute[] {
  return useMemo(() => {
    if (!userLocation) return [];
    const { lat, lon } = userLocation;

    // Collect stops within radius across all agencies
    type NearbyStop = {
      slug: string;
      stopName: string;
      routeIds: string[];
      distanceMeters: number;
    };
    const nearbyStops: NearbyStop[] = [];

    for (const [slug, fc] of Object.entries(layers)) {
      if (slug.endsWith('-corridors')) continue;
      for (const f of fc.features) {
        if (f.geometry.type !== 'Point') continue;
        const [flon, flat] = (f.geometry as GeoJSON.Point).coordinates;
        if (!withinMetres({ lat: flat, lon: flon }, { lat, lon }, NEARBY_ROUTES_RADIUS_M)) continue;
        const d = metresBetween({ lat, lon }, { lat: flat, lon: flon });
        const p = f.properties as unknown as ShapeProperties;
        if (!p.stopId || !(p as any).routeIds?.length) continue;
        nearbyStops.push({
          slug,
          stopName: p.stopName ?? '',
          routeIds: (p as any).routeIds as string[],
          distanceMeters: d,
        });
      }
    }

    if (nearbyStops.length === 0) return [];

    nearbyStops.sort((a, b) => a.distanceMeters - b.distanceMeters);

    // One row per route as the map keys it (agency + route_id), every active direction/branch included so the summary
    // matches the route card's best display metric. Routes sharing a number stay apart (#2075); a route split into one
    // route_id per direction stays one row (nearbyRouteGroupId).
    const routeMap = new Map<string, NearbyRoute>();
    const idsByNumber = new Map<string, Map<string, Set<string>>>();
    const sameNumberIds = (slug: string, shortName: string): Set<string> => {
      let bySlug = idsByNumber.get(slug);
      if (!bySlug) {
        bySlug = new Map();
        for (const f of layers[slug]?.features ?? []) {
          const p = f.properties as unknown as ShapeProperties;
          if ((p as any).stopId != null || !p.routeId) continue;
          const n = p.routeShortName || p.routeId;
          (bySlug.get(n) ?? bySlug.set(n, new Set()).get(n)!).add(p.routeId);
        }
        idsByNumber.set(slug, bySlug);
      }
      return bySlug.get(shortName) ?? new Set();
    };

    for (const stop of nearbyStops) {
      const routeIds = new Set(stop.routeIds);
      const { slug } = stop;

      for (const f of layers[slug]?.features ?? []) {
        // Route vs stop by properties, not geometry: routes with no map shape are Points too.
        const p = f.properties as unknown as ShapeProperties;
        if ((p as any).stopId != null) continue;
        if (!p.routeId || !routeIds.has(p.routeId)) continue;
        if (p.day !== undefined && p.day !== currentDay) continue;

        const shortName = p.routeShortName || p.routeId;
        const mapKey = `${slug}::${shortName}::${nearbyRouteGroupId(p.routeId, sameNumberIds(slug, shortName))}`;
        const rk = routeKey({ ...p, agencySlug: slug } as any);
        const routeFeatures = (layers[slug]?.features ?? [])
          .filter(candidate => {
            const candidateProps = candidate.properties as unknown as ShapeProperties;
            return (candidateProps as any).stopId == null &&
              candidateProps.routeId === p.routeId &&
              (candidateProps.day === undefined || candidateProps.day === currentDay);
          })
          .map(candidate => candidate.properties as unknown as ShapeProperties);
        const { headway, limited, sharedHeadway, wideRange, noRegular, edgeText, colorHeadway } = routeReading(routeFeatures, period).list;

        if (!routeMap.has(mapKey)) {
          const label = routeLabels({ shortName: p.routeShortName, longName: p.routeLongName as string | null, routeType: p.routeType, agencySlug: slug, agencyName: p.agencyName });
          routeMap.set(mapKey, {
            rKey: rk,
            routeShortName: shortName,
            // The same cleaned names as every other list: bold part, then the lighter name; a lone name is shown as the bold part.
            displayShortName: label.secondary ? label.primary : null,
            routeLongName: label.secondary ?? (label.primary || null),
            agencyName: p.agencyName || slug,
            agencySlug: slug,
            headway,
            limited,
            noRegular,
            sharedHeadway,
            ...(wideRange ? { wideRange } : {}),
            edgeText,
            colorHeadway,
            tier: (p.tier as string | null) ?? null,
            nearestStopName: stop.stopName,
            distanceMeters: stop.distanceMeters,
          });
        } else {
          const existing = routeMap.get(mapKey)!;
          if (headway != null && (existing.headway === null || headway < existing.headway)) {
            existing.headway = headway;
            existing.sharedHeadway = sharedHeadway;
            existing.wideRange = wideRange;
            existing.edgeText = edgeText;
            existing.colorHeadway = colorHeadway;
          }
          existing.limited = existing.headway == null && (existing.limited || limited);
          existing.noRegular = existing.headway == null && (existing.noRegular === true || noRegular === true);
          if (stop.distanceMeters < existing.distanceMeters) {
            existing.distanceMeters = stop.distanceMeters;
            existing.nearestStopName = stop.stopName;
          }
        }
      }
    }

    return Array.from(routeMap.values()).sort((a, b) => compareHeadwayThenNumber(
      { headway: a.headway, shortName: a.routeShortName, longName: a.routeLongName },
      { headway: b.headway, shortName: b.routeShortName, longName: b.routeLongName },
    ));
  }, [userLocation, layers, currentDay, period]);
}
