import type { GtfsData } from '../../types/gtfs.js';

/**
 * Siskiyou STAGE Route 5 (CIV-3279, #1986): the agency's feed (version "UTC: 02-Jul-2026 18:56") codes the weekday
 * Transit Center to Yreka Dollar General trip at 02:42-03:19, 12 hours early. The agency's own timetable
 * (siskiyoustage.com, read 2026-11-29) runs it in the afternoon: Raley's 2:48 PM to Yreka Dollar General 3:20 PM.
 * Moves exactly that trip's stop times 12 hours later and nothing else; a feed that changes the trip is left as
 * published. Ryan picked this fix (2026-11-29). Remove it once the agency fixes its feed (#1986).
 */
const TRIP_ID = 't_6111833_b_77428_tn_0';
const PUBLISHED_FIRST = '02:42:00';
const PUBLISHED_LAST = '03:19:00';

const plus12h = (time: string): string => {
  if (!time) return time;
  const [h, m, s] = time.split(':');
  return `${String(Number(h) + 12).padStart(2, '0')}:${m}:${s}`;
};

export function fixSiskiyouRoute5PmTrip(gtfs: GtfsData): { gtfs: GtfsData; fixed: boolean } {
  const rows = (gtfs.stopTimes ?? [])
    .filter(st => st.trip_id === TRIP_ID)
    .sort((a, b) => Number(a.stop_sequence) - Number(b.stop_sequence));
  if (rows.length === 0 || rows[0].departure_time !== PUBLISHED_FIRST || rows.at(-1)!.arrival_time !== PUBLISHED_LAST) return { gtfs, fixed: false };
  const stopTimes = gtfs.stopTimes.map(st => (st.trip_id === TRIP_ID
    ? { ...st, arrival_time: plus12h(st.arrival_time), departure_time: plus12h(st.departure_time) }
    : st));
  return { gtfs: { ...gtfs, stopTimes }, fixed: true };
}
