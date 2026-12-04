import type { GtfsData } from '../types/gtfs.js';

type StopTimeLike = Pick<NonNullable<GtfsData['stopTimes']>[number], 'trip_id' | 'stop_id' | 'stop_sequence' | 'pickup_type' | 'drop_off_type'>;

/** A stop closed to riders: no pickup and no drop-off (a layover or garage stop). */
export const isClosedStop = (st: Pick<StopTimeLike, 'pickup_type' | 'drop_off_type'>): boolean =>
  st.pickup_type?.trim() === '1' && st.drop_off_type?.trim() === '1';

/**
 * CIV-4022: each trip's last stop that riders can use, which names the trip when its headsign is blank. A trip is never
 * named after a closed last stop (e.g. LA Metro 40 "to Division 13 Layover", #2174). A trip whose stops are all closed
 * keeps its last stop. Only the name changes: the trip's first stop and departure time are read elsewhere, from every stop.
 */
export function lastOpenStopByTrip(stopTimes: readonly StopTimeLike[]): Map<string, string> {
  const open = new Map<string, { seq: number; stop: string }>();
  const any = new Map<string, { seq: number; stop: string }>();
  for (const st of stopTimes) {
    const seq = parseInt(st.stop_sequence);
    if (Number.isNaN(seq)) continue;
    const a = any.get(st.trip_id);
    if (!a || seq > a.seq) any.set(st.trip_id, { seq, stop: st.stop_id });
    if (isClosedStop(st)) continue;
    const o = open.get(st.trip_id);
    if (!o || seq > o.seq) open.set(st.trip_id, { seq, stop: st.stop_id });
  }
  const out = new Map<string, string>();
  for (const [trip, a] of any) out.set(trip, (open.get(trip) ?? a).stop);
  return out;
}
