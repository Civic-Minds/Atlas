/**
 * CIV-4109: what the filter says about a route in a period (the route contract), and the one-gap flags read off it. Moved
 * verbatim from stretchCard.ts, which still re-exports every name. A leaf: no import of the card-headway rules.
 */
import type { ShapeProperties, TimePeriod } from './cardTypes';
import type { PeriodKey } from './config';
import { NO_PERIOD_SERVICE_TILE_VALUE } from './pmtilesProps';
import { filterHeadway } from './routeReadingFields';
import { routeRunsThroughNight } from './nightService';

export interface RouteContract {
  /** The route's filter value in the period: a number, or null for no regular cadence. */
  filterValue: number | null;
  /** The route runs in the period at all (the "All" level). */
  runs: boolean;
  /** Best to worst stretch, minutes; null when it is one number. */
  range: [number, number] | null;
}

/**
 * What the filter says about the route in a period, from any one of its features (the fields are on every feature of a
 * route-day). Undefined when the data does not carry them, or for All day (the fields are per period): use today's rule.
 */
/**
 * The all-day filter value (step 6) for list rows: a number, null for none, or undefined when the data does not carry it
 * (today's rule). A route with no all-day value is limited when a direction does not run at midday (routeHasLimitedDirection).
 */
export function routeAllDayContract(features: readonly ShapeProperties[]): { filterValue: number | null; limited: boolean } | undefined {
  const f = features.find(x => typeof x.routeAllDayHeadway === 'number');
  if (!f) return undefined;
  const value = f.routeAllDayHeadway!;
  return {
    filterValue: value < NO_PERIOD_SERVICE_TILE_VALUE ? value : null,
    limited: features.some(x => x.routeHasLimitedDirection === true),
  };
}

export function routeContract(features: readonly ShapeProperties[], period: TimePeriod): RouteContract | undefined {
  if (period === 'all') return undefined;
  const key = period as PeriodKey;
  const f = features.find(x => x.routeFilterHeadwayByPeriod !== undefined && Object.prototype.hasOwnProperty.call(x.routeFilterHeadwayByPeriod, key));
  if (!f) return undefined;
  const value = f.routeFilterHeadwayByPeriod![key];
  const range = f.stretchPeriodRange?.[key] ?? null;
  return {
    filterValue: typeof value === 'number' ? value : null,
    // #1322: Overnight runs only where the route runs through the night by the Night Service test (shared/nightService.ts),
    // not by the stored 2-6 AM midpoint flag that counts a 3 AM first trip; CIV-1331: in every direction.
    runs: key === 'overnight' ? routeRunsThroughNight(features) : f.routeRunsByPeriod?.[key] ?? value != null,
    range: range && range.length === 2 && range[0] !== range[1] ? [Math.min(range[0], range[1]), Math.max(range[0], range[1])] : null,
  };
}

/**
 * #1247: the stored value as the map's filter reads it. The tile rule counts the route value only on a row that is not span and
 * runs in the period itself, so where no row of the route does (AC Transit E weekday AM: both rows span), the filter reads no
 * service, and a list or card must not show the stored number ("every 53" while the route fails 60). The value is the lowest
 * routeFilterHeadway across the route's rows, as routePassesHeadwayFilter decides; null where none qualifies.
 */
function filterReadValue(features: readonly ShapeProperties[], period: TimePeriod, stored: number | null): number | null {
  if (stored == null) return null;
  let best: number | null = null;
  for (const feature of features) {
    const value = filterHeadway(feature, period);
    if (value != null && (best == null || value < best)) best = value;
  }
  return best;
}

/** routeContract with the filter's reading of its value (#1247): for route lists and the route card. */
export function routeFilterContract(features: readonly ShapeProperties[], period: TimePeriod): RouteContract | undefined {
  const contract = routeContract(features, period);
  return contract && { ...contract, filterValue: filterReadValue(features, period, contract.filterValue) };
}

/** routeAllDayContract with the filter's reading of its value (#1247). */
export function routeFilterAllDayContract(features: readonly ShapeProperties[]): { filterValue: number | null; limited: boolean } | undefined {
  const allDay = routeAllDayContract(features);
  return allDay && { ...allDay, filterValue: filterReadValue(features, 'all', allDay.filterValue) };
}


/** #955: the row's direction value is one gap between a few departures and the row has no steady value of its own. */
export function isOneGapRow(f: ShapeProperties, period: TimePeriod): boolean {
  if (period === 'all') return false;
  const key = period as PeriodKey;
  return f.stretchPeriodOneGap?.[key] === true && f.headwayByPeriodSustained?.[key] !== true;
}

/**
 * #955: the route's period value is one gap between a few departures: the direction that sets it (its value is the
 * route's) is flagged. Lists, compare and the card's scheduled line then say Irregular, as the card's rows do.
 */
export function routeValueIsOneGap(features: readonly ShapeProperties[], period: TimePeriod): boolean {
  const contract = routeContract(features, period);
  if (contract?.filterValue == null) return false;
  const key = period as PeriodKey;
  return features.some(f => f.stretchPeriodOneGap?.[key] === true && f.directionFilterHeadwayByPeriod?.[key] === contract.filterValue);
}
