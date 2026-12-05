// Stop-map choice of processGtfsBuffer's stop rows (CIV-4117, split from process-core.ts, CIV-4106): which departure
// map a feature's stop values read (its shape, its headsign or its route direction group).
import { headlineWindowValue } from './headway-utils.js';
import { WEEKDAYS, type DayName } from '../types/gtfs.js';
import type { GeoJsonFeature } from './geojson-types.js';

type StopDeps = Map<string, Map<string, number[]>>;

export interface StopMapChoiceContext {
  feature: GeoJsonFeature;
  shortName: string;
  dirId: string;
  day: string;
  stopMap: Map<string, number[]>;
  featureHeadsign: string | null;
  railRouteIds: ReadonlySet<string>;
  stopDepsByHeadsignGroup: StopDeps;
  stopDepsByShapeGroup: StopDeps;
  featureShapeId: ReadonlyMap<GeoJsonFeature, string>;
  representativeWeekday: { group: ReadonlyMap<string, DayName>; headsign: ReadonlyMap<string, DayName>; shape: ReadonlyMap<string, DayName> };
  weekdayCounts: { group: ReadonlyMap<string, number[]>; headsign: ReadonlyMap<string, number[]>; shape: ReadonlyMap<string, number[]> };
}

export function chooseStopMap(ctx: StopMapChoiceContext) {
  const { feature, shortName, dirId, day, stopMap, featureHeadsign, railRouteIds, stopDepsByHeadsignGroup, stopDepsByShapeGroup, featureShapeId, representativeWeekday, weekdayCounts } = ctx;
  // The train destination reading (CIV-2025, #1712): a train line reads its headsign's map first.
  const railFeature = railRouteIds.has(feature.properties.routeId as string);
  const headsignMap = featureHeadsign
    ? stopDepsByHeadsignGroup.get(`${shortName}::${dirId}::${day}::${featureHeadsign}`)
    : undefined;
  // Shape-scoped is the most specific: prefer it whenever this feature's shape has its
  // own departure history, since headsign text can be reused across genuinely different
  // physical patterns (NRT 301/401 reuse one generic headsign for unrelated shapes).
  const featureShape = featureShapeId.get(feature);
  // Weekday: a shape map describes its own served weekday (#710). When the shape does not
  // run on the route direction's representative weekday, the feature's stop and terminal
  // values come from a different day than the rest of the route (capmetro 550: a
  // Friday-only shape won the Weekday headline and its 3-5 Friday trips set it to 240/336
  // instead of the Mon-Thu timetable). Such a feature reads the headsign map instead (on
  // the headsign's own typical weekday), then the group map, as before the weekday union
  // (#595). The skip needs all of:
  // - the shape has fewer than two departures on the group's representative weekday, so a
  //   shape that runs every weekday keeps its own map even when its tie-break picked
  //   another day (TTC: shape Monday, group Tuesday);
  // - it runs on at most two weekdays, or on none of the route's typical weekdays (those
  //   with the representative day's count), so a Mon/Wed/Fri branch keeps its own data
  //   and is never replaced by a shared trunk headsign pool;
  // - it is a fragment of its own day's service (under half the direction's departures
  //   that day). A shape that carries its day, such as cata-state-college VE's Friday
  //   pattern (31 of 32 trips) or LANTA's one shape per weekday, still describes the
  //   route and keeps its own data (#710).
  const groupKey = `${shortName}::${dirId}`;
  const groupWeekday = day === 'Weekday' ? representativeWeekday.group.get(groupKey) : undefined;
  const shapeCountsByWeekday = groupWeekday != null && featureShape ? weekdayCounts.shape.get(featureShape) : undefined;
  const shapeOwnWeekday = featureShape ? representativeWeekday.shape.get(featureShape) : undefined;
  const groupCountsByWeekday = weekdayCounts.group.get(groupKey);
  const typicalWeekdayCount = groupWeekday != null && groupCountsByWeekday != null ? groupCountsByWeekday[WEEKDAYS.indexOf(groupWeekday)] : 0;
  const shapeServedWeekdays = shapeCountsByWeekday ? shapeCountsByWeekday.filter(count => count >= 2).length : 0;
  const shapeOnTypicalWeekday = shapeCountsByWeekday != null && groupCountsByWeekday != null
    && WEEKDAYS.some((_, index) => groupCountsByWeekday[index] === typicalWeekdayCount && shapeCountsByWeekday[index] >= 2);
  const shapeOffRepresentativeDay = groupWeekday != null && shapeCountsByWeekday != null
    && shapeCountsByWeekday[WEEKDAYS.indexOf(groupWeekday)] < 2
    && (shapeServedWeekdays <= 2 || !shapeOnTypicalWeekday)
    && shapeOwnWeekday != null && groupCountsByWeekday != null
    && shapeCountsByWeekday[WEEKDAYS.indexOf(shapeOwnWeekday)] * 2 < groupCountsByWeekday[WEEKDAYS.indexOf(shapeOwnWeekday)];
  // A Weekday feature whose shape is a minor fragment of its own headsign (under half the
  // headsign's departures on the shape's day) and too thin to give any stop a headway would
  // keep the fragment's phase-2 value as its headline, since Step 4 never runs (capmetro
  // 550 SB, fresh feed: CapMetro gives nearly every trip its own shape, and shape 4610,
  // 5 of 16 Mon-Thu Downtown trips, set 222 against a timetable every 45-50). Such a
  // feature reads its own headsign's pool, which is the same displayed destination. Only
  // when the headsign's trips run exactly the shape's stops (the pool has no stop the shape
  // lacks, and every shape stop is served by at least half of the pool's busiest stop), so
  // the shapes are one pattern under different IDs. Branches sharing a headsign (TTC 35A/B
  // to Mount Dennis), short turns and night-route pieces (TTC 354/395) fail this and keep
  // their own data, as does a shape that carries its headsign.
  const ownShapeMap = featureShape ? stopDepsByShapeGroup.get(`${featureShape}::${day}`) : undefined;
  const headsignCountsByWeekday = featureHeadsign ? weekdayCounts.headsign.get(`${shortName}::${dirId}::${featureHeadsign}`) : undefined;
  const ownDayIndex = shapeOwnWeekday != null ? WEEKDAYS.indexOf(shapeOwnWeekday) : -1;
  const shapeIsThinHeadsignFragment = day === 'Weekday' && !shapeOffRepresentativeDay
    && ownShapeMap != null && headsignMap != null && ownDayIndex >= 0
    && shapeCountsByWeekday != null && headsignCountsByWeekday != null
    && shapeCountsByWeekday[ownDayIndex] * 2 < headsignCountsByWeekday[ownDayIndex]
    && (() => {
      const busiest = Math.max(0, ...[...headsignMap.values()].map(times => times.length));
      return busiest > 0
        && [...ownShapeMap.keys()].every(stopId => (headsignMap.get(stopId)?.length ?? 0) * 2 >= busiest)
        && [...headsignMap.keys()].every(stopId => ownShapeMap.has(stopId))
        // The pool must have daytime service of its own (midday or PM peak), so a night
        // route's pre-dawn pieces never become a daytime headline (TTC 354: 30 -> 10).
        && [...headsignMap.values()].some(times => {
          const sorted = [...times].sort((a, b) => a - b);
          return headlineWindowValue(sorted, { allDay: false }) != null;
        });
    })()
    && ![...ownShapeMap.values()].some(times => {
      const sorted = [...times].sort((a, b) => a - b);
      return headlineWindowValue(sorted) != null;
    });
  const shapeMap = !shapeOffRepresentativeDay && !shapeIsThinHeadsignFragment ? ownShapeMap : undefined;
  // A shape-scoped map prevents unrelated branches from being combined. A train line reads its destination first (the
  // train destination reading, CIV-2025 #1712): rail feeds publish several shapes for one line and destination (short
  // turns, stopping patterns, timetable variants), and the same-destination pool keeps service that would otherwise
  // disappear when one shape wins feature deduplication (NYC 1 from 238 St, MARC, TTC Lines 1 and 2 evening).
  const ownMetricStopMap = railFeature
    ? (headsignMap ?? shapeMap ?? stopMap)
    : (shapeMap ?? headsignMap ?? stopMap);
  return { railFeature, headsignMap, featureShape, shapeMap, ownMetricStopMap };
}
