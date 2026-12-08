// CIV-4537 (Ryan: "A trip that runs alone on its pattern that day never sets a route's frequency; it still shows as the first or
// last trip and at its stops"): phase 1 flags such a trip (RawRouteDepartures.lone) and serviceWeek splits it off before any route
// figure is computed. This reads its stop_times and gives each stop's departures to the route row of the same route, direction
// and day (the row with the same headsign where rows split by headsign), as the sparse stopLoneDepartures. Nothing a grade,
// colour, headway or trip count reads changes: only the stop card reads the field.
import { DAY_TO_TYPE, type RawRouteDepartures } from '../types/gtfs.js';
import { t2m } from './transit-utils.js';

type StopTimeRow = { stop_id: string; stop_sequence: string | number; departure_time?: string; arrival_time?: string; pickup_type?: string };
type Slot = { shortName: string; dirId: string; day: string };

export function applyLoneTripStops(
  slots: Iterable<[{ properties: Record<string, unknown> }, Slot]>,
  loneGroups: readonly RawRouteDepartures[],
  stopTimesByTripId: ReadonlyMap<string, readonly StopTimeRow[] | undefined>,
): void {
  if (loneGroups.length === 0) return;
  const rows = [...slots];
  // One entry per distinct trip: a lone group repeats on each weekday it runs, with the same trip.
  const tripsByGroup = new Map<string, { route: string; dir: string; dayType: string; headsign?: string; tripIds: Set<string> }>();
  for (const g of loneGroups) {
    const dayType = DAY_TO_TYPE[g.day];
    const key = `${g.route}::${g.dir}::${dayType}::${g.headsign ?? ''}`;
    const entry = tripsByGroup.get(key) ?? { route: g.route, dir: g.dir, dayType, headsign: g.headsign, tripIds: new Set<string>() };
    for (const id of g.loneTripIds ?? []) entry.tripIds.add(id);
    tripsByGroup.set(key, entry);
  }
  for (const { route, dir, dayType, headsign, tripIds } of tripsByGroup.values()) {
    const candidates = rows.filter(([feature, slot]) => feature.properties.routeId === route && slot.dirId === dir && slot.day === dayType);
    const target = (candidates.find(([feature]) => headsign != null && feature.properties.headsign === headsign) ?? candidates[0])?.[0];
    if (!target) continue;
    const byStop = (target.properties.stopLoneDepartures ?? {}) as Record<string, number[]>;
    for (const tripId of tripIds) {
      const stopTimes = [...(stopTimesByTripId.get(tripId) ?? [])].sort((a, b) => Number(a.stop_sequence) - Number(b.stop_sequence));
      // The last stop has no departure to board, and a drop-off-only stop time (pickup_type 1) is not one a rider can take.
      stopTimes.slice(0, -1).forEach(st => {
        if (st.pickup_type === '1') return;
        const mins = t2m(st.departure_time || st.arrival_time || '');
        if (mins === null) return;
        const list = (byStop[st.stop_id] ??= []);
        if (!list.includes(mins)) list.push(mins);
      });
    }
    for (const list of Object.values(byStop)) list.sort((a, b) => a - b);
    if (Object.keys(byStop).length > 0) target.properties.stopLoneDepartures = byStop;
  }
}
