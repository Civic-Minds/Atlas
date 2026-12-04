import { agencyFileCache } from './agencyFileCache.js';
import { publishedJson } from './publishedFiles.js';

/**
 * Stop names and places by stop id for an agency, from its published stops file (the one the map's stops come from), for the Live
 * vehicle card's Next stop (CIV-2024) and each vehicle's pattern (CIV-2047). Read once per agency and kept; a failed read is retried after a few minutes.
 * A stop the file doesn't have gives no name, so the card leaves the row out rather than show a number.
 */
/** A stop's name and [lon, lat] (CIV-2047: a live vehicle's upcoming stops are matched by both). */
export interface StopPlace { name: string; lonLat: [number, number] | null }

async function load(slug: string): Promise<Map<string, StopPlace>> {
  const stops = await publishedJson<Record<string, { name?: string; lat?: number; lon?: number } | undefined>>(slug, '-stops');
  const places = new Map<string, StopPlace>();
  for (const [id, s] of Object.entries(stops)) {
    if (s?.name) places.set(id, { name: s.name, lonLat: Number.isFinite(s.lat) && Number.isFinite(s.lon) ? [s.lon!, s.lat!] : null });
  }
  return places;
}

export const stopPlaces: (slug: string, now?: number) => Promise<Map<string, StopPlace>> = agencyFileCache(load, () => new Map<string, StopPlace>());
