/**
 * CIV-4109: whether a route direction has regular service in a period, by the filter values the route card reads. Split
 * out of stretchCard.ts (which re-exports hasRegularServiceInPeriod) so the old-data and new-data readings are named
 * pieces, in the order they are tried. A leaf: it reads routeContract and the one-gap flag, never the card-headway rules.
 */
import type { ShapeProperties, TimePeriod } from './cardTypes';
import type { PeriodKey } from './config';
import { isOneGapRow, routeContract } from './routeContract';

/** The route's own filter value for the period is empty: the filter reads no regular cadence for the whole route. */
function routeValueEmpty(f: ShapeProperties, period: TimePeriod): boolean {
  const contract = routeContract([f], period);
  return contract != null && contract.filterValue == null;
}

/**
 * OLD DATA ONLY (no one-gap flag on the feature): the route's empty value comes first, so no direction number appears
 * before the rebuild. #954 shows a direction's own value when the route's is empty, only on data that carries the flag.
 */
function oldDataRouteValueSaysNone(f: ShapeProperties, period: TimePeriod): boolean {
  return f.stretchPeriodOneGap === undefined && routeValueEmpty(f, period);
}

/**
 * NEW DATA: the direction's own filter value, when the data has one for the period: regular when it is a number, none when
 * it is explicitly empty (the card shows a row with a value even when the route's is empty, #954: SF Muni 8 PM,
 * Fisherman's Wharf every 8). Undefined when the direction has no value of its own.
 */
function directionOwnValueSays(f: ShapeProperties, period: TimePeriod): boolean | undefined {
  const byDirection = f.directionFilterHeadwayByPeriod;
  if (byDirection && Object.prototype.hasOwnProperty.call(byDirection, period)) return typeof byDirection[period as PeriodKey] === 'number';
  return undefined;
}

/**
 * Whether a route direction has regular service in the period, by the same filter values the route card reads: this
 * direction's own value when the data has one (the card shows a row with a value even when the route's is empty, #954:
 * SF Muni 8 PM, Fisherman's Wharf every 8), otherwise the route's. True for all day and for older data without the
 * filter fields. The stop card uses it so a stop never shows a cadence for a period the route card says has no regular
 * service (#750: SF Muni 8AX/8BX midday and evening, and outbound in the AM).
 *
 * Order: all day; a one-gap row (#955); old data's route value; the direction's own value; the route's value.
 */
export function hasRegularServiceInPeriod(f: ShapeProperties, period: TimePeriod): boolean {
  if (period === 'all') return true;
  // #955: a direction value that is one gap between a few departures is no cadence, as on the route card,
  // unless the row has a steady value of its own.
  if (isOneGapRow(f, period)) return false;
  if (oldDataRouteValueSaysNone(f, period)) return false;
  const own = directionOwnValueSays(f, period);
  if (own !== undefined) return own;
  return !routeValueEmpty(f, period);
}
