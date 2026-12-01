/**
 * #1719 (CIV-2889): a row's own end stop, where its stop list (`stopOrder`, all-day stops only) stops short of it.
 *
 * A branch whose own stretch runs only outside the day "ends" where it leaves the daytime route (TTC 501 to Long Branch
 * ended at Humber Loop), so the MCP's branch list folded it into another branch. The row's own end is published as
 * `endStopId` where it is another place. Ryan's pick (2026-11-27, "1"): "Ship with cleanup first: where there's no name,
 * fall back to the last named stop. Leave the 9 yard/garage ends as they are today."
 *
 * Attempt 5 (manager, 2026-11-30): keep each branch's own end stop, but drop non-stop and yard ends from the end-stop
 * pick. Attempt 4 named Brownsville's "buffer (not a stop)" and garage or depot ends (CTA 28, Embark Campus Depot, GCRTA
 * 77 layover) as branch ends.
 */
export interface BranchEndContext {
  /** The stop's parent station, or the stop itself: a parent or a sibling platform of the listed end is the same end. */
  station: (stopId: string) => string;
  /** Whether the feed gives the stop a name. */
  hasName: (stopId: string) => boolean;
  /** The agency's ends that stay as they are today (`branchEndIgnoreStopIds`: a yard, garage, layover or gate). */
  ignored: ReadonlySet<string>;
  /** Whether the end is a place riders use (riderEnd); with no answer, every named stop is. */
  isRiderEnd?: (stopId: string) => boolean;
}

/**
 * Names of ends no rider travels to: a yard, garage, depot, layover or buffer point (attempt 4's wrong ends: Brownsville
 * "buffer (not a stop)", CTA 28 "... Garage Terminal", Embark "Campus Depot", GCRTA 77 "... (Layover)").
 */
export const NON_RIDER_END_NAME = /\b(yard|garage|depot|layover|buffer|deadhead|not a stop|non[- ]revenue|out of service)\b/i;

/**
 * Whether a stop can be a branch's end for riders: a stop or boarding area in the feed (location_type blank, 0 or 4, not
 * a station, entrance or generic node) whose name isn't a yard, garage, depot, layover or buffer.
 */
export function riderEnd(stop: { stop_name?: string | null; location_type?: string | null } | undefined): boolean {
  if (!stop) return false;
  const type = (stop.location_type ?? '').trim();
  if (type !== '' && type !== '0' && type !== '4') return false;
  return !NON_RIDER_END_NAME.test(stop.stop_name ?? '');
}

/**
 * A trip's stops, in order, without the stops at its end where riders can't get off (drop_off_type 1): the trip ends
 * for riders at its last stop they can get off at.
 */
export function tripRiderStops(stopTimes: ReadonlyArray<{ stop_id: string; drop_off_type?: string | null }>): string[] {
  let n = stopTimes.length;
  while (n > 0 && (stopTimes[n - 1].drop_off_type ?? '').trim() === '1') n--;
  return stopTimes.slice(0, n).map(st => st.stop_id);
}

/**
 * The row's end stop to publish, or undefined to keep `stopOrder`'s last stop as the end.
 * `tripStops` are the stops, in order, of one of the row's own trips that ends where most of its trips end
 * (rowEndTrip); `lastListed` is `stopOrder`'s last stop. The end is that trip's last stop, never a stop read off the
 * drawn shape: the shape leaves out a terminal where nobody boards and can run against the trips (CIV-2889 attempt 4).
 * An end that isn't a place riders use (riderEnd) keeps today's end (attempt 5).
 */
export function branchEndStopId(tripStops: readonly string[], lastListed: string, ctx: BranchEndContext): string | undefined {
  if (tripStops.length < 2) return undefined;
  const listedStation = ctx.station(lastListed);
  let listedAt = -1;
  for (let k = tripStops.length - 1; k >= 0; k--) if (ctx.station(tripStops[k]) === listedStation) { listedAt = k; break; }
  // stopOrder's end is not on the trip: nothing to say where the trip goes past it.
  if (listedAt < 0) return undefined;
  // Where the trip's last stop has no name, the last named stop before it.
  let i = tripStops.length - 1;
  while (i > listedAt && !ctx.hasName(tripStops[i])) i--;
  if (i <= listedAt) return undefined;
  const end = tripStops[i];
  if (ctx.ignored.has(end)) return undefined;
  if (ctx.isRiderEnd && !ctx.isRiderEnd(end)) return undefined;
  if (ctx.station(end) === ctx.station(lastListed)) return undefined;
  return end;
}

/**
 * Of a row's own trips (each a list of stops in stop_sequence order), the stops of the longest trip that ends where most
 * of them end (by station), or null with no trip of two stops or more.
 */
export function rowEndTrip(trips: ReadonlyArray<readonly string[]>, station: (stopId: string) => string): readonly string[] | null {
  const byEnd = new Map<string, Array<readonly string[]>>();
  for (const stops of trips) {
    if (stops.length < 2) continue;
    const end = station(stops[stops.length - 1]);
    (byEnd.get(end) ?? byEnd.set(end, []).get(end)!).push(stops);
  }
  let best: Array<readonly string[]> | null = null;
  for (const group of byEnd.values()) if (!best || group.length > best.length) best = group;
  if (!best) return null;
  return best.reduce((a, b) => (b.length > a.length ? b : a));
}
