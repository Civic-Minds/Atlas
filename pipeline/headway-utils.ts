import { MIN_UNSUSTAINED_EXCESS_MINUTES, MIN_UNSUSTAINED_RATIO } from '../shared/unevenGap.js';
import { BUNCHED_DEPARTURE_MINUTES } from '../shared/combinedService.js';
import type { HeadwayByHour, RouteDepartureSpan } from '../shared/routeProperties.js';
import { asNextNight, MINUTES_PER_DAY, PERIOD_MINUTES as PERIODS, SPARKLINE_HOURS, SPARKLINE_START_HOUR, type HeadwayByHourMaxGap, type HeadwayByPeriod, type HeadwayByPeriodMaxGap, type HeadwayByPeriodRange, type PeriodKey } from '../shared/config.js';
import { headwayGradeOn, MIN_SCHEDULE_DEPARTURES, RANGE_HOLE_MIN_EXTRA_MINUTES, RANGE_HOLE_MIN_GAPS, RANGE_HOLE_MIN_RATIO, TIER_MAXES } from '../shared/rules/frequency.js';
import {
  FREQUENT_SERVICE_WINDOW_END_MIN, FREQUENT_SERVICE_WINDOW_START_MIN, HEADLINE_WINDOWS,
  RESEARCH_FREQUENT_SERVICE_DAYTIME_END_MIN, RESEARCH_FREQUENT_SERVICE_EXTENDED_END_MIN, RESEARCH_FREQUENT_SERVICE_START_MIN,
  NIGHT_MIDPOINT_MIN,
  STRETCH_NIGHT_END_MIN,
} from '../shared/rules/periods.js';


/**
 * Tier order for comparisons, best first: every numeric tier of the one grading scale
 * (TIER_MAXES: the public tiers of HEADWAY_TIERS plus the internal 5 and 8) by value,
 * then infrequent, then span. Built from the numbers, not HEADWAY_TIERS' positions: a streetcar
 * graded 8 ranked as unknown (worst), so TTC 504 read tier 8 beside 16 stops graded 15 (CIV-152).
 */
const NUMERIC_TIERS = TIER_MAXES;
export const TIER_RANK: Record<string, number> = Object.fromEntries([
  ...NUMERIC_TIERS.map((max, i) => [String(max), i]),
  ['infrequent', NUMERIC_TIERS.length],
  ['span', NUMERIC_TIERS.length + 1],
]);

/** A headway's tier on a given tier scale. */
export function headwayToTierOn(h: number, tiers: readonly number[]): string {
  const grade = headwayGradeOn(h, tiers);
  return grade == null ? 'infrequent' : String(grade);
}

/** A headway's tier on the one grading scale every mode uses (TIER_MAXES, CIV-1813). */
export function headwayToTier(h: number): string {
  return headwayToTierOn(h, TIER_MAXES);
}

/** True median of an already-sorted gap array: the middle value, or the average of the two
 * middle values for an even-length array (not the upper one -- see issue #280). */
function medianOfSortedGaps(sortedGaps: number[]): number {
  const mid = Math.floor(sortedGaps.length / 2);
  return sortedGaps.length % 2 === 0 ? (sortedGaps[mid - 1] + sortedGaps[mid]) / 2 : sortedGaps[mid];
}

// A gap at least this many times the median counts as a long gap for ALTERNATING_LONG_SHARE.
export const ALTERNATING_LONG_GAP_RATIO = 1.5;
// A gap over this many times the median is an outlier (a midday break, the daytime hole in a
// night route, the long half of a paired trip), not part of an alternation: it is left out of
// both the share and the mean.
export const ALTERNATING_MAX_GAP_RATIO = 5;
// When at least this share of the remaining gaps are long, the gaps alternate rather than one
// odd gap sitting in regular service (#772).
export const ALTERNATING_LONG_SHARE = 1 / 3;
// Alternating long gaps read as the wait only when this many times the short gaps: a 90-minute
// hole between 30s dominates the wait, a 12 between 6s does not (a rider sees the mean, 9).
export const ALTERNATING_HOLE_RATIO = 3;
/** CIV-3680: typicalOfGaps reads an alternation only from at least this many gaps; one or two gaps stay on their median. */
export const ALTERNATION_MIN_GAPS = 3;

/**
 * The typical wait for a list of gaps in time order: the median, unless short and long gaps
 * alternate. Long means 1.5x to 5x the median; a gap over 5x is an outlier and is left out. A run
 * of long gaps that touches either end of the list is a slower start or finish (sbmtd 12X midday:
 * 70, 70, then every 35), not alternation, so it does not count either. When the long gaps
 * inside the list make up at least a third of the remaining gaps, the median lands on the short
 * gap and halves the real wait: the long gaps' median is used when they take up most of the
 * time in one block or as holes 3x the short gaps, otherwise the mean of the remaining gaps
 * when larger (#772:
 * basin transit 1 Saturday midday 60, 120, 60 read 60; saint john 12 read 60 for a 60, 60,
 * 225, 255, 60 day). One odd gap in regular service (10, 10, 10, 10, 30) stays on its median,
 * and so does any list of one or two gaps. In a whole-day list (`wholeDay`), three gaps with one at
 * least 3x the median (70, 350, 70) also stay on the median: that is a break between runs of a
 * few-trip route, not an alternation (#834). A period window keeps the rule above: there the long
 * gap is a hole inside the period, and the median would hide it (rtd E line Sunday, paired trips
 * 6, 24, 6; dayton 43 midday 55, 200, 55).
 */
export function typicalOfGaps(gapsInTimeOrder: readonly number[], wholeDay = false): number {
  const sorted = [...gapsInTimeOrder].sort((a, b) => a - b);
  const median = medianOfSortedGaps(sorted);
  if (sorted.length < ALTERNATION_MIN_GAPS || median <= 0) return median;
  const inRange = gapsInTimeOrder.filter(g => g <= median * ALTERNATING_MAX_GAP_RATIO);
  if (inRange.length < ALTERNATION_MIN_GAPS) return median;
  // Over a whole day, three gaps (four departures) cannot show an alternation, so a gap at least 3x
  // the median is a break between runs of service (centro 21950 70, 350, 70), not a wait riders see (#834).
  if (wholeDay && inRange.length === 3 && Math.max(...inRange) >= median * ALTERNATING_HOLE_RATIO) return median;
  const reading = alternationReading(inRange, median);
  if (reading != null) return reading;
  // #1515: paired trips whose median lands on a lone middle gap. LIRR Babylon midday at Seaford runs
  // 34, 18, 45, 15, 48, 14, 46, 12, 48, 12, 48: the 14:59 crosses into the PM peak at that stop, one
  // gap drops out, the median is the lone 34 and the 45-48 gaps are under 1.5x it, so the pairs read
  // 34 (at Wantagh, one stop away, the same trains read 48). When the median is itself long against
  // the lower half of the gaps (at least 1.5x their median), it sits between two groups of gaps:
  // the lower half's median is then the short gap the alternation is measured against. Only for
  // two clear groups: short gaps (under 1.5x the lower half's median) and holes (at least 3x it),
  // each a third of the gaps or more, with at most one gap between them; mixed spacings (a bus
  // every 15-25 with a 40 or two) keep the median.
  const lowerHalf = medianOfSortedGaps(sorted.slice(0, Math.ceil(sorted.length / 2)));
  const shortCount = inRange.filter(g => g < lowerHalf * ALTERNATING_LONG_GAP_RATIO).length;
  const holeCount = inRange.filter(g => g >= lowerHalf * ALTERNATING_HOLE_RATIO).length;
  const twoGroups = shortCount >= inRange.length * ALTERNATING_LONG_SHARE && holeCount >= inRange.length * ALTERNATING_LONG_SHARE
    && inRange.length - shortCount - holeCount <= 1;
  if (lowerHalf > 0 && median >= lowerHalf * ALTERNATING_LONG_GAP_RATIO && twoGroups) {
    const paired = alternationReading(inRange, lowerHalf);
    if (paired != null) return Math.max(median, paired);
  }
  return median;
}

/**
 * The alternation reading of typicalOfGaps against `base` (the gaps' median, or #1515's lower-half
 * median): null when the gaps do not alternate (no inner long gaps making up a third of them).
 */
function alternationReading(inRange: readonly number[], base: number): number | null {
  const median = base;
  const isLong = inRange.map(g => g >= median * ALTERNATING_LONG_GAP_RATIO);
  let lead = 0;
  while (lead < isLong.length && isLong[lead]) lead++;
  let trail = 0;
  while (trail < isLong.length - lead && isLong[isLong.length - 1 - trail]) trail++;
  const innerLong = isLong.slice(lead, isLong.length - trail).filter(Boolean).length;
  if (innerLong < inRange.length * ALTERNATING_LONG_SHARE) return null;
  // When the long gaps take up most of the time, most riders wait a long gap: read the long
  // gaps' median. That holds for one block of long gaps (mata 42 Weekday at Frayser & Woodrow,
  // midday 30, 30, 60, 60, 60, 30, 30 reads 60, not 43) and for alternation with real holes,
  // long gaps at least 3x the short ones (30, 90 reads 90). Interleaved pairs such as ttc 100A
  // (6, 12, 6, 12) read the mean, 9: the wait a rider arriving at random sees. The long-gap
  // reading needs four gaps or more: on three, one long gap is most of the time on its own (a
  // 4-trip freedom-transit L-A shape, 120, 285, 115, would read 285). Otherwise the mean, when
  // larger than the median.
  const longGaps = inRange.filter((_, i) => isLong[i]).sort((a, b) => a - b);
  const shortGaps = inRange.filter((_, i) => !isLong[i]).sort((a, b) => a - b);
  const total = inRange.reduce((sum, g) => sum + g, 0);
  const longTime = longGaps.reduce((sum, g) => sum + g, 0);
  const firstLong = isLong.indexOf(true);
  const oneBlock = isLong.slice(firstLong, isLong.lastIndexOf(true) + 1).every(Boolean);
  const holes = shortGaps.length > 0
    && medianOfSortedGaps(longGaps) >= medianOfSortedGaps(shortGaps) * ALTERNATING_HOLE_RATIO;
  if (inRange.length >= 4 && longTime * 2 > total && (oneBlock || holes)) {
    return Math.max(median, medianOfSortedGaps(longGaps));
  }
  return Math.max(median, total / inRange.length);
}

// The headline windows (midday, PM peak, all day) live in shared/rules/periods.ts (rules audit, move 4).
export { HEADLINE_WINDOWS };

/** A headline value needs at least this many departures in its window. */
export const HEADLINE_MIN_DEPARTURES = 3;

let keepStartUpTrips = false;
/**
 * CIV-1764: runs `read` with the Overnight period's start-up trips kept, as before the rule. Only the main/branch pattern
 * pick uses it: it reads every period's steadiness to choose a night route's main pattern, and the rule was meant to change
 * Overnight figures only, not which pattern is main (it moved 52 figures outside Overnight: TTC 320, STL 26).
 */
export function keepingStartUpTrips<T>(read: () => T): T {
  const before = keepStartUpTrips;
  keepStartUpTrips = true;
  try { return read(); } finally { keepStartUpTrips = before; }
}
/**
 * CIV-1764 (Ryan, 2026-11-24: a service day's own first morning trips are not night service): the Overnight period's
 * departures, empty when none is before the night midpoint (3:30, NIGHT_MIDPOINT_MIN). A direction with nothing from
 * 2:00 to 3:30 doesn't run at night, so its 3:30-6:00 trips are the day's start-up (TTC 25 Steeles at 5:36, 5:48, 5:54
 * and 6:00), and every Overnight reader sees none of them. Any other window, and any direction that runs before 3:30,
 * is unchanged. `sorted` is the window's departures, ascending.
 */
export function withoutStartUpTrips(sorted: number[], start: number, end: number): number[] {
  if (keepStartUpTrips || start !== PERIODS.overnight.start || end !== PERIODS.overnight.end) return sorted;
  return sorted.length > 0 && sorted[0] < NIGHT_MIDPOINT_MIN ? sorted : [];
}

/** CIV-3934: whether a day's own list has a trip of its own before the night midpoint (3:30), CIV-1764's test for running at night. */
export function runsBeforeNightMidpoint(own: readonly number[]): boolean {
  return own.some(t => t < NIGHT_MIDPOINT_MIN - MINUTES_PER_DAY);
}

/**
 * CIV-3934 (#2147; CIV-1384, Ryan 2026-11-10: a night belongs to the service day it starts on): a day's end-stop list
 * for the hour bars and the last trip, with the next morning's departures before 5 AM (the hour bars' first hour,
 * SPARKLINE_START_HOUR) added after the evening as 24:00-28:59, where the bars draw a night. MTA B82 writes its
 * 1:10-4:40 trips on the next day's service, so the weekday bars stopped at 1:40 while Night counted them. The next
 * morning's start-up trips stay out as Overnight leaves them out (CIV-1764, withoutStartUpTrips). The day's own times
 * are kept as they are: its own early trips still count in its day total and still leave its first trip unstated.
 */
export function withNextMorning(own: readonly number[], nextMorning: readonly number[]): number[] {
  const night = [...new Set(nextMorning)]
    .filter(t => t < SPARKLINE_START_HOUR * 60)
    .sort((a, b) => a - b)
    .map(t => t + MINUTES_PER_DAY);
  if (night.length === 0 || night[0] >= NIGHT_MIDPOINT_MIN) return [...own];
  return [...own, ...night];
}

/**
 * The distinct departures inside [start, end], sorted, or null when there are fewer than
 * HEADLINE_MIN_DEPARTURES: the one minimum the rider wait reads at midday, at the PM peak and on
 * the all-day fallback's grading window (#1257).
 */
export function headlineDeparturesInWindow(times: readonly number[], start: number, end: number): number[] | null {
  const t = [...new Set(times)].filter(x => x >= start && x <= end).sort((a, b) => a - b);
  return t.length >= HEADLINE_MIN_DEPARTURES ? t : null;
}

/** Rail's own midday window (09:30 to 14:30); the constant lives in shared/rules/frequency.ts so the Docs page reads it too. */

/**
 * CIV-1958 (#1760): a departure's clock minute, as the timetable prints it (seconds dropped), once times keep their seconds.
 * The yes/no cut-offs (window membership, the 60-minute coverage cap, the 8x boundary ratio, the night and edge-only tests)
 * read clock minutes, so a time a few seconds past the minute never tips one (WMATA D6X's 7:00:38 start is the timetable's
 * 60-minute wait from 6:00); every published number keeps its exact value, rounded up as before.
 */
export const clockMinute = (t: number): number => (clockMinutesOn ? Math.floor(t) : t);
/**
 * Whether departure times carry the timetable's seconds (ATLAS_T2M_SECONDS=1, CIV-1958's measure build). Today t2m drops
 * them, so the only fractional times are interpolated or frequencies.txt times, which every rule reads exactly as before:
 * clockMinute is then the identity and nothing published changes. Tests switch it with setClockMinutes.
 */
let clockMinutesOn = process.env.ATLAS_T2M_SECONDS === '1';
export function setClockMinutes(on: boolean): void { clockMinutesOn = on; }
/** clockMinute for a list. */
export const clockTimes = (times: readonly number[]): number[] => times.map(clockMinute);
/**
 * CIV-1958: one departure per clock minute, the earliest, in order (TTC 501's branch trips leave the shared stop 23
 * seconds apart: one departure, as the timetable prints them). Exact times are kept.
 */
export function oncePerClockMinute(times: readonly number[]): number[] {
  const byMinute = new Map<number, number>();
  for (const t of [...times].sort((a, b) => a - b)) if (!byMinute.has(clockMinute(t))) byMinute.set(clockMinute(t), t);
  return [...byMinute.values()];
}

export function medianHeadwayInWindow(
  departureTimes: number[],
  start: number,
  end: number,
  minDeps = 2,
  typical = false,
): number | null {
  const times = withoutStartUpTrips(oncePerClockMinute(departureTimes).filter(t => clockMinute(t) >= start && clockMinute(t) <= end), start, end);
  if (times.length < minDeps) return null;
  const gaps: number[] = [];
  for (let i = 1; i < times.length; i++) gaps.push(times[i] - times[i - 1]);
  // `typical` reads alternating gaps honestly (typicalOfGaps, #772): the headline and period
  // values ask for it. Pooled shared-stretch values keep the plain median, which their own
  // evenness guard expects.
  return Math.round(typical ? typicalOfGaps(gaps) : medianOfSortedGaps([...gaps].sort((a, b) => a - b)));
}

// GTFS lets a trip past midnight be encoded either way: extended notation (>=24:00, continuing
// the previous day's service_id) or plain 0-23h notation (under a service_id newly active that
// calendar day). Windows that check only raw minute values silently miss the plain-notation
// case entirely -- there's no minute value in [1440, 1800) for a trip written as "02:00" (issue
// #297, confirmed on CTA: real 2-4am Red/Blue Line departures, zero of them extended-notation).
// Supplementing (not replacing) with a +1440-shifted copy of every sub-1440 time lets a
// midnight-crossing window catch a plain-notation trip the same way it already catches an
// extended-notation one, without discarding or double-counting anything already in range --
// day-of-week attribution is untouched, since that's decided by service_id/getActiveServiceIds,
// not by which notation an agency chose for a given trip.
export function forCrossMidnightWindow(departureTimes: number[], windowEnd: number): number[] {
  if (windowEnd <= MINUTES_PER_DAY) return departureTimes;
  return [...departureTimes, ...asNextNight(departureTimes)];
}

/**
 * CIV-1798: a window's departures, folded across midnight (#297), each time once, in order. The one reader of a
 * period's or window's departures. `includeEnd` says whether a departure at exactly `end` counts: the median,
 * steadiness and sparse readers count it (t <= end); coverage, in-hour and stretch readers don't (t < end), so a
 * period's 06:00 trip belongs to the AM peak there (CIV-1746). Each caller keeps the rule it had.
 */
export function departuresInWindow(times: readonly number[], start: number, end: number, includeEnd: boolean): number[] {
  // CIV-1958: membership and one departure per minute by clock minute (clockMinute); exact times are returned.
  return withoutStartUpTrips(oncePerClockMinute(forCrossMidnightWindow([...times], end))
    .filter(t => clockMinute(t) >= start && (includeEnd ? clockMinute(t) <= end : clockMinute(t) < end)), start, end);
}

// headwayByHour used a fixed 90-min-wide window ([h*60, h*60+90]) for every hour, because a
// strict 60-min window can't reliably reach 3 departures on a real 30-min-or-better route (e.g.
// TTC 10 direction 0 at Van Horne: 14:15/14:45/15:15/15:45 -- a strict [14:00,15:00] window only
// catches 2 of those). But applying the wider window to EVERY hour, even ones that already have
// enough departures on their own, blends real adjacent-hour differences together (issue #282 --
// TTC 5 direction 1 has a real AM ramp from ~20min to ~5min service around 6-7am; each hour
// already clears 3 departures within a strict 60 minutes, but the fixed 90-min window pulls the
// tighter 7am trips into 6am's reading, understating how sparse 6am's own service actually was).
export const ADAPTIVE_WINDOW_BASE_MINUTES = 60;
export const ADAPTIVE_WINDOW_MAX_MINUTES = 90;

/**
 * True when the list has a departure in the clock hour starting at `start` ([start, start + 60)),
 * read on the same cross-midnight fold as the hour windows (#297). An hour without one shows no
 * value (CIV-1109, #1214).
 */
export function hasDepartureInClockHour(departureTimes: readonly number[], start: number): boolean {
  const end = start + 60;
  return departuresInWindow(departureTimes, start, end, false).length > 0;
}

/**
 * Like medianHeadwayInWindow, but only widens past a strict `baseMinutes`-wide window when that
 * window doesn't already have enough departures on its own -- rescuing sparse hours (TTC 10
 * above) without blending hours that don't need it (TTC 5 above).
 */
export function adaptiveMedianHeadwayInWindow(
  departureTimes: number[],
  start: number,
  minDeps = 3,
  baseMinutes: number = ADAPTIVE_WINDOW_BASE_MINUTES,
  maxMinutes: number = ADAPTIVE_WINDOW_MAX_MINUTES,
): number | null {
  const narrowEnd = start + baseMinutes;
  const narrow = medianHeadwayInWindow(forCrossMidnightWindow(departureTimes, narrowEnd), start, narrowEnd, minDeps);
  if (narrow != null) return narrow;
  // CIV-1109 (#1214): an hour with no departure of its own never widens. The wider window only
  // ever borrowed the next hour's trips into it (Madison 80 via Eagle Heights read 12 at 4 PM from
  // its 5:02, 5:17 and 5:26 arrivals; TTC 504 westbound read 3 AM from the 4 AM trips, CIV-1106).
  if (!hasDepartureInClockHour(departureTimes, start)) return null;
  const wideEnd = start + maxMinutes;
  return medianHeadwayInWindow(forCrossMidnightWindow(departureTimes, wideEnd), start, wideEnd, minDeps);
}

// A single gap many times larger than the window's typical gap signals a cluster-plus-outlier
// pattern (issue #279 — confirmed case: Halifax route 330, a peak-only commuter express with 9
// trips packed into 6:20-8:05am plus one isolated 2:30pm trip; gaps sorted are
// [5,5,10,10,10,15,20,30,385] -- median is a real 10, but the 385min gap is ~38x that, meaning
// there's no sustained service across the window, just a cluster and a stray trip hours later).
// Median is inherently insensitive to a single extreme value, so it can't catch this on its own.
// 4x is deliberately generous -- legitimately uneven-but-real all-day service (e.g. TTC route 32,
// consistent 5-15min gaps literally all day with no outlier) sits nowhere near this ratio.
export const DOMINANT_GAP_RATIO = 4;

/**
 * Like medianHeadwayInWindow, but returns null instead of a median when one gap dominates the
 * window disproportionately (see DOMINANT_GAP_RATIO above) -- i.e. when the window doesn't
 * actually have sustained service, just a cluster of trips and an outlier. Intended for wide/
 * fallback windows (e.g. a raw all-day window) where a fixed-hours window like midday or PM peak
 * would normally have already screened this out; narrower windows don't need this check.
 */
export function sustainedMedianHeadwayInWindow(
  departureTimes: number[],
  start: number,
  end: number,
  minDeps = 2,
  dominantGapRatio: number = DOMINANT_GAP_RATIO,
  typical = false,
): number | null {
  const times = withoutStartUpTrips(oncePerClockMinute(departureTimes).filter(t => clockMinute(t) >= start && clockMinute(t) <= end), start, end);
  if (times.length < minDeps) return null;
  const gaps: number[] = [];
  for (let i = 1; i < times.length; i++) gaps.push(times[i] - times[i - 1]);
  const sorted = [...gaps].sort((a, b) => a - b);
  const median = medianOfSortedGaps(sorted);
  const maxGap = sorted[sorted.length - 1];
  if (median > 0 && maxGap / median > dominantGapRatio) return null;
  // Only ever read over the all-day window (6-22h), so it is a whole-day list (#834).
  return Math.round(typical ? typicalOfGaps(gaps, true) : median);
}

/**
 * The headline value over the named windows: the median headway at midday, else at PM peak, else
 * (unless `allDay` is false) the sustained all-day value. `typical` reads alternating gaps
 * honestly (#772, the headline and pooled terminal values); the plain median is for the
 * checks that only ask whether a window has service. Returns null when no window has one.
 */
export function headlineWindowValue(
  times: number[],
  { typical = false, allDay = true }: { typical?: boolean; allDay?: boolean } = {},
): number | null {
  const { midday, pmPeak, allDay: allDayWindow } = HEADLINE_WINDOWS;
  return medianHeadwayInWindow(times, midday.start, midday.end, HEADLINE_MIN_DEPARTURES, typical)
    ?? medianHeadwayInWindow(times, pmPeak.start, pmPeak.end, HEADLINE_MIN_DEPARTURES, typical)
    ?? (allDay ? sustainedMedianHeadwayInWindow(times, allDayWindow.start, allDayWindow.end, HEADLINE_MIN_DEPARTURES, undefined, typical) : null);
}

// Step 4's terminal override can fall back to the raw all-day (6-22h) window when the terminal
// has no midday or PM-peak headway. With three departures that window holds two gaps, and the
// "median" of two gaps is their mean: one hourly gap plus a six-hour gap reads as 210, and the
// DOMINANT_GAP_RATIO guard above cannot fire, because max/mean of two gaps is always below 2
// (metrolink Riverside Line to L.A. Union Station: the last on-shape stop sees 04:09, 05:09,
// 06:09, 07:09 and 13:09; the window keeps 06:09, 07:09 and 13:09, gaps 60 and 360, and gave 210
// where the timetable is hourly).
// Four departures (three gaps) is the smallest sample with a real median that the guard can test.
export const MIN_ALL_DAY_TERMINAL_DEPARTURES = 4;

/**
 * True when a terminal stop's headway can only come from the all-day fallback window (no midday
 * or PM-peak headway), that window holds too few departures for a trustworthy median, and the
 * phase 2 branch value rests on more trips than the terminal sample. Step 4 then keeps the
 * branch headway. A branch on even fewer trips (mbta 439 Nahant: 2) keeps the old behaviour.
 */
export function isThinAllDayTerminalSample(departureTimes: readonly number[], branchTripCount = Infinity): boolean {
  const times = [...departureTimes];
  if (headlineWindowValue(times, { allDay: false }) != null) return false;
  const inWindow = new Set(times.filter(t => t >= HEADLINE_WINDOWS.allDay.start && t <= HEADLINE_WINDOWS.allDay.end)).size;
  return inWindow < MIN_ALL_DAY_TERMINAL_DEPARTURES && branchTripCount > inWindow;
}

/**
 * True when a terminal's midday value rests on exactly three departures whose two gaps differ
 * materially, and the phase 2 branch value rests on more trips than that sample (wsf 131 to
 * Anacortes: 09:40, 13:05 and 14:45 give gaps 205 and 100, which read 153 where the route's
 * own median is 100). A median of two gaps is their mean, and for uneven gaps it is neither
 * gap and not the wait either. Step 4 then keeps the branch headway, as it does for a thin
 * all-day sample (isThinAllDayTerminalSample). Two even gaps (60, 60) keep their value.
 *
 * Only when the branch value fits the sample: the longer gap must be under
 * ALTERNATING_HOLE_RATIO times the branch value (wsf 131: 205 against 120). A longer gap is a
 * midday hole the branch value would hide: rtl 25 to Terminus Longueuil kept a peak 30 beside
 * 09:04, 09:30 and 14:35, a 305-minute hole (#833).
 */
export const UNEVEN_TWO_GAP_RATIO = 1.5;
/** CIV-3680: the sample this test reads: three midday departures (two gaps), on a branch with more trips than that. */
export const TWO_GAP_SAMPLE_DEPARTURES = 3;
export function isUnevenTwoGapMiddayTerminalSample(departureTimes: readonly number[], branchTripCount = Infinity, branchHw = Infinity): boolean {
  const times = oncePerClockMinute(departureTimes).filter(t => clockMinute(t) >= HEADLINE_WINDOWS.midday.start && clockMinute(t) <= HEADLINE_WINDOWS.midday.end);
  if (times.length !== TWO_GAP_SAMPLE_DEPARTURES || branchTripCount <= TWO_GAP_SAMPLE_DEPARTURES) return false;
  const g1 = times[1] - times[0];
  const g2 = times[2] - times[1];
  return Math.max(g1, g2) >= Math.min(g1, g2) * UNEVEN_TWO_GAP_RATIO
    && Math.max(g1, g2) < branchHw * ALTERNATING_HOLE_RATIO;
}

// A branch's own dispatch-frequency median (computeHeadwayStats over the whole route+dir+day)
// has no minimum-sample floor, unlike the per-stop windowed values it gets compared against
// (medianHeadwayInWindow above requires minDeps=3). On sparse branches this produces a noisy
// median off a handful of gaps that can end up far from reality (issue #263 — confirmed case:
// Rennes route 55 Sunday, 4 total trips, branch median 121min vs. a uniform 60min at every
// stop including the terminal). 8 is empirically grounded off that case (4 trips) versus
// well-sampled real branches checked during the fix (dozens of trips/day).
export const MIN_RELIABLE_BRANCH_TRIPS = 8;

/**
 * Decide whether a route feature's displayed headway should be the terminal-stop-computed
 * value or the branch's own already-computed headway.
 *
 * Step 4 in process-core.ts prefers the terminal-computed value (it reflects only trips that
 * actually reach the terminus), but a shared terminal's combined frequency can look falsely
 * better than a branch's real frequency, so degrading to branchHw is normally protected —
 * unless branchHw itself is too thinly sampled to trust (see MIN_RELIABLE_BRANCH_TRIPS above).
 * Only call this once hasGenuineBranchPattern (below) has confirmed there's an actual branch
 * to protect in the first place.
 */
export function resolveTerminalHeadway(
  terminalComputedHw: number,
  branchHw: number | null,
  branchTripCount: number,
  minReliableBranchTrips: number = MIN_RELIABLE_BRANCH_TRIPS,
): number {
  if (
    branchHw != null &&
    branchTripCount >= minReliableBranchTrips &&
    terminalComputedHw < branchHw
  ) {
    return branchHw;
  }
  return terminalComputedHw;
}

/**
 * Merge a branch summary with a terminal period/hour summary. Headway data
 * scoped to the branch's own headsign is authoritative; only unscoped/shared
 * terminal data needs the slower-value protection used for trunk branches.
 */
export function resolveTerminalPeriodHeadway(
  terminalHeadway: number | null,
  branchHeadway: number | null,
  terminalIsBranchScoped: boolean,
): number | null {
  if (terminalIsBranchScoped) return terminalHeadway ?? branchHeadway;
  if (branchHeadway == null) return terminalHeadway;
  if (terminalHeadway == null) return branchHeadway;
  return Math.max(branchHeadway, terminalHeadway);
}

// Matches src/utils/routeBranchGeometry.ts's MIN_SHARED_STOPS_FOR_TRUNK, raised from 2 to 3
// after #448 found 2 let Halifax 7A/7B and GoRaleigh 11/11L misclassify on one coincidental
// shared stop. Duplicated rather than imported: pipeline/ never depends on src/ (separate
// runtime graphs), and both need the same "at least 3 stops before trusting an overlap" bar.
export const MIN_OVERLAP_STOPS_FOR_MEDIAN = 3;

/**
 * Minimum stop headway on a headsign's shared/overlap section (#494). A stop where two
 * same-headsign shapes converge (e.g. TTC 94's Wellesley Station short-turn joining the
 * full-length route) reads a genuinely lower combined headway than the shape's own solo stops —
 * but the bare minimum across those overlap stops is fragile: schedule-rounding drift between the
 * two patterns can make one or two stops read a minute or two lower than the rest even though the
 * corridor's real combined headway is higher (TTC 94: 2 of 9 overlap stops read 9 min from an
 * alternating 9/11 gap sequence while the other 7, including the stop where the patterns actually
 * meet, read a clean 10).
 *
 * Restricting to stops meaningfully faster than the shape's own period headway (`baseline`)
 * isolates the overlap section from solo stops, and taking the median — not the min — within
 * that section absorbs a one- or two-stop rounding outlier. Below `MIN_OVERLAP_STOPS_FOR_MEDIAN`
 * the median would just be that same outlier, so this falls back to the plain minimum in that
 * case, matching what this always returned before.
 */
export function headsignOverlapMinHeadway(vals: number[], baseline: number | null): number | null {
  if (vals.length === 0) return null;
  const overlapVals = baseline != null ? vals.filter(v => v < baseline * 0.85) : [];
  if (overlapVals.length < MIN_OVERLAP_STOPS_FOR_MEDIAN) return Math.min(...vals);
  const sorted = [...overlapVals].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

// route-report's own threshold for flagging a headway mismatch worth a second look — reused
// here so "is this a real branch" uses the same bar as "is this worth flagging" elsewhere.
export const BRANCH_MISMATCH_RATIO = 1.8;

/**
 * Step 4's headline from the terminal (#772). The branch decision (hasGenuineBranchPattern,
 * resolveTerminalHeadway) runs on plain medians, exactly as before the alternating-gap reading;
 * the typical terminal value then only ever raises the result. On typical values alone a
 * terminal of 30, 30, 60, 60, 30, 30 reads 40 against trunk stops at 60: the ratio falls under
 * the branch threshold, protection drops and the headline goes from 60 to 40. The typical value
 * is capped at the headsign's pooled terminal value when one is given.
 */
export function resolveTerminalHeadline(
  plainTerminalHw: number,
  plainNonTerminalStopHeadways: readonly number[],
  typicalTerminalHw: number,
  branchHw: number | null,
  branchTripCount: number,
  pooledTerminalHw: number | null = null,
): number {
  const plain = hasGenuineBranchPattern(plainTerminalHw, plainNonTerminalStopHeadways)
    ? resolveTerminalHeadway(plainTerminalHw, branchHw, branchTripCount)
    : plainTerminalHw;
  // The typical value never reads slower than the headsign's own pooled terminal value: a thin
  // shape that won dedupe can have a lopsided sample (ttc 96B's 9 early trips, 12, 12, 12, 27,
  // 24, 6, read 26 while the headsign runs every 12 to 17 at York Mills).
  const typical = pooledTerminalHw != null ? Math.min(typicalTerminalHw, pooledTerminalHw) : typicalTerminalHw;
  return Math.max(plain, typical);
}

/**
 * Does this route feature actually have a branch for resolveTerminalHeadway to protect?
 *
 * The branch-protection ratchet exists for one specific scenario: a route's terminal stop is
 * shared with other routes, so the *combined* frequency measured there looks better than this
 * branch's real frequency — protecting branchHw stops that combined number from leaking in.
 * That scenario requires the terminal to be a genuine outlier (notably *better* than the rest
 * of the route). When it isn't — the terminal's own frequency is in line with (or worse than)
 * the rest of the shape — there's no branch/trunk split happening at the terminus, so branchHw
 * has nothing legitimate to protect against and comparing an all-day branch median against a
 * midday-windowed terminal value is just picking between two statistics of one uniform service
 * (issue #263 follow-up: confirmed on several France routes with a flat stopHeadways profile,
 * e.g. Rennes 55, where every stop — including the terminal — already agreed).
 */
export function hasGenuineBranchPattern(
  terminalComputedHw: number,
  nonTerminalStopHeadways: readonly number[],
  ratioThreshold: number = BRANCH_MISMATCH_RATIO,
): boolean {
  if (nonTerminalStopHeadways.length === 0 || terminalComputedHw <= 0) return true;
  const sorted = [...nonTerminalStopHeadways].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
  return median / terminalComputedHw >= ratioThreshold;
}

// The uneven-gap thresholds live in shared/unevenGap.ts so the route card reads the same values (CIV-996).
export { MIN_UNSUSTAINED_EXCESS_MINUTES, MIN_UNSUSTAINED_RATIO } from '../shared/unevenGap.js';

/**
 * Does this specific reported headway (T) fairly describe every gap in the window, or does the
 * single worst gap blow past it by enough that a rider would actually notice? "Is the specific
 * number we're about to report actually representative of this window's real gaps."
 *
 * Previously used the same grace/violation-count tolerance determineTier (transit-phase2.ts)
 * uses for full-day tier classification. That tolerance counts *how many* gaps land somewhat
 * above the median, which made it fail on routes whose frequency legitimately tapers across a
 * multi-hour period (a subway running 2-3 min early evening, 4-5 min late evening: no single gap
 * is alarming, but enough of them cluster in the "somewhat above the 3-min median" band to trip
 * the violation count). Real-feed validation (2026-08-08) found this misfiring across ordinary
 * TTC bus and subway routes -- "every 9 min" flagged uneven over a 10-min gap, Line 1 flagged
 * over a 5-min gap on a 3-4 min service.
 *
 * An excess-minutes-only replacement fixed those but broke the opposite direction: infrequent
 * routes (20-60 min headway) that simply wind down toward one longer gap at the end of service
 * cleared a minutes floor easily without being genuinely uneven. Requiring both an absolute
 * excess AND a ratio -- the wait has to be a lot of extra minutes AND roughly double what was
 * promised -- is what actually distinguishes a real gap in service from an ordinary taper, on
 * both high- and low-frequency routes.
 *
 * Issue #281 (TTC route 10, Weekday, Van Horne -> Victoria Park): midday gaps [315, 30], median
 * 173. Excess is 315-173=142 and ratio is 315/173=1.82 -- clears both bars, still correctly
 * flags "173" as not a fair description of that period. Deliberately does NOT touch
 * transit-phase2.ts's determineTier itself, which drives live tier/color for every route on the
 * map and is unrelated to this rider-facing signal.
 */
export function isSustainedHeadway(
  gaps: number[],
  targetHeadway: number,
  minExcessMinutes: number = MIN_UNSUSTAINED_EXCESS_MINUTES,
  minRatio: number = MIN_UNSUSTAINED_RATIO,
): boolean {
  if (gaps.length === 0 || targetHeadway <= 0) return true;
  const maxGap = Math.max(...gaps);
  const isRealGap = (maxGap - targetHeadway >= minExcessMinutes) && (maxGap / targetHeadway >= minRatio);
  return !isRealGap;
}

/**
 * #1432: whether a period's gaps are even enough for its typical gap to be the wait. With exactly two
 * gaps (three departures) the median is their mean, which takes in the long gap itself: GO 33's PM at
 * Mount Pleasant (15:40, 18:18, 18:58: gaps 158 and 40) read "every 99" though riders wait 158. There
 * the longer gap is tested against the shorter one, under the settled 1.7x / 15-minute test (two gaps
 * of 15 and 4 pass: TTC 300's Victoria Park short turn). With three or more gaps the median is one of
 * the gaps or the mean of two middle ones, and the settled test is unchanged. It decides how a period
 * reads (isUnevenPeriod), not whether it is steady: the steadiness
 * flag also decides whether a branch counts for its direction (D1), and flipping it there dropped
 * sparse branches and made headlines read faster (SEPTA T3 Saturday 91 to 15). The pooled reading
 * (stopPools) keeps its own guard: sending its three-departure windows to their longest wait let the
 * per-stop fallbacks read faster (GO 41's headline 68 to 35).
 */
export function isSteadyPeriodGaps(gaps: readonly number[], typical: number): boolean {
  if (gaps.length === 2) return isSustainedHeadway([Math.max(gaps[0], gaps[1])], Math.min(gaps[0], gaps[1]));
  return isSustainedHeadway([...gaps], typical);
}

/**
 * Shared by the frequent-service check (hasSustainedFrequentService) below -- only the window
 * and threshold differ between them. At least one departure every maxGapMinutes across the whole
 * [start, end] window, with no gap -- including the boundary gaps from window start to the first
 * departure and from the last departure to window end -- exceeding that. A route whose first
 * trip in the window doesn't leave until well after it opens isn't really covering that window
 * even if every trip after that is tightly spaced, so boundary gaps are checked the same as
 * internal ones.
 */
export function hasSustainedServiceInWindow(
  departureTimes: number[],
  start: number,
  end: number,
  maxGapMinutes: number,
  /** The longest wait from the window's start to the first departure and from the last to its end; defaults to maxGapMinutes. */
  maxEdgeMinutes: number = maxGapMinutes,
): boolean {
  const times = withoutStartUpTrips(oncePerClockMinute(departureTimes).filter(t => clockMinute(t) >= start && clockMinute(t) <= end), start, end);
  if (times.length === 0) return false;
  if (times[0] - start > maxEdgeMinutes) return false;
  if (end - times[times.length - 1] > maxEdgeMinutes) return false;
  for (let i = 1; i < times.length; i++) {
    if (times[i] - times[i - 1] > maxGapMinutes) return false;
  }
  return true;
}


/**
 * Normalize both GTFS overnight notations before the Night Service gap check:
 * plain 00:00-05:59 times need a +24-hour copy, while overnight-only service
 * IDs already arrive in `overnightOnlyTimes` shifted into the same window.
 */
export function nightServiceDepartureTimes(
  routeTimes: number[] | undefined,
  overnightOnlyTimes: number[] = [],
): number[] {
  return forCrossMidnightWindow(
    [...(routeTimes ?? []), ...overnightOnlyTimes],
    STRETCH_NIGHT_END_MIN,
  );
}

// Frequent Network window: 7am-7pm, matching Victoria (BC Transit)'s own "Frequent" product
// definition exactly (see Atlas-Editorial research/frequent-service-research-2026-09/CRITERIA.md for the full cross-agency survey this
// was decided from). Weekday only -- process-core.ts only computes this for the Weekday day-type,
// same as how Night Service's window sits outside TIME_PERIODS rather than reusing amPeak/midday/
// pmPeak (7am cuts into amPeak's 6am start; 7pm lands exactly on pmPeak's own end).
// The windows themselves are in shared/rules/periods.ts (rules audit, move 4).
export { FREQUENT_SERVICE_WINDOW_END_MIN, FREQUENT_SERVICE_WINDOW_START_MIN };
export const FREQUENT_SERVICE_MAX_GAP_MINUTES = 15;

export { RESEARCH_FREQUENT_SERVICE_DAYTIME_END_MIN, RESEARCH_FREQUENT_SERVICE_EXTENDED_END_MIN, RESEARCH_FREQUENT_SERVICE_START_MIN };

export type ResearchFrequentServiceFlags = {
  daytime15: boolean;
  daytime30: boolean;
  extended15: boolean;
  extended30: boolean;
};

export function computeResearchFrequentService(departureTimes: number[]): ResearchFrequentServiceFlags {
  return {
    daytime15: hasSustainedServiceInWindow(departureTimes, RESEARCH_FREQUENT_SERVICE_START_MIN, RESEARCH_FREQUENT_SERVICE_DAYTIME_END_MIN, 15),
    daytime30: hasSustainedServiceInWindow(departureTimes, RESEARCH_FREQUENT_SERVICE_START_MIN, RESEARCH_FREQUENT_SERVICE_DAYTIME_END_MIN, 30),
    extended15: hasSustainedServiceInWindow(departureTimes, RESEARCH_FREQUENT_SERVICE_START_MIN, RESEARCH_FREQUENT_SERVICE_EXTENDED_END_MIN, 15),
    extended30: hasSustainedServiceInWindow(departureTimes, RESEARCH_FREQUENT_SERVICE_START_MIN, RESEARCH_FREQUENT_SERVICE_EXTENDED_END_MIN, 30),
  };
}

/**
 * Does this route have sustained frequent service: at least one departure every
 * maxGapMinutes across the whole 7am-7pm window, with no gap at either edge -- same boundary
 * rule as the night window once did. Weekday only (see Atlas-Editorial research/frequent-service-research-2026-09/CRITERIA.md).
 */
export function hasSustainedFrequentService(
  departureTimes: number[],
  start: number = FREQUENT_SERVICE_WINDOW_START_MIN,
  end: number = FREQUENT_SERVICE_WINDOW_END_MIN,
  maxGapMinutes: number = FREQUENT_SERVICE_MAX_GAP_MINUTES,
): boolean {
  return hasSustainedServiceInWindow(departureTimes, start, end, maxGapMinutes);
}

/**
 * #897: an overnight window of exactly three departures whose two gaps the shared steadiness test
 * (isSustainedHeadway) calls uneven: a close pair, then a hole of hours. The value of two gaps is
 * their mean (TTC 504 weekday 116, CTA 55 Sunday 105), a wait no rider sees, so the period reads
 * no value; its coverage and max gap still show the hole. TTC 300 weekday's short turn to Victoria
 * Park (04:38, 04:53, 04:57: gaps 15 and 4) is steady under the same test and keeps its 10.
 */
export function isSparseOvernightWindow(departureTimes: readonly number[]): boolean {
  const times = sparseTestTimes(departureTimes);
  if (times == null) return false;
  const gaps = [times[1] - times[0], times[2] - times[1]];
  // The rounded value, as computePeriodSustained reads it, so the two never disagree.
  return !isSustainedHeadway(gaps, Math.round((gaps[0] + gaps[1]) / 2));
}

/**
 * The three overnight departures the #897 test reads, null when the window has another count.
 * CIV-1746: a fourth departure at exactly 06:00 is the next morning's first trip, not the night's,
 * so three night departures plus a 06:00 are tested on the three. TTC 63 Saturday at Liberty Village
 * (02:04, 02:19, the day's own 05:48 and 06:00) read every 15 with the 06:00 counted. Only this
 * test leaves it out: every other window, and every value reader, is unchanged.
 */
function sparseTestTimes(departureTimes: readonly number[]): number[] | null {
  const { start, end } = PERIODS.overnight;
  const times = departuresInWindow(departureTimes, start, end, true);
  if (times.length === 3) return times;
  if (times.length === 4 && times[3] === end) return times.slice(0, 3);
  return null;
}

/**
 * #897: the overnight value a sparse window withholds (the mean of its two gaps), null when the
 * window is not sparse. Route grading still weighs it to pick the period's source, so withholding
 * the number never hands the period to another source's value.
 */
export function sparseOvernightHeadway(departureTimes: readonly number[]): number | null {
  if (!isSparseOvernightWindow(departureTimes)) return null;
  const { start, end } = PERIODS.overnight;
  // The same three departures the test read (CIV-1746).
  return medianHeadwayInWindow(sparseTestTimes(departureTimes)!, start, end, MIN_SCHEDULE_DEPARTURES, true);
}

/**
 * CIV-1799: one period's median from a departure list, before the #897 sparse-overnight rule withholds it.
 * periodHeadwayInWindow reads it, and so do the readers that keep the withheld value themselves (process-core's
 * per-stop values, which hand a sparse window's value to Step 5 as sparseOvernightStopHw).
 */
export function periodMedianHeadway(departureTimes: readonly number[], key: PeriodKey, typical = true): number | null {
  const { start, end } = PERIODS[key];
  return medianHeadwayInWindow(forCrossMidnightWindow([...departureTimes], end), start, end, MIN_SCHEDULE_DEPARTURES, typical);
}

/** One period's value from a departure list: computePeriodHeadways for a single period. */
export function periodHeadwayInWindow(departureTimes: number[], key: PeriodKey, typical = true): number | null {
  if (key === 'overnight' && isSparseOvernightWindow(departureTimes)) return null;
  return periodMedianHeadway(departureTimes, key, typical);
}

/** A window the period readers read: a period, or a CIV-2013 chart window read the same way (pipeline/tripSets.ts). */
export type ReadWindow = { readonly key: string; readonly start: number; readonly end: number };
const PERIOD_READ_WINDOWS: readonly ReadWindow[] = (Object.keys(PERIODS) as PeriodKey[]).map(key => ({ key, ...PERIODS[key] }));

// The median deliberately stays based on departures inside the period. A separate max-gap value
// below captures the part of every departure gap that overlaps the period, including boundary-
// crossing gaps, without letting one large gap change the existing median.
export function computePeriodHeadways(departureTimes: number[], typical = true, windows: readonly ReadWindow[] = PERIOD_READ_WINDOWS): HeadwayByPeriod {
  const result: Record<string, number | null> = {};
  for (const { key, start, end } of windows) {
    result[key] = key in PERIODS
      ? periodHeadwayInWindow(departureTimes, key as PeriodKey, typical)
      : medianHeadwayInWindow(forCrossMidnightWindow([...departureTimes], end), start, end, MIN_SCHEDULE_DEPARTURES, typical);
  }
  return result as HeadwayByPeriod;
}

/** Worst wait across the entire period, including both window edges, rounded up to minutes.
 * Unlike the historical median and max gap, this also measures late starts and early finishes.
 * One departure is enough to measure coverage; no departure inside the window means no service.
 * A period is [start, end): a departure exactly at the end belongs to the next period. That
 * includes overnight, whose 30:00 end is the next morning's 06:00 AM-peak start, so a route's
 * 06:00 first trip no longer reads as overnight service with a 240-min wait (coast-rta TL-147).
 */
export function computePeriodCoverageHeadways(departureTimes: number[], windows: readonly ReadWindow[] = PERIOD_READ_WINDOWS): HeadwayByPeriod {
  const result: Record<string, number | null> = {};
  for (const { key, start, end } of windows) {
    const times = departuresInWindow(departureTimes, start, end, false);
    if (times.length === 0) {
      result[key] = null;
      continue;
    }
    let worstWait = Math.max(times[0] - start, end - times[times.length - 1]);
    for (let i = 1; i < times.length; i++) worstWait = Math.max(worstWait, times[i] - times[i - 1]);
    result[key] = Math.ceil(worstWait);
  }
  return result as HeadwayByPeriod;
}

/**
 * Return the longest wait represented inside each period.
 *
 * A gap crossing a period boundary is clipped to the period window. For example, a gap from
 * 8:00 to 10:00 contributes 60 minutes to the 9:00–15:00 period, because that is the portion of
 * the wait inside the period. This keeps the value useful to riders while ensuring the gap is not
 * silently dropped from both adjacent periods (#281).
 */
// BUNCHED_DEPARTURE_MINUTES lives in shared/combinedService.ts (CIV-1092), with every other combining rule.

export function computePeriodMaxGaps(departureTimes: number[]): HeadwayByPeriodMaxGap {
  const result: HeadwayByPeriodMaxGap = {};
  for (const [key, { start, end }] of Object.entries(PERIODS) as [PeriodKey, { start: number; end: number }][]) {
    const times = [...new Set(forCrossMidnightWindow(departureTimes, end))]
      .sort((a, b) => a - b);
    let maxGap: number | null = null;
    let gaps = 0;
    let onlyGapInside = false;
    let pairGap = 0;
    for (let i = 1; i < times.length; i++) {
      const overlapStart = Math.max(start, times[i - 1]);
      const overlapEnd = Math.min(end, times[i]);
      if (overlapEnd > overlapStart) {
        const gap = overlapEnd - overlapStart;
        maxGap = maxGap == null ? gap : Math.max(maxGap, gap);
        gaps++;
        onlyGapInside = times[i - 1] >= start && times[i] <= end;
        pairGap = times[i] - times[i - 1];
      }
    }
    // CIV-1721 (#1548): a period whose only gap lies between two departures both inside it, at most
    // BUNCHED_DEPARTURE_MINUTES apart, has one bus to a rider, so no gap: LA Metro 217's doubled school
    // trip to Washington Fairfax Hub (15:32 and 15:33) read a PM peak longest gap of 1. A pair further
    // apart keeps its gap, a real wait (St-Lévis 200 at 14:22 and 14:51 keeps 29). Coverage still shows
    // the wait across the period.
    result[key] = gaps === 1 && onlyGapInside && pairGap <= BUNCHED_DEPARTURE_MINUTES ? null : maxGap;
  }
  return result;
}

/**
 * The longest gap between two departures inside [start, end], without the clipped run from the window's start to its
 * first departure or from its last departure to the window's end (CIV-990). Null with under two departures. One
 * calculation for the published longest gap (CIV-995) and runsThroughPeriod's hole check.
 */
export function innerMaxGapInWindow(departureTimes: readonly number[], start: number, end: number): number | null {
  const t = departuresInWindow(departureTimes, start, end, true);
  let longest: number | null = null;
  for (let i = 1; i < t.length; i++) longest = Math.max(longest ?? 0, t[i] - t[i - 1]);
  return longest;
}

/** CIV-995: innerMaxGapInWindow for each period. */
export function computePeriodInnerMaxGaps(departureTimes: readonly number[]): HeadwayByPeriodMaxGap {
  const result: HeadwayByPeriodMaxGap = {};
  for (const [key, { start, end }] of Object.entries(PERIODS) as [PeriodKey, { start: number; end: number }][]) {
    result[key] = innerMaxGapInWindow(departureTimes, start, end);
  }
  return result;
}

/**
 * The sparkline hour headways: per hour, the median over at least three departures, widening past the strict hour
 * only when it has fewer than three on its own (#282; two departures can be an accidental cluster, HRT 967). One
 * calculation for a feature's headwayByHour, the per-stop hours, the headsign terminal's hours and a stretch's rows.
 */
export function computeHourHeadways(departureTimes: number[], hours: readonly number[]): HeadwayByHour {
  const byHour: HeadwayByHour = {};
  for (const h of hours) byHour[h] = adaptiveMedianHeadwayInWindow(departureTimes, h * 60, MIN_SCHEDULE_DEPARTURES);
  return byHour;
}

/** Return the largest gap that starts during each 60-minute sparkline hour. */
export function computeHourMaxGaps(departureTimes: number[], hours: readonly number[]): HeadwayByHourMaxGap {
  const times = [...new Set(departureTimes)].sort((a, b) => a - b);
  const result: HeadwayByHourMaxGap = {};
  for (const hour of hours) {
    const start = hour * 60;
    const end = start + 60;
    let maxGap: number | null = null;
    for (let i = 0; i < times.length - 1; i++) {
      if (times[i] < start || times[i] >= end) continue;
      const gap = times[i + 1] - times[i];
      maxGap = maxGap == null ? gap : Math.max(maxGap, gap);
    }
    result[hour] = maxGap;
  }
  return result;
}

/**
 * CIV-1010: how many departures leave in each clock hour (distinct minutes), only hours with one or more. A
 * direction's last hour of the day counts too, which maxGapByHour cannot say (it needs a next departure), and an
 * hourly route counts every hour, which headwayByHour cannot (it needs three departures in a 60-90 minute window).
 */
export function computeHourDepartureCounts(departureTimes: number[], hours: readonly number[]): Record<number, number> {
  const times = [...new Set(departureTimes)];
  const result: Record<number, number> = {};
  for (const hour of hours) {
    const n = times.filter(t => t >= hour * 60 && t < hour * 60 + 60).length;
    if (n > 0) result[hour] = n;
  }
  return result;
}

/**
 * #1873: how many departures a list holds over the whole service day (distinct times, as computeHourDepartureCounts
 * counts them), including those its hours leave out: AC Transit writes its All Nighters' trips 00:20-05:30 on the
 * service day, so the 800 counted 4 a direction from 5 AM on and runs 12-14.
 */
export function countDayDepartures(departureTimes: readonly number[]): number {
  return new Set(departureTimes).size;
}

/**
 * CIV-1611: the earliest and latest departure in one clock hour, from the same membership rule as
 * computeHourDepartureCounts (a time counts in [hour*60, hour*60+60)), in whole minutes. Null when the hour has none.
 */
export function departureBoundsInHour(departureTimes: readonly number[], hour: number): { first: number; last: number } | null {
  let first = Infinity;
  let last = -Infinity;
  for (const t of departureTimes) {
    if (t < hour * 60 || t >= hour * 60 + 60) continue;
    if (t < first) first = t;
    if (t > last) last = t;
  }
  return Number.isFinite(first) ? { first: Math.round(first), last: Math.round(last) } : null;
}

/** CIV-1611, CIV-1605: the published shape (shared/routeProperties.ts). */
export type DepartureSpan = RouteDepartureSpan;

/**
 * CIV-1611: the first and last departure among the hours computeHourDepartureCounts counts (its first hour's earliest
 * time, its last hour's latest), so the span and the hour counts always come from one list. CIV-1605: an end is left
 * out when the list departs earlier or later than the counted hours, and each empty hour inside the day is a gap
 * between exact times, so a bar drawn from it never shows service that isn't there. Undefined with none.
 */
export function computeDepartureSpan(departureTimes: readonly number[], hours: readonly number[]): DepartureSpan | undefined {
  // In clock order (SPARKLINE_HOURS lists 5 AM last, as the sparkline's overnight tail).
  const counted = [...hours].sort((a, b) => a - b)
    .map(h => ({ h, b: departureBoundsInHour(departureTimes, h) }))
    .filter((x): x is { h: number; b: { first: number; last: number } } => x.b != null);
  if (counted.length === 0) return undefined;
  const firstHour = counted[0].h;
  const lastHour = counted[counted.length - 1].h;
  const gaps: Array<[number, number]> = [];
  for (let i = 1; i < counted.length; i++) {
    if (counted[i].h > counted[i - 1].h + 1) gaps.push([counted[i - 1].b.last, counted[i].b.first]);
  }
  return {
    ...(departureTimes.every(t => t >= firstHour * 60) ? { first: counted[0].b.first } : {}),
    ...(departureTimes.every(t => t < lastHour * 60 + 60) ? { last: counted[counted.length - 1].b.last } : {}),
    ...(gaps.length ? { gaps } : {}),
  };
}

/**
 * CIV-2229 (#1772): the first of a route direction's trip-start departures (each trip's first stop), read with the same day
 * window and the same rule for an early end as computeDepartureSpan: undefined when a trip leaves before the window.
 */
export function computeTripStartFirst(tripStartTimes: readonly number[]): number | undefined {
  return computeDepartureSpan(tripStartTimes, SPARKLINE_HOURS)?.first;
}

/**
 * #1791: the last of them (a night service's trips read after midnight, 24:00 on), by the same window and rule for a late
 * end: undefined when a trip leaves after the window. A route that runs through the night has no last boarding; the
 * readers leave it out by the Night Service verdict (routeRunsByPeriod's Overnight, shared/routeRuns.ts).
 */
export function computeTripStartLast(tripStartTimes: readonly number[]): number | undefined {
  return computeDepartureSpan(tripStartTimes, SPARKLINE_HOURS)?.last;
}

/** Return the typical scheduled gap range for each period, excluding one exceptional hole. */
export function computePeriodHeadwayRanges(departureTimes: number[]): HeadwayByPeriodRange {
  const result: HeadwayByPeriodRange = {};
  for (const [key, { start, end }] of Object.entries(PERIODS) as [PeriodKey, { start: number; end: number }][]) {
    const times = departuresInWindow(departureTimes, start, end, true);
    if (times.length < MIN_SCHEDULE_DEPARTURES) {
      result[key] = null;
      continue;
    }
    const gaps = times.slice(1).map((time, i) => time - times[i]).sort((a, b) => a - b);
    const last = gaps[gaps.length - 1];
    const next = gaps[gaps.length - 2];
    if (gaps.length >= RANGE_HOLE_MIN_GAPS && last - next >= RANGE_HOLE_MIN_EXTRA_MINUTES && last / next >= RANGE_HOLE_MIN_RATIO) gaps.pop();
    result[key] = { min: Math.round(gaps[0]), max: Math.round(gaps[gaps.length - 1]) };
  }
  return result;
}

// A window-edge gap (period start to the first departure, or the last departure to period end)
// many times larger than the period's own internal median signals a cluster-at-one-edge pattern
// (issue #299 -- confirmed case: TTC Line 1 overnight, 3 departures tightly clustered near the
// tail of the window with nothing else in it; internal gaps alone give a clean median of 5 and
// isSustainedHeadway has nothing to object to, since it never sees the 210-minute void between
// the window's own start and that first departure). This is deliberately compared against the
// period's own median, not run through isSustainedHeadway's grace tolerance -- that tolerance is
// calibrated for gap-to-gap consistency, not for a single edge void.
//
// The ratio was tuned against real TTC data, not picked in the abstract. 4x (matching
// DOMINANT_GAP_RATIO) looked reasonable in isolation but real-feed validation against TTC+MiWay
// flagged 24 amPeak and 18 pmPeak features, including TTC route 131 direction 1 (Old
// Finch/Morningview): 9 evenly-spaced departures at a consistent 13-min headway starting 70
// minutes into the 3-hour AM Peak window -- ratio 70/13 = 5.38, a legitimately-sustained route
// that simply starts later than the window's nominal boundary, not a data problem. Raising the
// ratio to 8 let that case pass while real gaps stayed caught: TTC route 32 direction 0
// (Renforth) at ratio 72/7 = 10.3 (a genuine 40%-of-window void before frequent service starts)
// and TTC route 952 direction 1 (Lawrence) midday at ratio ~23 (an AM/PM-peak-only commuter
// branch with no midday service at all) both still fail at 8. Every real-feed flip sampled by
// hand across both directions of the check (leading-edge and trailing-edge, TTC + MiWay) matched
// a genuine service gap, not an artifact of the ratio -- see #299's closing comment for the full
// validation trail before retuning this further.
export const BOUNDARY_DOMINANT_RATIO = 8;

/**
 * Parallel to computePeriodHeadways -- flags whether each period's own reported median actually
 * describes its gaps fairly (see isSustainedHeadway above and BOUNDARY_DOMINANT_RATIO below).
 * Kept as a separate field/function rather than changing headwayByPeriod's value shape: several
 * consumers of the published headwayByPeriod field (e.g. pipeline/refresh.ts, which writes it
 * into R2 history snapshots that already exist as bare numbers; pipeline/route-report.ts;
 * Corridors) declare their own independent number-shaped type for this field rather than
 * importing HeadwayByPeriod, so an object-shaped value would silently misread with no compiler
 * error and would disagree with already-persisted history data. A purely additive parallel field
 * avoids all of that -- every existing reader of headwayByPeriod is untouched, and
 * headwayByPeriod's own numbers (including TTC Line 1's overnight "5") are unchanged; only this
 * flag now correctly says that "5" doesn't describe real sustained coverage.
 */
/**
 * #1142 (Ryan, 2026-10-27, CIV-1018): a period the settled check calls steady can still be uneven: a
 * slower stretch made of several medium gaps rather than one long hole (TTC 320 weekday overnight:
 * every 5 from 2:00 to 3:20, every 15 from 3:20 to 4:50, read "every 5"). Uneven: the gaps of at
 * least UNEVEN_GAP_RATIO times the typical gap number UNEVEN_MIN_GAPS or more and add up to
 * UNEVEN_MIN_SHARE of the period or more. A slow first hour before the peak builds up is not (MBTA 7
 * AM: every 13-15 from 6:00 to 7:00, then every 3-6): slow gaps that are all the period's first gaps
 * and total UNEVEN_FIRST_HOUR_MINUTES or less. An uneven period reads its longest wait, as an
 * unsteady one does, and publishes the typical gap for the card's range.
 */
export const UNEVEN_GAP_RATIO = 2;
export const UNEVEN_MIN_SHARE = 0.25;
export const UNEVEN_MIN_GAPS = 2;
export const UNEVEN_FIRST_HOUR_MINUTES = 60;

/** Whether a period's departures are uneven around its typical gap (see UNEVEN_GAP_RATIO). */
export function isUnevenPeriod(departureTimes: readonly number[], start: number, end: number, typical: number | null | undefined): boolean {
  if (typical == null || typical <= 0) return false;
  const t = departuresInWindow(departureTimes, start, end, false);
  const gaps = t.slice(1).map((x, i) => x - t[i]);
  // #1432: three departures read their longest wait when the two gaps are not even (isSteadyPeriodGaps).
  if (gaps.length === 2) return !isSteadyPeriodGaps(gaps, typical);
  const slow = gaps.map((g, i) => ({ g, i })).filter(({ g }) => g >= UNEVEN_GAP_RATIO * typical);
  if (slow.length < UNEVEN_MIN_GAPS) return false;
  const total = slow.reduce((n, { g }) => n + g, 0);
  if (total < UNEVEN_MIN_SHARE * (end - start)) return false;
  const firstHour = slow.every(({ i }, k) => i === k) && total <= UNEVEN_FIRST_HOUR_MINUTES;
  return !firstHour;
}

export function computePeriodSustained(departureTimes: number[], windows: readonly ReadWindow[] = PERIOD_READ_WINDOWS): Partial<Record<PeriodKey, boolean>> {
  const result: Record<string, boolean> = {};
  for (const { key, start, end } of windows) {
    const dt = forCrossMidnightWindow(departureTimes, end);
    const times = departuresInWindow(departureTimes, start, end, true);
    const value = medianHeadwayInWindow(dt, start, end, MIN_SCHEDULE_DEPARTURES);
    if (value == null) continue;
    const gaps: number[] = [];
    for (let i = 1; i < times.length; i++) gaps.push(times[i] - times[i - 1]);
    // CIV-1958: the boundary waits in clock minutes (TTC 939 AM's 6:40:59 start is the timetable's 40 minutes).
    const leadingGap = clockMinute(times[0]) - start;
    const trailingGap = end - clockMinute(times[times.length - 1]);
    const boundarySustained = value > 0
      && leadingGap / value <= BOUNDARY_DOMINANT_RATIO
      && trailingGap / value <= BOUNDARY_DOMINANT_RATIO;
    result[key] = isSustainedHeadway(gaps, value) && boundarySustained;
  }
  return result as Partial<Record<PeriodKey, boolean>>;
}
