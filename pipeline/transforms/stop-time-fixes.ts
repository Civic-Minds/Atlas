import type { GtfsData } from '../../types/gtfs.js';

/**
 * CIV-3544 (#2032, #2033; Ryan, 2026-11-30, option 1: "Fix only these two trips, as Siskiyou was"): an agency's
 * hand-checked stop time fixes. Each entry names one stop of one trip, the exact time the feed gives it and the time the
 * agency means (a noon or midnight hour written 12 hours off: The Lift's 11:15 for 23:15, Brownsville's 00:40 for
 * 12:40). The stop takes the fixed time only while the feed still gives exactly `from` for both its arrival and
 * departure, so a feed that fixes or changes the stop is left as published and the entry shows up as stale.
 * A `to` of "" leaves the stop untimed (CIV-3554, Ryan 2026-11-30 option 1: Waco's La Salle shuttle keeps its first stop's
 * 6:00 and its later stops, written 00:17, 00:00, 00:01, 00:13 and 00:14, become untimed).
 * No general rule: every fix is listed and checked by hand, like Siskiyou's 12-hour trip (#1986).
 */
export interface StopTimeFix {
  tripId: string;
  /** The stop_sequence, as the feed writes it. */
  stopSequence: string;
  /** The feed's arrival_time and departure_time, exactly (HH:MM:SS). */
  from: string;
  /** The time the agency means, or "" for an untimed stop. */
  to: string;
}

export interface StopTimeFixResult {
  gtfs: GtfsData;
  fixed: number;
  /** Entries whose stop is missing or whose feed time is no longer `from`. */
  stale: StopTimeFix[];
}

const keyOf = (tripId: string, seq: string) => `${tripId}\u0000${seq}`;

export function fixStopTimes(gtfs: GtfsData, fixes: readonly StopTimeFix[]): StopTimeFixResult {
  const byKey = new Map(fixes.map(f => [keyOf(f.tripId, f.stopSequence), f]));
  const applied = new Set<StopTimeFix>();
  const stopTimes = (gtfs.stopTimes ?? []).map(st => {
    const f = byKey.get(keyOf(st.trip_id, st.stop_sequence));
    if (!f || st.arrival_time !== f.from || st.departure_time !== f.from) return st;
    applied.add(f);
    return { ...st, arrival_time: f.to, departure_time: f.to };
  });
  return { gtfs: { ...gtfs, stopTimes }, fixed: applied.size, stale: fixes.filter(f => !applied.has(f)) };
}
