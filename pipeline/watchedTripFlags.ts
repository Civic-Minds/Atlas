/**
 * CIV-3557: the legs of an agency's trips that a reported feed problem (shared/data/reported-problems.json, the weekly
 * feed watch's list) names as an impossible speed, as the watch reads them (flagSpeedOnRoutes). The timetable marks these
 * legs so Atlas Studio's trip_time says the agency's time looks wrong on trips that use them. A leg drops out on the
 * rebuild after the agency fixes its feed, the same reading that makes the watch post "fixed"; an entry taken off the
 * list drops out too.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { flagSpeedOnRoutes, type SpeedFlagInput } from './tripFlags.js';

/** CIV-3557: a watched leg, with the minutes the timetable allows for it and its km, for trip_time's warning. */
export interface WatchedLeg { tripId: string; fromStopId: string; toStopId: string; minutes: number; km: number }

interface WatchEntry { id: string; check: { type: string; slug?: string; rule?: string; routes?: string[]; maxKmh?: number } }

let cached: WatchEntry[] | null = null;
function watchList(): WatchEntry[] {
  cached ??= (JSON.parse(readFileSync(new URL('../shared/data/reported-problems.json', import.meta.url), 'utf8')) as { problems: WatchEntry[] }).problems;
  return cached;
}

/** The watched speed legs of one agency's feed; empty when the list has no speed entry for it. */
export function watchedSpeedLegs(gtfs: SpeedFlagInput, slug: string | undefined, entries: readonly WatchEntry[] = watchList()): WatchedLeg[] {
  if (!slug) return [];
  const out: WatchedLeg[] = [];
  for (const e of entries) {
    const c = e.check;
    if (c.type !== 'trip-flags' || c.rule !== 'speed-too-fast' || c.slug !== slug) continue;
    for (const f of flagSpeedOnRoutes(gtfs, c.routes, c.maxKmh)) if (f.leg) out.push({ tripId: f.tripId, ...f.leg });
  }
  return out;
}

/**
 * #2127: a short key for the watch entries that change an agency's timetable (its speed entries), or null when it has
 * none. The refresh adds it to the agency's recorded service-week key, so an agency whose entries were added, edited or
 * removed since its last build is rebuilt on the next release even though its feed is unchanged; the marks then appear
 * (or drop) without a manual rerun. Entries for other agencies and other check types leave it alone.
 */
export function watchKeyForSlug(slug: string | undefined, entries: readonly WatchEntry[] = watchList()): string | null {
  if (!slug) return null;
  const mine = entries
    .filter(e => e.check.type === 'trip-flags' && e.check.rule === 'speed-too-fast' && e.check.slug === slug)
    .map(e => JSON.stringify([e.id, [...(e.check.routes ?? [])].sort(), e.check.maxKmh ?? null]))
    .sort();
  return mine.length ? createHash('sha256').update(mine.join('\n')).digest('hex').slice(0, 8) : null;
}
