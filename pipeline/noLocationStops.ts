/**
 * CIV-3558 (#2042, #2043; Ryan, 2026-11-30, picked "1"): leave out the stop times at any stop placed at 0,0
 * (NO_LOCATION_COORD), for every agency. Such a stop can't be drawn or ridden to: Brownsville Metro's scheduling
 * placeholders "buffer (not a stop)" and "Out of service" became a hub at 0,0, a route's destination, and the window
 * start and end times that ran its template trips backwards.
 *
 * Those times also stretched each frequency template over its whole window, so Atlas counted one trip per window
 * (isSingleTripFrequencyWindow). Without them a literal frequencies.txt reading roughly doubles Brownsville's trips,
 * which nobody asked for (manager, 2026-12-01, option 1): a window that read as one trip with the left-out times keeps
 * reading as one, by writing its headway as the window's own length.
 */
import { NO_LOCATION_COORD } from '../shared/rules/limits.js';
import { isSingleTripFrequencyWindow, parseFrequencyWindow, t2m } from './transit-utils.js';
import type { GtfsData } from '../types/gtfs';

/** Whether a stop sits at NO_LOCATION_COORD. A stop with blank coordinates (a station's child read from its parent) is not. */
export function isNoLocationStop(stop: { stop_lat?: string | number | null; stop_lon?: string | number | null }): boolean {
  if (stop.stop_lat == null || stop.stop_lon == null || String(stop.stop_lat).trim() === '' || String(stop.stop_lon).trim() === '') return false;
  return Number(stop.stop_lat) === NO_LOCATION_COORD.lat && Number(stop.stop_lon) === NO_LOCATION_COORD.lon;
}

type Feed = Pick<GtfsData, 'stops' | 'stopTimes'> & Partial<Pick<GtfsData, 'frequencies'>>;

/**
 * The feed without the stop times at stops placed at 0,0, the stops they were at, and the frequency rows kept at one trip
 * because the left-out times had made them one.
 */
export function dropNoLocationStopTimes<G extends Feed>(gtfs: G): { gtfs: G; stopIds: string[]; dropped: number; oneTripWindows: number } {
  const ids = new Set((gtfs.stops ?? []).filter(isNoLocationStop).map(s => s.stop_id));
  const none = { gtfs, stopIds: [], dropped: 0, oneTripWindows: 0 };
  if (ids.size === 0) return none;
  const stopTimes = gtfs.stopTimes.filter(st => !ids.has(st.stop_id));
  const dropped = gtfs.stopTimes.length - stopTimes.length;
  if (dropped === 0) return none;
  const { frequencies, oneTripWindows } = keepOneTripWindows(gtfs, stopTimes, ids);
  return { gtfs: { ...gtfs, stopTimes, ...(frequencies ? { frequencies } : {}) }, stopIds: [...ids], dropped, oneTripWindows };
}

/** Frequency rows of trips that lost stop times, rewritten where the trip's span with those times made the row one trip. */
function keepOneTripWindows(gtfs: Feed, kept: Feed['stopTimes'], ids: ReadonlySet<string>): { frequencies?: GtfsData['frequencies']; oneTripWindows: number } {
  if (!gtfs.frequencies?.length) return { oneTripWindows: 0 };
  const touched = new Set(gtfs.stopTimes.filter(st => ids.has(st.stop_id)).map(st => st.trip_id));
  const span = (rows: Feed['stopTimes'], tripIds: ReadonlySet<string>) => {
    const bounds = new Map<string, [number, number]>();
    for (const st of rows) {
      if (!tripIds.has(st.trip_id)) continue;
      const m = t2m(st.departure_time || st.arrival_time || '');
      if (m == null) continue;
      const b = bounds.get(st.trip_id);
      bounds.set(st.trip_id, b ? [Math.min(b[0], m), Math.max(b[1], m)] : [m, m]);
    }
    return new Map([...bounds].map(([id, [a, z]]) => [id, z - a]));
  };
  const before = span(gtfs.stopTimes, touched), after = span(kept, touched);
  const rowsPerTrip = new Map<string, number>();
  for (const f of gtfs.frequencies) rowsPerTrip.set(f.trip_id, (rowsPerTrip.get(f.trip_id) ?? 0) + 1);
  const oneTrip = (f: NonNullable<GtfsData['frequencies']>[number], tripSpan: number | undefined) => {
    const w = parseFrequencyWindow(f);
    if (!w || w.end <= w.start) return false;
    return isSingleTripFrequencyWindow(w.end - w.start, Math.ceil((w.end - w.start) / w.headwayMinutes), tripSpan, rowsPerTrip.get(f.trip_id));
  };
  let oneTripWindows = 0;
  const frequencies = gtfs.frequencies.map(f => {
    if (!touched.has(f.trip_id) || !oneTrip(f, before.get(f.trip_id)) || oneTrip(f, after.get(f.trip_id))) return f;
    const w = parseFrequencyWindow(f)!;
    oneTripWindows++;
    return { ...f, headway_secs: String(Math.round((w.end - w.start) * 60)) };
  });
  return oneTripWindows ? { frequencies, oneTripWindows } : { oneTripWindows: 0 };
}
