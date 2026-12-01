import type { GtfsData } from '../../types/gtfs.js';

/**
 * CIV-3549 (#2035; Ryan, 2026-11-30, option 1: "Fix only this trip, as Siskiyou was: read it as two trips"): an agency's
 * hand-checked trip splits, for a feed that lists two or more trips under one trip_id. Valley Metro Roanoke's B351T4 is
 * in trips.txt twice, and every stop_sequence has two stop times, one for the 11:20 AM trip and one for the 2:00 PM trip.
 * Atlas otherwise keeps one trip per trip_id and loses the 2:00 PM run.
 *
 * Each entry names the trip and the exact first-stop departures the feed gives it. The split happens only while the feed
 * still matches exactly: the trip listed once per departure, each stop_sequence with one row per departure, the first
 * stop's times equal to `firstDepartures`, and each copy's times running forward. Otherwise the feed is left as published
 * and the entry shows up as stale. The first copy keeps the trip_id; the others become `<trip_id>~2`, `~3` and so on.
 * No general rule: every split is listed and checked by hand.
 */
export interface TripSplit {
  tripId: string;
  /** The first stop's departure of each trip under this trip_id, in time order, exactly as the feed writes them (HH:MM:SS). */
  firstDepartures: string[];
}

export interface TripSplitResult {
  gtfs: GtfsData;
  split: number;
  /** Entries whose trip no longer matches the feed exactly. */
  stale: TripSplit[];
}

const minutesOf = (time: string): number | null => {
  const m = /^(\d+):(\d\d):(\d\d)$/.exec(time.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) + Number(m[3]) / 60 : null;
};

export const splitTripId = (tripId: string, copy: number): string => (copy === 0 ? tripId : `${tripId}~${copy + 1}`);

type StopTime = GtfsData['stopTimes'][number];

/** The rows of each copy, or null when the feed doesn't match the entry exactly. */
function copiesOf(split: TripSplit, tripRows: number, stopTimes: StopTime[]): StopTime[][] | null {
  const n = split.firstDepartures.length;
  if (n < 2 || tripRows !== n) return null;
  const bySeq = new Map<number, StopTime[]>();
  for (const st of stopTimes) {
    const seq = Number(st.stop_sequence);
    if (!Number.isFinite(seq)) return null;
    let rows = bySeq.get(seq);
    if (!rows) bySeq.set(seq, (rows = []));
    rows.push(st);
  }
  const copies: StopTime[][] = Array.from({ length: n }, () => []);
  const seqs = [...bySeq.keys()].sort((a, b) => a - b);
  for (const seq of seqs) {
    const rows = bySeq.get(seq)!;
    if (rows.length !== n) return null;
    const timed = rows.map(r => ({ r, t: minutesOf(r.departure_time || r.arrival_time) }));
    if (timed.some(x => x.t == null)) return null;
    timed.sort((a, b) => a.t! - b.t!);
    timed.forEach((x, k) => copies[k].push(x.r));
  }
  const first = copies.map(c => c[0]?.departure_time || c[0]?.arrival_time);
  if (first.some((t, k) => t !== split.firstDepartures[k])) return null;
  for (const copy of copies) {
    const times = copy.map(r => minutesOf(r.departure_time || r.arrival_time)!);
    if (times.some((t, i) => i > 0 && t < times[i - 1])) return null;
  }
  return copies;
}

export function splitTrips(gtfs: GtfsData, splits: readonly TripSplit[]): TripSplitResult {
  let { trips, stopTimes } = gtfs;
  const stale: TripSplit[] = [];
  let done = 0;
  for (const split of splits) {
    const tripRows = trips.filter(t => t.trip_id === split.tripId).length;
    const copies = copiesOf(split, tripRows, stopTimes.filter(st => st.trip_id === split.tripId));
    if (!copies) { stale.push(split); continue; }
    const copyOf = new Map<StopTime, number>();
    copies.forEach((rows, k) => rows.forEach(r => copyOf.set(r, k)));
    stopTimes = stopTimes.map(st => (copyOf.has(st) ? { ...st, trip_id: splitTripId(split.tripId, copyOf.get(st)!) } : st));
    let k = 0;
    trips = trips.map(t => (t.trip_id === split.tripId ? { ...t, trip_id: splitTripId(split.tripId, k++) } : t));
    done++;
  }
  return { gtfs: { ...gtfs, trips, stopTimes }, split: done, stale };
}
