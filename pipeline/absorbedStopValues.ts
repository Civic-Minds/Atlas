import { type HeadwayByPeriod, type PeriodKey } from '../shared/config.js';
import type { GeoJsonFeature } from './geojson-types.js';
import type { AbsorbedPatterns } from './featureDedupe.js';
import type { computeRowStopValues } from './rowStopValues.js';

/** CIV-3943: what a row's absorbed-stop values read (moved from process-core so it stays under its size cap). */
export interface AbsorbedStopContext {
  feature: GeoJsonFeature;
  day: string;
  shortName: string;
  isMapless: boolean;
  absorbedShapesOf: Map<GeoJsonFeature, AbsorbedPatterns>;
  featureShapeId: Map<GeoJsonFeature, string>;
  stopDepsByShapeRoute: Map<string, Map<string, number[]>>;
  departuresOf: WeakMap<Map<string, number[]>, Map<string, number[]>>;
  childToParent: Map<string, string>;
  ownCoverageStopsOf: Map<GeoJsonFeature, string[]>;
  computeStopValues: ReturnType<typeof computeRowStopValues>['computeStopValues'];
}

/**
 * CIV-3943: the stops only the slot's absorbed patterns serve (not a station already on the drawn shape) get stop values
 * from those patterns' own departures: TTC 305 weekday draws shp-305-01, and shp-305-03's 10 trips on to Broadview at
 * Langley (1759) gave that stop no 305 row. Only the stop value fields: the drawn stop list (stopOrder), which the trip
 * counts, piece names and corridors read, and every row figure stay on the drawn shape.
 */
export function makeAbsorbedStopValues(ctx: AbsorbedStopContext) {
  const {
    feature, day, shortName, isMapless, absorbedShapesOf, featureShapeId, stopDepsByShapeRoute, departuresOf, childToParent,
    ownCoverageStopsOf, computeStopValues,
  } = ctx;
  return (drawnStations: ReadonlySet<string>) => {
    const absorbed = isMapless ? undefined : absorbedShapesOf.get(feature);
    if (!absorbed?.shapes.length) return;
    // A pattern's trips signed for the row's own destination only (the headsigns its slot took it under): another
    // row's trips that run the same shape go elsewhere and are not this row's buses (CIV-918; Brampton 15's
    // "BRAMALEA/INSPIRE" trips on a shape "BRAMALEA NORTH" absorbs). A pattern with no headsign reads the whole shape.
    const listsOf = (shapeId: string, headsigns: readonly string[]) => headsigns.length === 0
      ? [stopDepsByShapeRoute.get(`${shapeId}::${day}::${shortName}`)]
      : headsigns.map(headsign => stopDepsByShapeRoute.get(`${shapeId}::${day}::${shortName}::${headsign}`));
    const departures = new Map<string, number[]>();
    // CIV-4215: rated patterns first; a short-turn pattern's trips then count only at stops no rated pattern serves, so a
    // stop that already read the rated patterns keeps exactly that value (only stops with no value gain one).
    const ratedStops = new Set<string>();
    for (const pass of [false, true]) {
      for (const { shapeId, headsigns, shortTurn } of absorbed.shapes) {
        if ((shortTurn === true) !== pass) continue;
        for (const map of listsOf(shapeId, headsigns)) {
          if (!map) continue;
          const twin = departuresOf.get(map);
          for (const [stopId, times] of map) {
            if (drawnStations.has(childToParent.get(stopId) ?? stopId)) continue;
            if (pass && ratedStops.has(stopId)) continue;
            departures.set(stopId, [...(departures.get(stopId) ?? []), ...(twin ? twin.get(stopId) ?? [] : times)]);
          }
        }
      }
      if (!pass) for (const stopId of departures.keys()) ratedStops.add(stopId);
    }
    if (departures.size === 0) return;
    // The drawn pattern's own trips at those stops count too: a stop it serves but that isn't in its drawn station set
    // (off the drawn line) read only the absorbed patterns' trips, an undercount where both serve it (IndyGo 10).
    const drawnShape = featureShapeId.get(feature);
    for (const drawnMap of drawnShape ? listsOf(drawnShape, absorbed.drawnHeadsigns) : []) {
      if (!drawnMap) continue;
      const twin = departuresOf.get(drawnMap);
      for (const stopId of departures.keys()) {
        const own = twin ? twin.get(stopId) : drawnMap.get(stopId);
        if (own?.length) departures.set(stopId, [...departures.get(stopId)!, ...own]);
      }
    }
    for (const [stopId, times] of departures) departures.set(stopId, [...times].sort((a, b) => a - b));
    const values = computeStopValues(departures, departures, null);
    const stopHw = { ...(feature.properties.stopHeadways as Record<string, number> | undefined) };
    const periodHw = { ...(feature.properties.stopPeriodHeadways as Record<string, Partial<Record<PeriodKey, number>>> | undefined) };
    const coverageHw = { ...(feature.properties.stopPeriodCoverageHeadways as Record<string, HeadwayByPeriod> | undefined) };
    let added = 0;
    for (const stopId of [...departures.keys()].sort()) {
      // A stop the row already gives a value (a remapped platform of a drawn station, CIV-226) keeps its own.
      if ((departures.get(stopId)?.length ?? 0) === 0 || stopId in stopHw || stopId in coverageHw) continue;
      if (values.allStopHw[stopId] != null) stopHw[stopId] = values.allStopHw[stopId];
      const periods = values.allStopPeriodHw[stopId];
      if (periods && Object.keys(periods).length > 0) periodHw[stopId] = periods;
      coverageHw[stopId] = values.allStopPeriodCoverageHw[stopId];
      added++;
    }
    if (added === 0) return;
    ownCoverageStopsOf.set(feature, Object.keys((feature.properties.stopPeriodCoverageHeadways as Record<string, unknown> | undefined) ?? {}));
    feature.properties.stopHeadways = stopHw;
    if (Object.keys(periodHw).length > 0) feature.properties.stopPeriodHeadways = periodHw;
    feature.properties.stopPeriodCoverageHeadways = coverageHw;
  };
}
