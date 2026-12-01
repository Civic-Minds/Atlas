import type { GtfsData } from '../../types/gtfs.js';

/**
 * CIV-3660 (#2056): an agency's hand-checked stop position fixes, the stop counterpart of CIV-3544's stop time fixes.
 * Each entry names one stop, the exact stop_lat and stop_lon the feed gives it and the position the agency means
 * (Brownsville's TL-822 at Ringgold & E. 7th, whose longitude lost its minus sign and lands in Asia). The stop takes
 * the fixed position only while the feed still gives exactly `fromLat` and `fromLon`, so a feed that fixes or moves
 * the stop is left as published and the entry shows up as stale. No general rule: every fix is listed and checked by hand.
 */
export interface StopCoordinateFix {
  stopId: string;
  /** The feed's stop_lat and stop_lon, exactly as written. */
  fromLat: string;
  fromLon: string;
  toLat: string;
  toLon: string;
}

export interface StopCoordinateFixResult {
  gtfs: GtfsData;
  fixed: number;
  /** Entries whose stop is missing or whose feed position is no longer `fromLat`/`fromLon`. */
  stale: StopCoordinateFix[];
}

export function fixStopCoordinates(gtfs: GtfsData, fixes: readonly StopCoordinateFix[]): StopCoordinateFixResult {
  const byId = new Map(fixes.map(f => [f.stopId, f]));
  const applied = new Set<StopCoordinateFix>();
  const stops = (gtfs.stops ?? []).map(stop => {
    const f = byId.get(stop.stop_id);
    if (!f || stop.stop_lat !== f.fromLat || stop.stop_lon !== f.fromLon) return stop;
    applied.add(f);
    return { ...stop, stop_lat: f.toLat, stop_lon: f.toLon };
  });
  return { gtfs: { ...gtfs, stops }, fixed: applied.size, stale: fixes.filter(f => !applied.has(f)) };
}
