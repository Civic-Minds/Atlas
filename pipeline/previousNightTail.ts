import { RawRouteDepartures, DayName, ALL_DAYS } from '../types/gtfs';
import { MINUTES_PER_DAY, PERIOD_MINUTES } from '../shared/config.js';
import { PREVIOUS_NIGHT_TAIL_MAX_GAP_MIN } from '../shared/rules/periods.js';

/** A day counts as the previous night's tail only if all of its departures are before 06:00
 * (the same early-morning cutoff #297 uses for overnight-only service ids)... */
export const PREVIOUS_NIGHT_TAIL_LAST_DEPARTURE_BEFORE_MIN = PERIOD_MINUTES.amPeak.start;
/** ...and its first departure follows the previous day's last one within 90 minutes (shared/rules/periods.ts). */
export { PREVIOUS_NIGHT_TAIL_MAX_GAP_MIN };

/**
 * Route/direction/days (`route::dir::DayName`) whose only service is the after-midnight tail of
 * the previous night (#718). GTFS can write a night's after-midnight trips as 24:00+ times on
 * that night's own service, or as 00:00+ times on a separate service active the next calendar
 * day. In the second form the next day shows trips it does not really have: clemson-cat TL-24
 * runs Saturday 17:00-23:59 and Sunday 00:00-02:30 only, and Sunday got tier 30 from the tail.
 * Owl routes and real early starts are not tails: the previous day's last departure is hours
 * earlier (an owl route ends near 05:00; a 04:30 start is ~5 h after a 23:30 finish).
 * All groups of a route and direction are pooled, so a day with any later service never counts.
 */
export function previousNightTailDays(rawData: readonly RawRouteDepartures[]): Set<string> {
    const span = new Map<string, { route: string; dir: string; day: DayName; first: number; last: number }>();
    for (const raw of rawData) {
        if (raw.departureTimes.length === 0) continue;
        const key = `${raw.route}::${raw.dir}::${raw.day}`;
        let first = Infinity;
        let last = -Infinity;
        for (const time of raw.departureTimes) {
            if (time < first) first = time;
            if (time > last) last = time;
        }
        const existing = span.get(key);
        span.set(key, existing
            ? { ...existing, first: Math.min(existing.first, first), last: Math.max(existing.last, last) }
            : { route: raw.route, dir: raw.dir, day: raw.day, first, last });
    }
    const tails = new Set<string>();
    for (const [key, { route, dir, day, first, last }] of span) {
        if (last >= PREVIOUS_NIGHT_TAIL_LAST_DEPARTURE_BEFORE_MIN) continue;
        const dayIndex = ALL_DAYS.indexOf(day);
        const previousDay = ALL_DAYS[(dayIndex + ALL_DAYS.length - 1) % ALL_DAYS.length];
        const previous = span.get(`${route}::${dir}::${previousDay}`);
        if (!previous) continue;
        // A negative gap means the previous day already runs past this day's first departure in
        // 24:00+ times; these trips are then not its continuation.
        const gap = first + MINUTES_PER_DAY - previous.last;
        if (gap >= 0 && gap <= PREVIOUS_NIGHT_TAIL_MAX_GAP_MIN) tails.add(key);
    }
    return tails;
}
