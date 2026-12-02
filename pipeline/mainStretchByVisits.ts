/**
 * CIV-3812 (#2112): a named route-direction whose main stretch is the regular pattern with the most stop visits (the rule
 * tripSets uses for regular patterns that share no stop), not the stops every regular pattern shares. NJT 126 toward
 * Hoboken: its two regular patterns (Port Authority via Washington St, and the morning local up Willow Ave) share only
 * Hoboken Terminal Lane 6, where riders only get off, so the one-stop main stretch read two buses and the evening read
 * Irregular while buses to Hoboken-Path leave Port Authority every 7-10 min. Agency-keyed: as a shared rule it would move
 * every route whose regular patterns meet only at a terminal.
 */
export interface MainStretchByVisits {
  /** The route's group key as the stretches name it (routeShortName, or `id:<route_id>` for a route with none). */
  routeShortName: string;
  directionId: number;
  /** Why, with the departures that show it (shown in review, not on the map). */
  reason: string;
  issue: string;
}

/** The main-stretch rule for a route and direction: 'mostVisits' where the agency names it, else 'shared'. */
export function mainStretchRuleFor(settings: readonly MainStretchByVisits[] | undefined, route: string, dirId: string): 'shared' | 'mostVisits' {
  return settings?.some(s => s.routeShortName === route && String(s.directionId) === dirId) ? 'mostVisits' : 'shared';
}
