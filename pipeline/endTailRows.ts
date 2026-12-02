import { type DayType } from '../shared/rules/days.js';

/**
 * CIV-3804 (agency-only after the shared rule changed 51 routes on a 12-agency dry run, with regressions such as TTC 123
 * and SEPTA 55): a named route-direction-day whose rows stand for the tail they end on, not the longest tail their stops
 * cover. NYCT A southbound: Lefferts trains also run the Manhattan local tail at night (7 stops, longer than their own
 * 3-stop branch), so the Lefferts row stood for the local tail, which has no daytime service, and the weekday AM card
 * dropped the Lefferts branch. The setting names only where; which tail is computed from the row's own stops.
 */
export interface EndTailRow {
  /** The route's group key as the stretches name it (routeShortName, or `id:<route_id>` for a route with none). */
  routeShortName: string;
  directionId: number;
  day: DayType;
  /** Why, with what the card showed (shown in review, not on the map). */
  reason: string;
}

/** The direction keys (`route::dir::day`) the stretches use, for stampStretchShadow. */
export function endTailKeys(rows: readonly EndTailRow[] | undefined): Set<string> {
  return new Set((rows ?? []).map(r => `${r.routeShortName}::${r.directionId}::${r.day}`));
}
