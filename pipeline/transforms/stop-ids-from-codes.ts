import type { GtfsData } from '../../types/gtfs.js';

/**
 * CIV-3976 (#2160): an agency whose stop_ids are about to change to its stop_codes (WMATA bus, 2026-12-09) reads its
 * stops by stop_code now, so the map's stop ids stay the same before and after the agency's switch. Once the feed's
 * ids already equal its codes this changes nothing.
 *
 * A stop keeps its feed id when it has no stop_code, when its code is shared by another stop, or when its code is
 * another stop's feed id, so two stops can never end up with one id.
 */
export interface StopIdsFromCodesResult {
  gtfs: GtfsData;
  /** Stops whose id became their code. */
  rekeyed: number;
  /** Stops left on their feed id (no code, a shared code, or a code that is another stop's id). */
  kept: number;
}

export function stopIdsFromCodes(gtfs: GtfsData): StopIdsFromCodesResult {
  const stops = gtfs.stops ?? [];
  const feedIds = new Set(stops.map(s => s.stop_id));
  const codeCount = new Map<string, number>();
  for (const s of stops) {
    const code = s.stop_code?.trim();
    if (code) codeCount.set(code, (codeCount.get(code) ?? 0) + 1);
  }
  const newId = new Map<string, string>();
  let kept = 0;
  for (const s of stops) {
    const code = s.stop_code?.trim();
    if (!code || code === s.stop_id) continue;
    if (codeCount.get(code) !== 1 || feedIds.has(code)) { kept++; continue; }
    newId.set(s.stop_id, code);
  }
  if (newId.size === 0) return { gtfs, rekeyed: 0, kept };
  const id = (v: string | undefined) => (v != null && newId.has(v) ? newId.get(v)! : v);
  return {
    gtfs: {
      ...gtfs,
      stops: stops.map(s => {
        const stop_id = id(s.stop_id)!;
        const parent_station = id(s.parent_station);
        return stop_id === s.stop_id && parent_station === s.parent_station ? s : { ...s, stop_id, parent_station };
      }),
      stopTimes: gtfs.stopTimes.map(st => (newId.has(st.stop_id) ? { ...st, stop_id: newId.get(st.stop_id)! } : st)),
    },
    rekeyed: newId.size,
    kept,
  };
}
