/**
 * CIV-3846: the route card's default hour chart (each hour, the slower direction's bar), as one function, so another chart can
 * show the same bars from a route's rows without the card. The route card itself (RouteCardHeadway) reads routeHourModel's
 * defaultMerged; Studio's Schedules chart (pipeline/feedCompare.ts, then Fleet.tsx) reads this, which calls the same model the
 * same way (Ryan, CIV-3676: "Should they not measure the same things"; CIV-3827).
 */
import type { ShapeProperties, TimePeriod } from '../hooks/useIntervalStats';
import { SPARKLINE_HOURS } from '../../shared/config';
import { buildDirectionGroups } from '../../shared/routeCardDirectionGroups';
import { routeCardDirectionOrder } from '../../shared/routeCardRoute';
import { buildRouteCardModel, directionReadings } from '../../shared/routeCardRows';
import { routeHourModel } from '../../shared/hourChartModel';

export function routeCardHourSeries(
  rows: readonly ShapeProperties[],
  agencyFeatures?: readonly GeoJSON.Feature[],
  period: TimePeriod = 'all',
  hours: readonly number[] = SPARKLINE_HOURS,
): Record<number, number | null> {
  if (rows.length === 0) return Object.fromEntries(hours.map(h => [h, null]));
  const directions = routeCardDirectionOrder(rows, period);
  const card = { routeShortName: directions[0].routeShortName ?? null, routeLongName: directions[0].routeLongName ?? null, directions };
  const directionGroups = buildDirectionGroups(card, period);
  const model = buildRouteCardModel({ ...card, directionGroups, agencyFeatures, period, maxHeadway: Infinity, nightView: false, stableColors: false, hideSpan: false });
  const readings = directionReadings({
    directions, agencyFeatures, maxHeadway: Infinity, nightView: false, hours,
    groupsFor: p => (p === period ? directionGroups : buildDirectionGroups(card, p)),
  });
  return routeHourModel({ groups: model.displayGroups, directions, primaryMultiBranch: model.primaryMultiBranch, period, hours, readingOf: g => readings.of(g, period) }).defaultMerged;
}
