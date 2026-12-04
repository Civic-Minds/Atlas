/**
 * The direction trip-set selector (frequency focus step 3, `_reports/step3-tripsets-spec.md`).
 *
 * One answer to "which trips speak for a route direction": the direction's main stretch (the stops
 * every regular pattern serves) and its tails (a regular pattern's own run of at least
 * PIECE_PARAMS.minStops stops and PIECE_PARAMS.minKm off the main stretch). Every other
 * pattern is a variant: it forms no stretch, and its trips count wherever they serve. A stretch is
 * measured at its middle stop (decision D2) with every trip that serves it, at that trip's own
 * time there.
 *
 * Shadow only: processing stamps the results as JSON-only fields that nothing reads yet. Pure: no
 * I/O and no feature access. The scripts/handcheck/stretch-departures.py oracle (`--at mid`)
 * computes the same stretches from the feed zip.
 */
import { NIGHT_GRADES } from '../shared/nightService.js';
import { PERIOD_KEYS, PERIOD_MINUTES, SPARKLINE_HOURS, asNextNight, MINUTES_PER_DAY, type PeriodKey } from '../shared/config.js';
import { PERIOD_COVERAGE_MAX_HEADWAY, periodFilterValue } from '../shared/periodEligibility.js';
import { edgeWaitFailMask } from './edgeWaits.js';
import type { StretchRowValues } from '../shared/routeProperties.js';
import { DEFAULT_CRITERIA } from './defaults.js';
import { ALL_DAY_MIN_COVERAGE, BURST_MAX_SPAN_MINUTES, MIN_PEAK_BLOCK_DEPARTURES, MIN_SCHEDULE_DEPARTURES, computeHeadwayStats } from './transit-phase2.js';
import { ALL_DAY_MIDDAY_MAX_WAIT } from '../shared/worstDirection.js';
import { totalDepartures } from '../shared/combinedService.js';
import { NO_PERIOD_SERVICE_TILE_VALUE } from '../shared/pmtilesProps.js';
import {
  departuresInWindow,
  computeHourDepartureCounts,
  computeDepartureSpan,
  type DepartureSpan,
  computeHourHeadways,
  computePeriodInnerMaxGaps,
  innerMaxGapInWindow,
  computePeriodCoverageHeadways,
  computePeriodMaxGaps,
  computePeriodHeadways,
  isSteadyPeriodGaps,
  BOUNDARY_DOMINANT_RATIO,
  computePeriodSustained,
  computeResearchFrequentService,
  forCrossMidnightWindow,
  hasSustainedFrequentService,
  isSparseOvernightWindow,
  isSustainedHeadway,
  isUnevenPeriod,
  medianHeadwayInWindow,
  UNEVEN_GAP_RATIO,
  headlineDeparturesInWindow,
  HEADLINE_MIN_DEPARTURES,
  nightServiceDepartureTimes,
  clockTimes,
  keepingStartUpTrips,
} from './headway-utils.js';
import { LEGACY_PIECE_MINIMUM } from './pieceParams.js';
import { endSectionSlot, withEndSections } from './endSectionRows.js';
import { isRegularPieceInPeriod, piecesByTripsFromEnv, pieceMinimum, branchReadingsFromEnv, directionPieceReadings, headlineTrunk, pieceReadingsForFeature, trunkLongEnough, nameUnnamedPiece, piecePeriodTreatments, busiestStop } from './pieces.js';
import { SAME_TERMINAL_METERS } from './featureDedupe.js';
import { boardingMainStretchWait, riderWait } from './routeGrading.js';
import { EARTH_RADIUS_KM } from '../shared/rules/limits.js';
import { PUBLIC_TIER_MAXES, ROW_GAP_WORDS_RATIO, SLOW_START_MIN_DEPARTURES, SLOW_START_STEADY_RATIO, publicTierOf } from '../shared/rules/frequency.js';
import { DAYTIME_PERIOD_KEYS, FREQUENT_SERVICE_WINDOW_END_MIN, FREQUENT_SERVICE_WINDOW_START_MIN, NIGHT_MIDPOINT_MIN, STRETCH_NIGHT_END_MIN, STRETCH_NIGHT_START_MIN } from '../shared/rules/periods.js';
import type { PeriodEdge } from '../shared/periodEdge.js';

/** A short turn (stops all on a longer regular pattern) under this share of trips is a variant (the spec's regular-pattern share). */
export const SHORT_TURN_MIN_SHARE = 0.2;

/** Night for the stretch fields (D7): 2-5am, GTFS 26:00 to 29:00, in shared/rules/periods.ts (rules audit, move 4). */
export { STRETCH_NIGHT_END_MIN, STRETCH_NIGHT_START_MIN };

export interface TripVisit {
  stopId: string;
  /** GTFS clock minutes at this stop (24:00+ kept). */
  minutes: number;
  /** A departure on a genuinely overnight-only service (#297): also counts at minutes + 1440 for night. */
  overnightOnly?: boolean;
  /**
   * false: the visit shapes the trip's pattern but is not a departure stopDepsByGroup counts (a
   * chained trip's end, where the next trip of the block departs instead). Default true.
   */
  counted?: boolean;
  /**
   * true: the trip's last stop_time (an arrival, #1425). It shapes the pattern and the per-stop reads
   * like any visit. A stretch's times leave it out at the reading stop only when the trip touches the
   * stretch nowhere else and other trips leave from that stop. Default false.
   */
  final?: boolean;
}

/** One trip of a route direction day: its first visit of each stop, in stop_sequence order. */
export interface DirectionTrip {
  tripId: string;
  visits: readonly TripVisit[];
}

export interface Stretch {
  kind: 'main' | 'tail';
  /** CIV-1959 B4: a tail under the legacy 5 stops / 1 km that exists only because of ATLAS_PIECES_BY_TRIPS. It speaks in a period only where it is regular (rule D), and night verdicts leave it out. */
  byTrips?: true;
  /** B4: the daytime periods where this by-trips tail is a boundary: some regular pattern serves it and another regular pattern of the same period does not, and its own trips pass rule D. */
  activeIn?: readonly PeriodKey[];
  /** CIV-3802: an end section an agency names in endSectionRows (pipeline/endSectionRows.ts): a by-trips tail whose row is never hidden for not running through a period. */
  endSection?: true;
  /** CIV-1959 #1636: where a tail sits against the main stretch in its pattern's travel order (a tail that follows it, comes before it, or neither). Read only to name a piece; nothing published changes with it. */
  position?: 'after' | 'before' | 'between';
  /** Travel order. */
  stops: readonly string[];
  /** D2: the middle of the stops most of the stretch's trips serve. */
  refStop: string;
  lengthKm: number;
  /** Sorted unique departures at refStop, every trip that serves it. */
  times: readonly number[];
  /** times plus the #297 overnight-only shift, as nightServiceDepartureTimes builds them. */
  nightTimes: readonly number[];
  /** Trips serving refStop. */
  tripCount: number;
  /** CIV-995 (b): the ids of the trips the reading counts at refStop (a frequencies trip as tripId@offset). */
  countedTrips?: ReadonlySet<string>;
  /** CIV-995 (b): those of countedTrips that leave refStop (it is not their last stop). */
  departingTrips?: ReadonlySet<string>;
  /** CIV-1332: whether other service picks up riders at refStop (or within 400 m) soon after a night-only route's last bus (nightHandover). */
  handover?: NightHandover;
  /** CIV-1384: the mornings after this service day's evening at refStop (nightServicePasses nextDays). */
  nextDays?: ReadonlyArray<NextMorning>;
}

/**
 * CIV-1384 (Ryan, 2026-11-10: "The gap would be "Sunday" because it is during the Sunday service day"): a night
 * belongs to the service day it starts on, its evening, whichever day its early trips are written on. Each morning
 * that follows a day type's evening: 'own' when it is the same day type (a Weekday evening into a Weekday morning,
 * read from the day's own times with the #297 shift), or the next day type's raw departures at the stop and its
 * daytime handover there (a Weekday evening into Saturday's morning, Saturday's into Sunday's, Sunday's into a
 * Weekday's).
 */
export type NextMorning = 'own' | { times: readonly number[]; handover?: NightHandover };

/**
 * CIV-1332: given a night-only route's last night departure (GTFS minutes, as nightTimes), whether daytime service
 * starts at the stop or within NIGHT_HANDOVER_RADIUS_M of it within NIGHT_HANDOVER_MAX_WAIT_MIN after it. Built by
 * the caller (process-core nightHandoverAt) from every route's departures that day.
 */
export type NightHandover = (lastNightBus: number, writtenOnMorningDay: boolean) => boolean;

/** CIV-1332 (Ryan, 2026-11-03): daytime buses must start within 90 minutes of a night-only route's last trip. */
export const NIGHT_HANDOVER_MAX_WAIT_MIN = 90;
/** CIV-1332: "at the route's own stops (or within 400 m)". */
export const NIGHT_HANDOVER_RADIUS_M = 400;

export interface DirectionStretches {
  key: string;
  /** null: no stop is served by every regular pattern nor by more than half the trips. */
  main: Stretch | null;
  tails: readonly Stretch[];
  regularPatternCount: number;
  /** Trips on patterns that are not regular. */
  variantTripCount: number;
  /**
   * The regular patterns share no stop: disconnected pieces (TTC 25's halves, NYC subway S's
   * three shuttles). Each piece off the main stretch is a tail whatever its length, and at night
   * only the pieces that run at night must pass.
   */
  disconnected?: boolean;
  /**
   * CIV-1959 B1 (ATLAS_HEADLINE_FROM_TRUNK=1, set by the caller; off = today): the direction's value, coverage and filter
   * value are read from the trunk alone, never a branch or tail, where headlineTrunk finds a real shared core.
   */
  headlineFromTrunk?: boolean;
  /**
   * #899's midday input as main's rule reads it: the direction's longest midday wait at its
   * best-served stop over every trip, and whether that stop has a typical midday gap. Set by the
   * caller; without it the main stretch's own midday is read.
   */
  midday899?: { wait: number | null; hasReading: boolean };
  /**
   * The same direction built from only the trips that run in the 2-5am window (nightOnlyTrips):
   * the night version of the route, judged when the daytime main stretch has no night service
   * (Ryan, 2026-10-15: night service on part of the route counts, on the part it runs).
   */
  night?: DirectionStretches;
  /** CIV-1332: the handover check at a stop (nightHandover), set by the caller; each stretch's own is on Stretch.handover. */
  handoverAt?: (stopId: string) => NightHandover | undefined;
  /** CIV-1384: the mornings after this day's evening at a stop (Stretch.nextDays), set by the caller. */
  nextDaysAt?: (stopId: string) => ReadonlyArray<NextMorning>;
  /**
   * CIV-321 S1: departures at any stop of the direction, every trip that serves it (the same read
   * a stretch's reference stop gets). Not serialized.
   */
  timesAtStop?: (stop: string) => { times: readonly number[]; nightTimes: readonly number[]; tripCount: number; countedTrips?: ReadonlySet<string> };
  /**
   * CIV-321: along a drawn stop order, each stop's times over every trip that runs THROUGH it (Ryan,
   * 2026-10-18: the line is the track, coloured by the trains running along it, including those that
   * skip a stop). A trip that skips a stop between two it serves passes it at a time interpolated between them.
   */
  throughTimesAlong?: (stops: readonly string[]) => Array<{ times: readonly number[]; nightTimes: readonly number[]; tripCount: number }>;
  /**
   * #1072: for tail `i`, departures at the main stretch's reference stop of the trips that serve the
   * tail (`on`) and of the sibling trips (`off`: they serve none of the tail's stops but leave the
   * main stretch elsewhere), both on regular patterns only. Read by the handover test in
   * rollupDirection. Not serialized.
   */
  tailHandoverTimes?: (tailIndex: number) => { on: readonly number[]; off: readonly number[] };
}

type Coord = [lat: number, lon: number];

function km(a: Coord, b: Coord): number {
  const p = Math.PI / 180;
  const x = (b[1] - a[1]) * p * Math.cos(((a[0] + b[0]) / 2) * p);
  const y = (b[0] - a[0]) * p;
  return EARTH_RADIUS_KM * Math.hypot(x, y);
}

function runKm(stops: readonly string[], stopCoord: (stopId: string) => Coord | undefined): number | null {
  let total = 0;
  for (let i = 1; i < stops.length; i++) {
    const a = stopCoord(stops[i - 1]);
    const b = stopCoord(stops[i]);
    if (!a || !b) return null;
    total += km(a, b);
  }
  return total;
}

/** D2: the stretch's stops served by more than half of the trips serving any of them, index floor(n / 2). */
function middleStop(stops: readonly string[], tripStops: readonly ReadonlySet<string>[]): string {
  const ids = new Set(stops);
  const serving = tripStops.filter(set => [...set].some(id => ids.has(id)));
  const majority = stops.filter(stop => serving.filter(set => set.has(stop)).length * 2 > serving.length);
  const pool = majority.length > 0 ? majority : stops;
  return pool[Math.floor(pool.length / 2)];
}

/** The trips' distinct counted departures at `stop`, earliest first. */
function departuresAt(trips: readonly DirectionTrip[], stop: string): number[] {
  return [...new Set(trips
    .map(trip => trip.visits.find(v => v.stopId === stop))
    .filter((v): v is NonNullable<typeof v> => v != null && v.counted !== false)
    .map(v => v.minutes))].sort((x, y) => x - y);
}

/** True when the trips, read at `stop`, run steadily through at least one period (steady and on both sides of its midpoint). */
function runsSteadily(trips: readonly DirectionTrip[], stop: string, periods: readonly PeriodKey[]): boolean {
  const times: number[] = [];
  for (const trip of trips) {
    const visit = trip.visits.find(v => v.stopId === stop);
    if (visit && visit.counted !== false) times.push(visit.minutes);
  }
  // CIV-1764: the pattern pick reads Overnight as before the start-up rule, so the rule moves Overnight figures only.
  const steady = keepingStartUpTrips(() => periodSustainedMid(times));
  return periods.some(period => steady[period] === true);
}

/**
 * The stretch selector's pattern rule on trips' first departures: at least MIN_SCHEDULE_DEPARTURES, not all within
 * BURST_MAX_SPAN_MINUTES, and a block inside one peak needs MIN_PEAK_BLOCK_DEPARTURES (CIV-3748: shared with rowSteadyByPeriod).
 */
export function tripsFormSchedule(starts: readonly number[]): boolean {
  if (starts.length < MIN_SCHEDULE_DEPARTURES) return false;
  if (Math.max(...starts) - Math.min(...starts) <= BURST_MAX_SPAN_MINUTES) return false;
  const onePeak = PERIOD_WINDOWS.some(w => (w.key === 'amPeak' || w.key === 'pmPeak') && starts.every(t => t >= w.start && t < w.end));
  return !onePeak || starts.length >= MIN_PEAK_BLOCK_DEPARTURES;
}

/** The daytime periods (06:00-23:00) that shape a route's stretches; late and overnight only shape a night route's. */
const DAYTIME_PERIODS: readonly PeriodKey[] = DAYTIME_PERIOD_KEYS;
const ALL_PERIODS: readonly PeriodKey[] = ['amPeak', 'midday', 'pmPeak', 'evening', 'late', 'overnight'];

/**
 * Splits one route direction day into its main stretch and tails, and reads each at its middle
 * stop. `trips` are the same trips (first visits, frequency-expanded departures included) that
 * build stopDepsByGroup for this key.
 */
export function directionStretches(
  key: string,
  trips: readonly DirectionTrip[],
  stopCoord: (stopId: string) => Coord | undefined,
  /** The trips whose departures are read at each stretch's middle stop; the shaping trips by default. */
  measureTrips: readonly DirectionTrip[] = trips,
  /**
   * 'shared': the main stretch is the stops every regular pattern serves (the daytime rule).
   * 'mostVisits': the regular pattern with the most stop visits (trips times stops), the rule the
   * daytime uses when regular patterns share no stop. The night version uses it, so a short owl
   * hop with many trips (TTC 353's 3-stop Tapscott hop) cannot become the night route.
   */
  mainBy: 'shared' | 'mostVisits' = 'shared',
  /** #1292: the main stretch's reference stop from the agency config (refStopOverrides), when it is on the main stretch. */
  mainRefStop?: string,
  /**
   * #1514: read a branch whose trips each skip a different stop or two (see below). Only for a route-direction-day an
   * agency names in branchReadCorrections: as a shared rule it changed other routes on two cloud dry runs (#1514).
   */
  poolBranchSkippers = false,
): DirectionStretches {
  const withVisits = trips.filter(trip => trip.visits.length > 0);
  const patterns = new Map<string, { stops: string[]; trips: DirectionTrip[] }>();
  for (const trip of withVisits) {
    const stops = trip.visits.map(v => v.stopId);
    const id = stops.join('>');
    const entry = patterns.get(id);
    if (entry) entry.trips.push(trip);
    else patterns.set(id, { stops, trips: [trip] });
  }
  let all = [...patterns.values()];
  if (all.length === 0) return { key, main: null, tails: [], regularPatternCount: 0, variantTripCount: 0 };
  // Regular: the pattern runs steadily through at least one period at its own middle stop (the
  // steady test plus the D8 midpoint test). Stray, part-day and garage trips fail it, whatever
  // their share of trips; a branch every 30 all day passes it (TTC 102D to Major Mackenzie, 18%).
  // Daytime service shapes the stretches: a night-only pattern (CTA 87's owl over part of the
  // route) is a variant by day, so it cannot shrink the main stretch to its own stops and leave the
  // rest of the route as tails that drop out at night. A route with no steady daytime pattern
  // (a night route) is shaped by the patterns that run steadily in any period.
  // #720's minimum evidence for a timetable, on the pattern's own trips (not phase 2's per-shape
  // class, which a feed giving each trip its own shape defeats): fewer than
  // MIN_SCHEDULE_DEPARTURES trips, or all of them within BURST_MAX_SPAN_MINUTES, is one-off or a
  // burst and never a branch; a pattern running only in one rush-hour period needs
  // MIN_PEAK_BLOCK_DEPARTURES there (TransLink 044's Dundarave Express: 15:06, 16:03, 17:07). Three
  // trips spread over the day are a schedule (GO 88C, Saturday 10:00-14:30).
  const isEligible = (p: { trips: readonly DirectionTrip[] }) => tripsFormSchedule(p.trips.map(t => t.visits[0].minutes));
  let eligible = all.filter(isEligible);
  // Two stops are one terminal when they are the same stop or within SAME_TERMINAL_METERS.
  const sameTerminal = (a: string, b: string) => {
    if (a === b) return true;
    const p = stopCoord(a), q = stopCoord(b);
    return p != null && q != null && km(p, q) * 1000 <= SAME_TERMINAL_METERS;
  };
  const steadyIn = (periods: readonly PeriodKey[]) => eligible.filter(p => runsSteadily(p.trips, p.stops[Math.floor(p.stops.length / 2)], periods));
  let regular = steadyIn(DAYTIME_PERIODS);
  const steadyByDay = regular.length > 0;
  if (regular.length === 0) regular = steadyIn(ALL_PERIODS);
  // #1514: a branch whose trains each skip a different stop or two is split into several small
  // patterns, none steady alone, so the branch is never read and the route shows its busier trunk
  // (MBTA Providence, PM: the shared trunk every 25 while Providence trains run every 66). Here a
  // pattern that is not regular takes in the trips that serve a subset of its stops, in order,
  // between the same two end stops, when together they run steadily by day, and only when the
  // pattern reaches a branch: a run of stops long enough to be a tail (PIECE_PARAMS.minStops and
  // minKm) that no regular pattern serves. Off by default: process-core asks for it only for the
  // route-direction-days in an agency's branchReadCorrections, and uses the result only for the
  // periods named there.
  if (steadyByDay && poolBranchSkippers) {
    const regularStops = new Set(regular.flatMap(p => p.stops));
    const min = pieceMinimum();
    const reachesBranch = (p: (typeof all)[number]) => {
      let run: string[] = [];
      for (const stop of [...p.stops, null]) {
        if (stop != null && !regularStops.has(stop)) { run.push(stop); continue; }
        if (run.length >= min.minStops && (runKm(run, stopCoord) ?? 0) >= min.minKm) return true;
        run = [];
      }
      return false;
    };
    const skipsStopsOf = (v: (typeof all)[number], p: (typeof all)[number]) => {
      if (v.stops.length >= p.stops.length || v.stops[0] !== p.stops[0] || v.stops[v.stops.length - 1] !== p.stops[p.stops.length - 1]) return false;
      let i = 0;
      for (const stop of p.stops) if (stop === v.stops[i]) i++;
      return i === v.stops.length;
    };
    const regularNow = new Set(regular);
    const absorbed = new Set<(typeof all)[number]>();
    for (const p of [...all].sort((x, y) => y.trips.length - x.trips.length || y.stops.length - x.stops.length)) {
      if (regularNow.has(p) || absorbed.has(p) || !reachesBranch(p)) continue;
      const skippers = all.filter(v => v !== p && !regularNow.has(v) && !absorbed.has(v) && skipsStopsOf(v, p));
      if (skippers.length === 0) continue;
      const pooled = { stops: p.stops, trips: [...p.trips, ...skippers.flatMap(v => v.trips)] };
      if (!isEligible(pooled) || !runsSteadily(pooled.trips, p.stops[Math.floor(p.stops.length / 2)], DAYTIME_PERIODS)) continue;
      p.trips = pooled.trips;
      for (const v of skippers) absorbed.add(v);
      regular.push(p);
      regularNow.add(p);
    }
    if (absorbed.size > 0) {
      all = all.filter(v => !absorbed.has(v));
      eligible = all.filter(isEligible);
    }
  }
  // CIV-786: a pattern that takes the same trip in turn with a regular sibling is regular too. HSR 16 on
  // weekends runs via Wilson every 30 from 7:19 to 11:49, then via Fiddler's Green every 30 from 12:19:
  // the morning pattern starts inside the AM peak and stops before midday ends, so it runs steadily
  // through no period of its own, and the main stretch became all of Fiddler's Green, whose middle
  // stop has no trips before noon (no midday value). Promoted only with #1072's handover evidence, at
  // the stops the two share: same two terminals (the same trip by another road), every trip of one
  // before every trip of the other, the 3 departures a value needs on each side, and the two
  // spacings and the gap at the handover passing the settled steadiness test against each other.
  if (regular.length > 0) {
    const sameEnds = (a: readonly string[], b: readonly string[]) => sameTerminal(a[0], b[0]) && sameTerminal(a[a.length - 1], b[b.length - 1]);
    // Daytime service shapes the stretches (as steadyIn above): a pattern that takes over only at night
    // (OC Transpo 39's after-midnight Place d'Orléans routing, 00:09-02:09) stays a variant by day.
    const daytimeWindows = PERIOD_WINDOWS.filter(w => DAYTIME_PERIODS.includes(w.key));
    const runsByDay = (p: (typeof all)[number]) =>
      p.trips.filter(t => daytimeWindows.some(w => t.visits[0].minutes >= w.start && t.visits[0].minutes < w.end)).length >= MIN_SCHEDULE_DEPARTURES;
    const takesTurnsWith = (p: (typeof all)[number], q: (typeof all)[number]): boolean => {
      if (p.stops.length < 2 || q.stops.length < 2 || !runsByDay(p) || !sameEnds(p.stops, q.stops)) return false;
      const pStops = new Set(p.stops);
      const shared = q.stops.filter(stop => pStops.has(stop));
      if (shared.length === 0) return false;
      const ref = shared[Math.floor(shared.length / 2)];
      const a = departuresAt(p.trips, ref), b = departuresAt(q.trips, ref);
      if (a.length < MIN_SCHEDULE_DEPARTURES || b.length < MIN_SCHEDULE_DEPARTURES) return false;
      const [first, second] = a[a.length - 1] < b[0] ? [a, b] : b[b.length - 1] < a[0] ? [b, a] : [null, null];
      if (!first || !second) return false;
      const everyA = medianHeadwayInWindow(a, a[0], a[a.length - 1], MIN_SCHEDULE_DEPARTURES, true);
      const everyB = medianHeadwayInWindow(b, b[0], b[b.length - 1], MIN_SCHEDULE_DEPARTURES, true);
      if (everyA == null || everyB == null || everyA <= 0 || everyB <= 0) return false;
      const near = (x: number, y: number) => isSustainedHeadway([x], y) && isSustainedHeadway([y], x);
      const gap = second[0] - first[first.length - 1];
      return near(everyA, everyB) && near(gap, everyA) && near(gap, everyB);
    };
    const regularNow = new Set(regular);
    const turnTakers = eligible.filter(p => !regularNow.has(p) && regular.some(q => takesTurnsWith(p, q)));
    if (turnTakers.length > 0) regular = [...regular, ...turnTakers];
  }
  // #1256: the busiest pattern can fail the steady test only because another pattern takes alternate trips.
  // Pace 542 on weekdays runs every 30, but a 6-trip pattern from another stop takes the 7:14, 7:50, 8:25,
  // 14:02, 15:03 and 17:29 slots, so the 22-trip pattern has an hour's hole in every period and only the
  // 6-trip pattern was regular: the main stretch was its 14 stops, 10 of them served by 6 trips. MATA 30's
  // two routings each run every 4 hours, alternating. Pooled where they meet, they are one steady service,
  // so both are regular and the main stretch is the stops they share. Only when the busiest pattern is not
  // regular itself, the two end (or start) at the same terminal, the other's trips fall between the
  // busiest's first and last at their shared middle stop, and together they run steadily through a daytime
  // period that neither does alone: a branch steady on its own, or a peak-only branch beside a steady
  // all-day pattern (Pace 808), is not pooled.
  const busiestEligible = eligible.length > 0 ? eligible.reduce((x, y) => (y.trips.length > x.trips.length ? y : x)) : null;
  if (busiestEligible && !regular.includes(busiestEligible)) {
    const top = busiestEligible;
    const alternatesWithTop = (q: (typeof all)[number]): boolean => {
      if (q === top) return false;
      const qStops = new Set(q.stops);
      const shared = top.stops.filter(stop => qStops.has(stop));
      if (shared.length < 2) return false;
      const meet = sameTerminal(top.stops[top.stops.length - 1], q.stops[q.stops.length - 1]) || sameTerminal(top.stops[0], q.stops[0]);
      if (!meet) return false;
      const ref = shared[Math.floor(shared.length / 2)];
      const a = departuresAt(top.trips, ref), b = departuresAt(q.trips, ref);
      if (a.length < MIN_SCHEDULE_DEPARTURES || !b.some(t => t > a[0] && t < a[a.length - 1])) return false;
      const alone = periodSustainedMid(a), other = periodSustainedMid(b);
      const together = periodSustainedMid([...new Set([...a, ...b])].sort((x, y) => x - y));
      return DAYTIME_PERIODS.some(k => together[k] === true && alone[k] !== true && other[k] !== true);
    };
    const partners = eligible.filter(alternatesWithTop);
    if (partners.length > 0) regular = [...new Set([...regular, top, ...partners])];
  }
  // A short turn: a regular pattern whose stops all lie on a longer regular pattern shapes the
  // main stretch only when it carries a real share of the direction's trips (the spec's 20%).
  // Below it, it is a variant whose trips count where they serve: CTA 93's 7-trip Logan Square -
  // Foster turn (18%) shrank the main stretch to its own stops and its evening trips read as
  // evening service on the route, and SEPTA 66's 5-trip Cottman turn cut the trunk to 17 stops.
  // TTC 94's Wellesley pattern (half the trips) still shapes it, so the Harbord tail stays.
  // "On" a longer pattern: off it, the short turn has no run that would pass the tail test (a
  // turning loop of a stop or two at its end is not a branch: CTA 152's 8-trip Harlem turn).
  const regularSets = new Map(regular.map(p => [p, new Set(p.stops)]));
  // The short-turn share rule (SHORT_TURN_MIN_SHARE) is its own rule and keeps the 5 stop / 1 km test under B4 (Ryan decides whether 3+ steady trips replace it).
  const shortTurnMin = LEGACY_PIECE_MINIMUM;
  const liesOn = (p: (typeof regular)[number], other: (typeof regular)[number]) => {
    const on = regularSets.get(other)!;
    let run: string[] = [];
    const runs: string[][] = [];
    for (const stop of [...p.stops, null]) {
      if (stop != null && !on.has(stop)) { run.push(stop); continue; }
      if (run.length > 0) runs.push(run);
      run = [];
    }
    return runs.every(r => r.length < shortTurnMin.minStops || (runKm(r, stopCoord) ?? 0) < shortTurnMin.minKm);
  };
  const minorShortTurn = (p: (typeof regular)[number]) => p.trips.length < SHORT_TURN_MIN_SHARE * withVisits.length
    && regular.some(other => other !== p && other.stops.length > p.stops.length && liesOn(p, other));
  if (regular.some(p => !minorShortTurn(p))) regular = regular.filter(p => !minorShortTurn(p));
  // No pattern runs steadily: the most common one alone is regular.
  const busiest = (list: typeof all) => list.reduce((x, y) => (y.trips.length > x.trips.length ? y : x));
  if (regular.length === 0) regular = [busiest(all)];
  const variantTripCount = withVisits.length - totalDepartures(regular.map(p => p.trips.length));

  const tripStops = withVisits.map(trip => new Set(trip.visits.map(v => v.stopId)));
  // Main stretch: the stops every regular pattern serves, in the longest regular pattern's order.
  const longestRegular = regular.reduce((x, y) => (y.stops.length > x.stops.length ? y : x));
  let mainStops = mainBy === 'shared' ? longestRegular.stops.filter(stop => regular.every(p => p.stops.includes(stop))) : [];
  const disconnected = mainBy === 'shared' && mainStops.length === 0;
  if (mainStops.length === 0) {
    // Regular patterns that share no stop (a route run as two halves meeting at a hub, TTC 25
    // at Don Mills Station; two routes drawn as one group): the regular pattern with the most stop
    // visits (trips times stops) is the main stretch, and the others' own runs are its tails. Not
    // the one with the most trips: TTC 300's 2-stop Pearson T1-T3 hop would be main and the
    // 117-stop trunk a tail.
    const visits = (p: (typeof regular)[number]) => p.trips.length * p.stops.length;
    mainStops = [...regular.reduce((x, y) => (visits(y) > visits(x) ? y : x)).stops];
  }
  const common = new Set(mainStops);

  const timesAt = (stop: string, stretchStops?: readonly string[]) => {
    const times = new Set<number>();
    const overnight: number[] = [];
    let count = 0;
    // #1425: at a stretch's reading stop, a trip that ends there and touches the stretch nowhere else
    // only arrives at the stretch; where other trips leave from that stop, its arrival is not a departure
    // of the direction. Niagara 45B ends at NOTL Campus (4361, and goes on as route 40) while 45A starts
    // there: the one-stop stretch read every 8 against 45A's every 20 plus an hourly through trip.
    // Kept: a trip that runs along the stretch and ends at its reading stop (TTC 119A at 10470), and a
    // stop where every trip ends (Niagara 438, GRT 55): there the arrivals are the stretch's only reading.
    const inStretch = stretchStops ? new Set(stretchStops) : null;
    const arrivesOnly = (trip: DirectionTrip, visit: TripVisit) => inStretch != null && visit.final === true
      && !trip.visits.some(v => v.stopId !== stop && inStretch.has(v.stopId));
    const departsHere = inStretch != null && measureTrips.some(trip => {
      const visit = trip.visits.find(v => v.stopId === stop);
      return visit != null && visit.counted !== false && visit.final !== true;
    });
    const countedTrips = new Set<string>();
    const departingTrips = new Set<string>();
    for (const trip of measureTrips) {
      const visit = trip.visits.find(v => v.stopId === stop);
      if (!visit || visit.counted === false || (departsHere && arrivesOnly(trip, visit))) continue;
      count++;
      countedTrips.add(trip.tripId);
      if (visit.final !== true) departingTrips.add(trip.tripId);
      times.add(visit.minutes);
      if (visit.overnightOnly) overnight.push(visit.minutes + MINUTES_PER_DAY);
    }
    const sorted = [...times].sort((a, b) => a - b);
    return { times: sorted, nightTimes: nightServiceDepartureTimes(sorted, overnight), tripCount: count, countedTrips, departingTrips };
  };
  const stretch = (kind: Stretch['kind'], stops: readonly string[], lengthKm: number): Stretch => {
    const refStop = kind === 'main' && mainRefStop != null && stops.includes(mainRefStop) ? mainRefStop : middleStop(stops, tripStops);
    const all: Stretch = { kind, stops, refStop, lengthKm, ...timesAt(refStop) };
    const departing: Stretch = { kind, stops, refStop, lengthKm, ...timesAt(refStop, stops) };
    if (departing.tripCount === all.tripCount) return all;
    // #1425 guard: leaving the arrivals out may make a period read more often where the arrivals had
    // broken up real service (Niagara 45's AM read 71 against 45A every 20 plus the through trip). But
    // a period left with HEADLINE_MIN_DEPARTURES departures or fewer is too sparse to trust a faster
    // reading or a newly steady one: the settled steadiness test calls three departures steady around
    // the mean of their two gaps, and a steady main stretch lets a tail hand over and be read at its own
    // spacing (#1072). GO 33's PM at 00296 keeps 15:40, 18:18, 18:58 and its old reading (158).
    const before = stretchPeriods(all), after = stretchPeriods(departing);
    const sparseFaster = PERIOD_WINDOWS.some(({ key, start, end }) => {
      if (forCrossMidnightWindow([...departing.times], end).filter(t => t >= start && t < end).length > HEADLINE_MIN_DEPARTURES) return false;
      const b = before[key], a = after[key];
      const faster = a.value != null && (b.value == null || a.value < b.value);
      const newlySteady = (a.sustained === true && b.sustained !== true) || (a.sustainedMid === true && b.sustainedMid !== true) || (a.counts && !b.counts);
      return faster || newlySteady;
    });
    return sparseFaster ? all : departing;
  };

  const main = mainStops.length > 0 ? stretch('main', mainStops, runKm(mainStops, stopCoord) ?? 0) : null;

  // Tails: each regular pattern's runs off the main stretch, split wherever the set of regular
  // patterns serving the stops changes, that pass the shared-stretch test. Two branches that share
  // a road beyond the main stretch and then part (TTC 102B and 102D on Markham Rd, 102D alone to
  // Major Mackenzie) give a shared tail and a 102D-only tail, so the slower part is not read at a
  // stop both serve. The same segment from several patterns is one tail.
  const min = pieceMinimum();
  const servingSet = (stop: string) => regular.filter(p => p.stops.includes(stop)).map(p => regular.indexOf(p)).join(',');
  const segments = new Map<string, { stops: string[]; km: number; whole: boolean; position: 'after' | 'before' | 'between' }>();
  for (const pattern of regular) {
    let run: string[] = [];
    let runSet: string | null = null;
    let runStart = 0;
    const close = () => {
      // A disconnected piece is not a branch off the main stretch, so it is a stretch of its
      // own whatever its length (NYC subway S's 4-stop Franklin Av shuttle).
      const wholePiece = disconnected && run.length === pattern.stops.length;
      if (wholePiece || run.length >= min.minStops) {
        const length = runKm(run, stopCoord);
        const key = [...run].sort().join('>');
        if (length != null && (wholePiece || length >= min.minKm) && !segments.has(key)) {
          const runEnd = runStart + run.length;
          const mainBefore = pattern.stops.slice(0, runStart).some(stop => common.has(stop));
          const mainAfter = pattern.stops.slice(runEnd).some(stop => common.has(stop));
          segments.set(key, { stops: run, km: length, whole: wholePiece, position: mainBefore && !mainAfter ? 'after' : !mainBefore && mainAfter ? 'before' : 'between' });
        }
      }
      run = [];
      runSet = null;
    };
    for (const [stopIndex, stop] of pattern.stops.entries()) {
      if (common.has(stop)) { close(); continue; }
      const set = servingSet(stop);
      if (runSet !== null && set !== runSet) close();
      if (run.length === 0) runStart = stopIndex;
      run.push(stop);
      runSet = set;
    }
    close();
  }
  const merged = [...segments.values()];
  // CIV-1959 B4: a tail under the legacy minimum exists only with ATLAS_PIECES_BY_TRIPS, and only a regular one may be a piece
  // (3+ evenly spaced trips that run a whole daytime period, with no half-period floor: a short burst is no boundary). One-off and irregular runs (garage,
  // school, a single trip, uneven bursts) never split a piece.
  const regularInCache = new Map<(typeof regular)[number], Map<string, boolean>>();
  const regularIn = (q: (typeof regular)[number], start: number, end: number): boolean => {
    let byWindow = regularInCache.get(q);
    if (!byWindow) { byWindow = new Map(); regularInCache.set(q, byWindow); }
    const k = `${start}-${end}`;
    let hit = byWindow.get(k);
    if (hit === undefined) { hit = isRegularPieceInPeriod(departuresAt(q.trips, q.stops[Math.floor(q.stops.length / 2)]), start, end); byWindow.set(k, hit); }
    return hit;
  };
  const stretched = main ? merged.flatMap(t => {
    const s = { ...stretch('tail', t.stops, t.km), position: t.position };
    // Off, or a disconnected whole piece, or already legacy-sized: exactly as before.
    if (!piecesByTripsFromEnv() || t.whole || (t.stops.length >= LEGACY_PIECE_MINIMUM.minStops && t.km >= LEGACY_PIECE_MINIMUM.minKm)) return [s];
    // Per period: the patterns regular in it decide. A stop every regular trip of the period serves is no boundary in it (M101: the
    // limited pattern is gone at night, so the stops only the local served by day are part of the one piece then).
    const servers = regular.filter(q => q.stops.includes(t.stops[0]));
    const activeIn = PERIOD_WINDOWS.filter(({ key, start, end }) => DAYTIME_PERIODS.includes(key)
      && isRegularPieceInPeriod(s.times, start, end)
      && servers.some(q => regularIn(q, start, end))
      && regular.some(q => !servers.includes(q) && regularIn(q, start, end))).map(w => w.key);
    return activeIn.length > 0 ? [{ ...s, byTrips: true as const, activeIn }] : [];
  }) : [];
  // Legacy-sized tails first, by-trips ones after, so a tail's index among the headline voters is its index in the list.
  const tails = [...stretched.filter(t => !t.byTrips), ...stretched.filter(t => t.byTrips)];

  const timesAtStopCache = new Map<string, ReturnType<typeof timesAt>>();
  const timesAtStop = (stop: string) => {
    let hit = timesAtStopCache.get(stop);
    if (!hit) { hit = timesAt(stop); timesAtStopCache.set(stop, hit); }
    return hit;
  };
  const throughTimesAlong = (stops: readonly string[]) => {
    const index = new Map(stops.map((stop, i) => [stop, i] as const));
    const times = stops.map(() => new Set<number>());
    const overnight = stops.map(() => [] as number[]);
    const counts = stops.map(() => 0);
    for (const trip of measureTrips) {
      const at = new Map<number, TripVisit>();
      // #1910: how many of the trip's own stops off this line it has made by each visit, so a trip that leaves the line
      // between two of its stops (another branch's road) never counts at the line's stops in between.
      const offLineBefore = new Map<number, number>();
      let offLine = 0;
      for (const visit of trip.visits) {
        const i = index.get(visit.stopId);
        if (i == null) { offLine++; continue; }
        if (visit.counted === false || at.has(i)) continue;
        at.set(i, visit);
        offLineBefore.set(i, offLine);
      }
      if (at.size === 0) continue;
      const served = [...at.keys()].sort((a, b) => a - b);
      for (let s = 0; s < served.length; s++) {
        const from = served[s], to = served[s + 1] ?? served[s];
        const a = at.get(from)!, b = at.get(to)!;
        // The served stop itself, then the stops it skips before its next one, at times interpolated
        // between the two by stop position. #1910: only where the trip stays on this line between the two (an
        // express skipping stops); one that stops elsewhere in between ran another road (Spokane 20's via-Riverside
        // trips never pass Clarke Ave, yet read there and made the branch every 15 instead of 30).
        const leftLine = (offLineBefore.get(to) ?? 0) !== (offLineBefore.get(from) ?? 0);
        const last = to === from || leftLine ? from + 1 : to;
        for (let i = from; i < last; i++) {
          const minutes = i === from ? a.minutes : Math.round(a.minutes + ((b.minutes - a.minutes) * (i - from)) / (to - from));
          counts[i]++;
          times[i].add(minutes);
          if (a.overnightOnly) overnight[i].push(minutes + MINUTES_PER_DAY);
        }
      }
    }
    return stops.map((_, i) => {
      const sorted = [...times[i]].sort((a, b) => a - b);
      return { times: sorted, nightTimes: nightServiceDepartureTimes(sorted, overnight[i]), tripCount: counts[i] };
    });
  };
  const regularIds = new Set(regular.map(p => p.stops.join('>')));
  const tailHandoverTimes = (tailIndex: number) => {
    const tail = tails[tailIndex];
    const on = new Set<number>();
    const off = new Set<number>();
    if (!main || !tail) return { on: [], off: [] };
    const tailStops = new Set(tail.stops);
    // Siblings take the same trip between the same two terminals by another road (HSR 16: Meadowlands
    // to Garner at Wilson, via Wilson or via Fiddler's Green), on a regular pattern. A peak extension
    // or an evening cut-back to another terminal (CTA 28 to Union Station, TransLink 9 late to
    // Granville), and a few variant trips (AC Transit 22's late Grand Lake runs), leave the cut
    // stretch without service and are not a handover.
    const onPatterns = regular.filter(p => p.stops.some(stop => tailStops.has(stop)));
    const siblingOf = (stops: readonly string[]) => onPatterns.some(p =>
      sameTerminal(p.stops[0], stops[0]) && sameTerminal(p.stops[p.stops.length - 1], stops[stops.length - 1]));
    for (const trip of measureTrips) {
      const stops = trip.visits.map(v => v.stopId);
      if (!regularIds.has(stops.join('>'))) continue;
      const atRef = trip.visits.find(v => v.stopId === main.refStop);
      if (!atRef || atRef.counted === false) continue;
      if (stops.some(stop => tailStops.has(stop))) on.add(atRef.minutes);
      else if (stops.some(stop => !common.has(stop)) && siblingOf(stops)) off.add(atRef.minutes);
    }
    return { on: [...on].sort((a, b) => a - b), off: [...off].sort((a, b) => a - b) };
  };
  return { key, main, tails, regularPatternCount: regular.length, variantTripCount, disconnected: disconnected || undefined, timesAtStop, throughTimesAlong, tailHandoverTimes };
}

export interface StretchPeriod {
  /** Whether the stretch speaks for its direction in the period. */
  counts: boolean;
  /**
   * Whether it would count by the settled steadiness test alone, without CIV-1156's two-gap check on
   * tails. The all-day branch test reads this, so a branch that runs all day keeps deciding the
   * all-day value and Frequent Service (SEPTA T3 Saturday's 12-trip Darby branch: 91).
   */
  countsSettled: boolean;
  /** Steady: the period headway; not steady: the full-window wait (as tileEffectiveHeadwayExpr reads it). */
  value: number | null;
  headway: number | null;
  coverage: number | null;
  /** CIV-1958: the same full-window wait in clock minutes (clockTimes), for the coverage cap's yes/no only; absent: `coverage`. */
  coverageClock?: number | null;
  sustained: boolean | null;
  /** D8 shadow: sustained, and service runs on both sides of the period's midpoint. */
  sustainedMid: boolean | null;
  /** The value is one gap between departures, not a repeated cadence (see isOneGapPeriod). */
  oneGap: boolean;
  /** Steady by the settled check but uneven (#1142, isUnevenPeriod): the value is the longest wait. */
  uneven: boolean;
}

const PERIOD_WINDOWS = PERIOD_KEYS.map(key => ({ key, ...PERIOD_MINUTES[key] }));

/**
 * CIV-2013: the weekday windows the frequent-service chart may judge on, read exactly as a period is (the same value,
 * D1, CIV-238 edges): rule 9's Frequent Service window (07:00-19:00) and the weekday grading window (07:00-22:00).
 * Additive: nothing on screen reads them; the coverage study's window rules do (Atlas-Editorial research/canada-transit-coverage-2026-09).
 */
export const CHART_WINDOWS = [
  { key: 'frequentServiceWindow', start: FREQUENT_SERVICE_WINDOW_START_MIN, end: FREQUENT_SERVICE_WINDOW_END_MIN },
  { key: 'gradingWindow', start: DEFAULT_CRITERIA.dayTypes.Weekday!.timeWindow.start, end: DEFAULT_CRITERIA.dayTypes.Weekday!.timeWindow.end },
] as const;
export type ChartWindowKey = typeof CHART_WINDOWS[number]['key'];
/** A key the stretch readers read: every period, then the chart windows. Published period fields still read PERIOD_WINDOWS. */
type ReadKey = PeriodKey | ChartWindowKey;
const READ_WINDOWS: readonly { key: ReadKey; start: number; end: number }[] = [...PERIOD_WINDOWS, ...CHART_WINDOWS];

/** D8: sustained AND the first departure in [start, end] is before the midpoint AND the last after it. */
export function sustainedWithMidpoint(times: readonly number[], sustained: boolean | undefined, start: number, end: number): boolean | null {
  if (sustained == null) return null;
  const inWindow = times.filter(t => t >= start && t <= end);
  const midpoint = (start + end) / 2;
  return sustained && inWindow.length > 0 && inWindow[0] < midpoint && inWindow[inWindow.length - 1] > midpoint;
}

/**
 * CIV-3745 (#2078): a row's own late start or early end per daytime period, from its own departures at one stop (its measuring
 * stop), by rowPeriodEdge's rule: the period's filter value, steady only where D8's midpoint test agrees (#1715), and an edge
 * only where that value is the edge wait (periodEdge). Empty where no period has one.
 */
export function ownEdgesAtStop(departures: readonly number[]): Partial<Record<PeriodKey, StretchPeriodEdge>> {
  const times = [...new Set(departures)].sort((a, b) => a - b);
  const out: Partial<Record<PeriodKey, StretchPeriodEdge>> = {};
  if (times.length === 0) return out;
  const hw = computePeriodHeadways(times);
  const coverage = computePeriodCoverageHeadways(times);
  const sustained = computePeriodSustained(times);
  const sustainedMid = periodSustainedMid(times);
  for (const { key, start, end } of PERIOD_WINDOWS) {
    if (key === 'overnight' || hw[key] == null || coverage[key] == null) continue;
    const value = periodFilterValue({ headway: hw[key]!, coverage: coverage[key]!, sustained: sustained[key] === true && sustainedMid[key] !== false }) as number;
    const edge = periodEdge(times, start, end, value);
    if (edge) out[key] = edge;
  }
  return out;
}

/** Feature-level D8 shadow on a feature's own period times (`headwayByPeriodSustainedMid`). */
export function periodSustainedMid(times: readonly number[]): Partial<Record<PeriodKey, boolean>> {
  const sustained = computePeriodSustained([...times]);
  const out: Partial<Record<PeriodKey, boolean>> = {};
  for (const { key, start, end } of PERIOD_WINDOWS) {
    const mid = sustainedWithMidpoint([...new Set(forCrossMidnightWindow([...times], end))].sort((a, b) => a - b), sustained[key], start, end);
    if (mid != null) out[key] = mid;
  }
  return out;
}

/**
 * An unsteady period's value (its longest wait) is one gap between departures when no other gap
 * around it repeats it (TTC 10 weekday midday to Victoria Park: 09:07, 14:22, 14:52 shows 315; TTC
 * 166 to Milvan 302). The gaps are those between the period's departures and the departure on each
 * side of it; a gap repeats the value when the settled steadiness test calls neither one a real gap
 * over the other. A slow cadence repeats (MBTA 18 AM to Ashmont: 07:04, 08:28, then 09:52, every
 * 84; Halifax 401 PM every 99) and keeps its number, and so does regular service with one gap
 * inside it. A value that is only a late start or early end, matching no gap, is not one gap.
 */
export function isOneGapPeriod(times: readonly number[], start: number, end: number, value: number | null, sustained: boolean | undefined): boolean {
  // Steady periods show their cadence; unsteady ones, and those too thin to judge (two departures), show the wait.
  if (value == null || sustained === true) return false;
  const all = [...new Set(forCrossMidnightWindow([...times], end))].sort((a, b) => a - b);
  const inWindow = all.filter(t => t >= start && t <= end);
  if (inWindow.length === 0) return false;
  const before = all.filter(t => t < start);
  const after = all.filter(t => t > end);
  const seq = [...before.slice(-1), ...inWindow, ...after.slice(0, 1)];
  const gaps = seq.slice(1).map((t, i) => t - seq[i]);
  const near = (g: number) => isSustainedHeadway([value], g) && isSustainedHeadway([g], value);
  if (gaps.filter(near).length !== 1) return false;
  // Regular service around the gap keeps its cadence (TransLink 147 Saturday AM: 06:26, then every
  // 30 from 07:26): the gap stands alone only when the rest of the period has fewer than the three
  // departures a period value needs.
  const otherInWindow = inWindow.slice(1).map((t, i) => t - inWindow[i]).filter(g => !near(g));
  return otherInWindow.length < 2;
}

/** A stretch period's filter value: the headway when steady with every gap within the coverage cap, else the full-window wait. */
/**
 * CIV-1064, CIV-1414: an uneven stretch's longest wait, main stretch or tail alike. It counts every gap between its departures in
 * [start, end). It also counts the wait from the window's start to its first departure, or from its
 * last departure to the window's end, but only where the stretch has a departure on the other side
 * of that boundary. Then the wait is a real gap that the window cuts. Where it has none, the edge is
 * the start or end of its service, which is not a gap between buses. Like the settled edge rules
 * (#568), a window boundary is never an edge, and the first and last gaps between buses always count.
 * TTC 320 weekday overnight is the case: night service only, its last northbound bus at Eglinton is
 * 5:32, and its gaps are 5-15, but it read 28, the run from 5:32 to 6:00. A true start or end longer
 * than PERIOD_COVERAGE_MAX_HEADWAY keeps the full-window wait, as a steady period's does
 * (stretchFilterValue). A tail reads the same way (Ryan, 2026-11-12, CIV-1414): Sherbrooke 1's tail at
 * 268 left 7:07, 7:24 and 8:01, then nothing until 10:23, and read 37 between its own departures; the
 * 59 minutes from 8:01 to 9:00 are a wait the window cuts, so it reads 59. A tail whose service starts
 * inside the window still leaves out that start (the 6's Pelham Bay tail from 19:41 reads 18).
 */
function unevenWait(times: readonly number[], start: number, end: number, coverage: number | null, coverageClock: number | null = coverage): number | null {
  if (coverage == null || (coverageClock ?? coverage) > PERIOD_COVERAGE_MAX_HEADWAY) return coverage;
  const all = [...new Set(forCrossMidnightWindow([...times], end))].sort((a, b) => a - b);
  const t = all.filter(x => x >= start && x < end);
  if (t.length === 0) return coverage;
  let worst = 0;
  for (let i = 1; i < t.length; i++) worst = Math.max(worst, t[i] - t[i - 1]);
  // The other side of a boundary is the neighbouring period: a stretch that does not run in it starts
  // or ends its service at this edge, after a break, and that is not a gap between buses either. The
  // 6's Pelham Bay tail runs no local in the PM peak and starts its evening at 19:41, when the <6>
  // express serves it (CIV-1018): 18, not 41. Sherbrooke 1's tail runs on into midday (10:23 after
  // 8:01), so its AM keeps its full-window wait (CIV-1414).
  const i = PERIOD_WINDOWS.findIndex(w => w.start === start && w.end === end);
  const span = (k: number) => PERIOD_WINDOWS[(k + PERIOD_WINDOWS.length) % PERIOD_WINDOWS.length];
  const before = i < 0 ? Infinity : span(i - 1).end - span(i - 1).start;
  const after = i < 0 ? Infinity : span(i + 1).end - span(i + 1).start;
  if (all.some(x => x < start && x >= start - before)) worst = Math.max(worst, t[0] - start);
  if (all.some(x => x >= end && x < end + after)) worst = Math.max(worst, end - t[t.length - 1]);
  return Math.ceil(worst);
}

export function stretchFilterValue(p: StretchPeriod): number | null {
  // An uneven period reads its value: its longest wait, leaving out a true start or end of service
  // (unevenWait).
  if (p.uneven) return p.value;
  // CIV-1958: the cap's yes/no reads the wait in clock minutes (coverageClock); the published wait stays exact, rounded up.
  const capWait = p.coverageClock !== undefined ? p.coverageClock : p.coverage;
  return periodFilterValue({ headway: p.headway, coverage: p.coverage, sustained: p.sustained === true, capWait }) ?? null;
}

/**
 * CIV-321 S3: run-length encoding of one period's stop values, to keep agency JSON small: runs of
 * equal values as "v*n" (a single stop is just "v"), comma-separated; an empty v is no value.
 * "30*4,,60*2" is 30, 30, 30, 30, none, 60, 60. Decoded by shared/stopRuns decodeStopRuns.
 */
export function encodeStopRuns(values: ReadonlyArray<number | null>): string {
  const runs: string[] = [];
  for (let i = 0; i < values.length;) {
    let j = i;
    while (j + 1 < values.length && values[j + 1] === values[i]) j++;
    const v = values[i] == null ? '' : String(values[i]);
    runs.push(j > i ? `${v}*${j - i + 1}` : v);
    i = j + 1;
  }
  return runs.join(',');
}

/**
 * CIV-321: the section colour value at each drawn stop, per period: every trip of the direction that
 * runs through the stop, including those that skip it (throughTimesAlong; the stop's own stopping
 * frequency stays on the stop card), read with the same rules as a whole route (stretchPeriods,
 * stretchFilterValue). One run-length-encoded string per period aligned to the feature's stopOrder
 * (encodeStopRuns), empty where no trip passes. Where every trip stops, it equals the stretch value at
 * that stretch's reference stop. Read by the section colours (S3, beta only).
 *
 * #1094: Overnight reads each stop through the night verdict (directionNightValue over the stop alone), the
 * function the line's own Overnight value reads (#1267), so a stop never turns grey on a line that passes
 * Overnight by the same rule. A stop the verdict does not pass at 60 keeps its full-window wait, never
 * a better one: CIV-1349, that wait is the night's own longest wait as the verdict reads it (stopNightWait),
 * never the plain period reading, which can be smaller (NJT 143 on Sundays: the verdict fails on Saturday's
 * 64-minute gap while the plain reading says 40).
 */
export function stopPeriodValues(stops: readonly string[], throughTimesAlong: NonNullable<DirectionStretches['throughTimesAlong']>, handoverAt?: (stopId: string) => NightHandover | undefined, nextDaysAt?: (stopId: string) => ReadonlyArray<NextMorning>): Record<PeriodKey, string> {
  const reads = throughTimesAlong(stops);
  const perStop = stops.map((stop, i) => {
    const read = reads[i];
    if (read.times.length === 0) return null;
    const stretch: Stretch = { kind: 'main', stops: [stop], refStop: stop, lengthKm: 0, ...read, handover: handoverAt?.(stop), nextDays: nextDaysAt?.(stop) };
    const alone: DirectionStretches = { key: stop, main: stretch, tails: [], regularPatternCount: 1, variantTripCount: 0 };
    const night = directionNightValue(alone, true);
    return { periods: stretchPeriods(stretch), night, wait: night == null ? stopNightWait(alone) : undefined };
  });
  const value = (p: (typeof perStop)[number], key: PeriodKey) => {
    if (!p) return null;
    if (key !== 'overnight') return stretchFilterValue(p.periods[key]);
    if (p.night != null) return p.night;
    return p.wait === undefined ? stretchFilterValue(p.periods[key]) : p.wait;
  };
  return Object.fromEntries(PERIOD_WINDOWS.map(({ key }) => [key, encodeStopRuns(perStop.map(p => value(p, key)))])) as Record<PeriodKey, string>;
}

/**
 * CIV-321 S2: a stretch's own value per period for its card row once one drawn feature covers several
 * stretches (S4), read at its reference stop by the same rules as a whole route (Ryan, 2026-10-18: a
 * section needs the usual three departures for a value, then the same filter and limited-service
 * handling; no thresholds of its own).
 */
/**
 * CIV-995 step (a): a stretch's own per-period values for its card row, read over every trip at its reference
 * stop under the settled rules, so a row stops reading one headsign's trips. Published on the route file; no card
 * reads them yet (step b). Empty periods are left out to keep the file small.
 * - cadence: the map's value for the stretch (stretchFilterValue), only where the period is steady, runs through
 *   (runsThroughPeriod) and reads PERIOD_COVERAGE_MAX_HEADWAY or less.
 * - longestGap: the longest gap between two departures inside the period, no clipped window edges (CIV-990).
 * - consistent: the periods the settled steadiness test calls steady (consistent).
 * - hourly: the sparkline hour headways, as a feature's headwayByHour reads them.
 */
export function stretchRowValues(s: Stretch): StretchRowValues {
  const own = stretchPeriods(s);
  const inner = computePeriodInnerMaxGaps(s.times);
  const cadence: StretchRowValues['cadence'] = {};
  const longestGap: StretchRowValues['longestGap'] = {};
  const consistent: PeriodKey[] = [];
  for (const { key, start, end } of PERIOD_WINDOWS) {
    const p = own[key];
    // The map's own value for the stretch (stretchFilterValue, the settled reader: its median where steady and even, its
    // longest wait where uneven with unevenWait's neighbouring-period rule for window edges), only where the period is steady,
    // runs through and reads PERIOD_COVERAGE_MAX_HEADWAY or less. A period that is not steady, or whose value is a full-period
    // wait over that limit, publishes none: the row keeps its own reading (#962 untouched), never an unchecked edge.
    const value = stretchFilterValue(p);
    if (p.sustained === true && value != null && value <= PERIOD_COVERAGE_MAX_HEADWAY && runsThroughPeriod(s.times, start, end, p.sustained)) cadence[key] = value;
    if (inner[key] != null) longestGap[key] = inner[key]!;
    if (p.sustained === true) consistent.push(key);
  }
  const hourly = Object.fromEntries(Object.entries(computeHourHeadways([...s.times], SPARKLINE_HOURS)).filter(([, v]) => v != null)) as StretchRowValues['hourly'];
  return { cadence, longestGap, consistent, hourly };
}

/**
 * CIV-3694 (Strategy, 2026-12-01): the card says when service starts or stops whenever the wait before a period's first
 * departure or after its last one fails the public grade the row's value reads at (or a slower one), as the filter's CIV-238 edge-wait mask
 * reads it (edgeWaits.ts), not only when that wait is the row's value: the stretch reader leaves a true start or end of
 * service out of the value. Existing words only, so the filter value and the map are unchanged:
 * - a period that slows and then ends the day (no departure after it): slowEndEdge's "every N min until <T>, then every M
 *   min", M being the longest gap after T (OC Transpo 1 to Blair, weekday late: every 8 to 12:11 AM, every 15 to 1:11 AM);
 * - otherwise the edge reading with the edge wait as the value (periodEdge): "every N min until/from <T>", or the
 *   slow-start and slow-end words where they hold.
 */
export function periodEdgeWithEdgeWaits(times: readonly number[], start: number, end: number, value: number | null): StretchPeriodEdge | null {
  const edge = periodEdge(times, start, end, value);
  if (edge || value == null) return edge;
  const bit = PUBLIC_TIER_MAXES.indexOf(publicTierOf(value) ?? -1);
  const sorted = [...new Set(forCrossMidnightWindow([...times], end))].sort((a, b) => a - b);
  // The mask flags only grades whose gaps between buses pass on their own, so a row whose value's grade already fails on
  // those gaps (OC Transpo 1: every 8, slowing to 15) counts the first grade the edge wait fails at or above it.
  if (bit < 0 || (edgeWaitFailMask(sorted, start, end) >> bit) === 0) return null;
  const t = departuresInWindow(times, start, end, false);
  if (t.length < HEADLINE_MIN_DEPARTURES) return null;
  const open = t[0] - start, close = end - t[t.length - 1];
  // A period that slows and then ends the day names both paces first, so a bare "until" never reads the faster one alone.
  const endsDay = close > open && !times.some(x => x >= end) && slowEndUntilEnabled();
  const slowEnd = endsDay ? slowEndEdge(t, start, end, Math.ceil(Math.max(...t.slice(1).map((x, i) => x - t[i]))), false) : null;
  return slowEnd ?? periodEdge(times, start, end, Math.ceil(Math.max(open, close)));
}

export function stretchMetaPeriods(s: Stretch): { period: Record<PeriodKey, number | null>; noRegular: PeriodKey[]; maxGap: Record<PeriodKey, number | null>; edge?: Partial<Record<PeriodKey, StretchPeriodEdge>>; departuresByHour: Record<number, number>; span?: DepartureSpan } {
  const own = stretchPeriods(s);
  // CIV-1069: the longest gap between the same departures the value reads, so a card row never pairs
  // the stretch's value with a gap measured over one headsign's trips.
  const gaps = computePeriodMaxGaps([...s.times]);
  // The card's guard (#955): a period whose value is one gap, or that has under three departures (no
  // cadence to read, only the full-window wait), reads "Irregular" on a row; the map keeps
  // the filter value.
  const departures = (start: number, end: number) => departuresInWindow(s.times, start, end, true).length;
  // CIV-1251 (Ryan): the stretch's own late start or early end, read as the direction's edge is
  // (#934, CIV-1248), so a branch row can say when its own service starts or stops (TTC 110 Sunday
  // AM: the shared stretch every 15 from 8:07, each branch every 30 from its own first trip).
  // Overnight reads the night verdict (#1267) and has none; an uneven period reads its range.
  const edges: Partial<Record<PeriodKey, StretchPeriodEdge>> = {};
  for (const { key, start, end } of PERIOD_WINDOWS) {
    if (key === 'overnight' || own[key].uneven) continue;
    const edge = runsThroughPeriod(s.times, start, end, own[key].sustained)
      ? periodEdgeWithEdgeWaits(s.times, start, end, stretchFilterValue(own[key]))
      : periodPartialEdge(s.times, start, end);
    if (edge) edges[key] = edge;
  }
  return {
    period: Object.fromEntries(PERIOD_WINDOWS.map(({ key }) => [key, stretchFilterValue(own[key])])) as Record<PeriodKey, number | null>,
    noRegular: PERIOD_WINDOWS.filter(({ key, start, end }) => own[key].coverage != null && (own[key].oneGap || departures(start, end) < MIN_SCHEDULE_DEPARTURES)).map(w => w.key),
    maxGap: Object.fromEntries(PERIOD_WINDOWS.map(({ key }) => [key, own[key].value == null ? null : gaps[key] ?? null])) as Record<PeriodKey, number | null>,
    ...(Object.keys(edges).length > 0 ? { edge: edges } : {}),
    // #1343: the departures per clock hour at the reference stop, the stop whose times decide whether the direction runs
    // through a period (runsThroughPeriod). The card names a part-period's hours from these, not from the row's
    // end-of-line counts (Bustang South's last evening bus passes mid-route about 8:45 PM but reaches Colorado Springs
    // at 10:20, so the card said "runs only from 7–11 PM").
    departuresByHour: computeHourDepartureCounts([...s.times], SPARKLINE_HOURS),
    // CIV-1611: the first and last departure at the same reference stop, from the same times as the edges and the hour
    // counts above (one calculation per fact), so the agency page's hours bar ends on exact times.
    ...stretchDepartureSpan(s.times),
  };
}

/**
 * CIV-1611: a stretch's first and last departure at its reference stop, in whole minutes after midnight, among the same
 * hours its departuresByHour counts (computeDepartureSpan), so the span never ends in an hour the counts leave out.
 */
export function stretchDepartureSpan(times: readonly number[]): { span?: DepartureSpan } {
  const span = computeDepartureSpan([...times], SPARKLINE_HOURS);
  return span ? { span } : {};
}

/**
 * CIV-995 (b): the periods in which a row's own trips all run its stretch: each of the row's trips with a time in the period
 * is one the stretch's reading counts at its reference stop and that leaves it there (departingTrips: not its last stop),
 * and the period has at least one. A row with a frequencies trip, or no trips, gets none. Trip ids, not counts: a row whose trips also run another
 * branch (TTC 73 to Royal York) or only arrive at the stop (#1425) never reads the stretch.
 */
export function stretchRowPeriods(
  s: Stretch,
  row: { ids: readonly string[]; span: (id: string) => [number, number] | undefined; frequencyTrip: (id: string) => boolean } | null,
): PeriodKey[] {
  const leaves = s.departingTrips;
  if (!row || row.ids.length === 0 || !leaves || row.ids.some(id => row.frequencyTrip(id))) return [];
  const out: PeriodKey[] = [];
  // A trip is in a period when any of its times falls in it (its first to last departure overlaps the window, on the
  // service day or the night after), so a trip that starts before the PM peak and runs into it counts there too.
  const overlaps = ([a, b]: [number, number], start: number, end: number) => (a < end && b >= start) || (a + MINUTES_PER_DAY < end && b + MINUTES_PER_DAY >= start);
  for (const { key, start, end } of PERIOD_WINDOWS) {
    let any = false;
    let all = true;
    for (const id of row.ids) {
      const span = row.span(id);
      if (span == null) { all = false; break; }
      if (!overlaps(span, start, end)) continue;
      any = true;
      if (!leaves.has(id)) { all = false; break; }
    }
    if (any && all) out.push(key);
  }
  return out;
}

/**
 * CIV-3748 (shadow, no reader): whether a row's own trips run steadily in each period, by the stretch selector's own
 * tests: the pattern rule (tripsFormSchedule) on the trips' first departures, then steady and on both sides of the
 * period's midpoint (periodSustainedMid, start-up trips kept). Null for an unknown row, one with no trips, or one with a
 * frequencies trip (its departures are not its trips).
 */
export function rowSteadyByPeriod(
  row: { ids: readonly string[]; span: (id: string) => [number, number] | undefined; frequencyTrip: (id: string) => boolean } | null,
): Partial<Record<PeriodKey, boolean>> | null {
  if (!row || row.ids.length === 0 || row.ids.some(id => row.frequencyTrip(id))) return null;
  const starts = row.ids.map(id => row.span(id)?.[0]).filter((t): t is number => t != null).sort((a, b) => a - b);
  if (starts.length === 0) return null;
  const eligible = tripsFormSchedule(starts);
  const steady = keepingStartUpTrips(() => periodSustainedMid(starts));
  const out: Partial<Record<PeriodKey, boolean>> = {};
  for (const key of PERIOD_KEYS) if (steady[key] != null) out[key] = eligible && steady[key] === true;
  return out;
}

/**
 * A feature's stretchMeta: every stretch of its direction and day, and the row values (CIV-995) only on the
 * feature's own slot, the one stretchRow reads, so the route file does not carry every stretch's rows on every
 * feature.
 */
export function featureStretchMeta(
  stretches: Pick<DirectionStretches, 'main' | 'tails'>,
  role: 'main' | 'tail' | 'variant' | undefined,
  index: number | undefined,
  rowsOf: (s: Stretch) => StretchRowValues = stretchRowValues,
) {
  return {
    main: stretches.main ? { stops: stretches.main.stops.length, refStop: stretches.main.refStop, trips: stretches.main.tripCount, ...stretchMetaPeriods(stretches.main), ...(role === 'main' ? { rows: rowsOf(stretches.main) } : { hourly: rowsOf(stretches.main).hourly }) } : null,
    tails: stretches.tails.map((t, i) => ({ refStop: t.refStop, stops: t.stops.length, km: Math.round(t.lengthKm * 100) / 100, trips: t.tripCount, ...stretchMetaPeriods(t), ...tailNotThrough(t), ...(t.byTrips ? { byTrips: true as const } : {}), ...(role === 'tail' && index === i ? { rows: rowsOf(t) } : {}) })),
  };
}

/**
 * Whether a stretch's departures run through a period: some on both sides of its midpoint, and, when the period is not
 * steady, no internal gap more than BOUNDARY_DOMINANT_RATIO times its typical gap. The settled period checks (#567-#571,
 * PR #584) decide this: such a hole means the departures are a straggler and the first trips of the next service, not
 * service through the period (TTC 900 overnight: 26:11-26:41, then nothing until 29:19). A late start or an early end is
 * the edge rules' business (CTA 134 PM runs every 9 from 16:14); only a hole between two runs of service counts here.
 */
export function runsThroughPeriod(times: readonly number[], start: number, end: number, sustained: boolean | null | undefined): boolean {
  const mid = (start + end) / 2;
  const inWindow = departuresInWindow(times, start, end, true);
  if (!(inWindow.some(x => x < mid) && inWindow.some(x => x >= mid))) return false;
  if (sustained !== false) return true;
  const median = medianHeadwayInWindow(forCrossMidnightWindow([...times], end), start, end, MIN_SCHEDULE_DEPARTURES);
  if (median == null || median <= 0) return true;
  const longest = innerMaxGapInWindow(times, start, end) ?? 0;
  return !(longest / median > BOUNDARY_DOMINANT_RATIO);
}

/**
 * CIV-1204 (Ryan, 2026-10-31): the rider wait (CIV-1161) stands for the headline only where the direction runs through
 * the window it read, by the settled verdicts, at every boarding stop that has a reading: at midday, runsThroughPeriod
 * there and the #899 midday test (rule 7); at the PM peak, runsThroughPeriod there; on the all-day fallback, a direction
 * that is not limited (#720) at a stop whose departures span the all-day share of the grading window (#720's coverage). A peak route's few trips reaching into midday (TTC 945: 9:28, then 14:40) are not a
 * 312-minute wait. Null when no boarding stop has a reading.
 */
export function gatedRiderWait(
  stops: readonly string[],
  timesAt: (stopId: string) => readonly number[],
  dropOffOnly: ReadonlySet<string>,
  direction: { middayRuns: boolean; limited: boolean; gradingWindow: { start: number; end: number } },
): { wait: number; stops: number; allDayStops: number; passes: boolean } | null {
  const board = boardingMainStretchWait(stops, timesAt, dropOffOnly);
  if (!board) return null;
  const passes = stops.filter(stop => !dropOffOnly.has(stop)).every(stop => {
    const times = timesAt(stop);
    const reading = riderWait(times);
    if (!reading) return true;
    if (reading.window === 'allDay') {
      // #720's all-day coverage test, as a branch takes part in the all-day value (spansWindow in rollupDirection): the
      // stop's departures span at least ALL_DAY_MIN_COVERAGE of the day's grading window. #1257 (Ryan, 2026-10-31): and
      // at least HEADLINE_MIN_DEPARTURES of them fall inside it, the minimum midday and the PM peak read (NJT 194 Sunday:
      // 10:36 and 18:34 inside 9-21 read 478).
      const { start, end } = direction.gradingWindow;
      const t = headlineDeparturesInWindow(times, start, end);
      return !direction.limited && t != null && (t[t.length - 1] - t[0]) / (end - start) >= ALL_DAY_MIN_COVERAGE;
    }
    const { start, end } = PERIOD_MINUTES[reading.window];
    const runs = runsThroughPeriod(times, start, end, computePeriodSustained([...times])[reading.window]);
    return reading.window === 'midday' ? runs && direction.middayRuns : runs;
  });
  return { ...board, passes };
}

/**
 * #1115 (Ryan, 2026-10-26): the periods a tail does not run through, by the same rule as the main stretch, read over every
 * trip at the tail's reference stop. The card leaves that branch's row off for the period (TTC 84 to Pioneer Village:
 * peak-only, nothing from 9:35 to 15:12, read "every 21" at midday).
 */
export function tailNotThrough(s: Stretch): { notThrough: PeriodKey[] } {
  // CIV-3802: an end section is a row the agency named, so it is shown in every period (limited where it runs little).
  if (s.endSection) return { notThrough: [] };
  const own = stretchPeriods(s);
  return { notThrough: PERIOD_WINDOWS.filter(({ key, start, end }) => !runsThroughPeriod(s.times, start, end, own[key].sustained)).map(w => w.key) };
}

export function stretchPeriods(s: Stretch): Record<ReadKey, StretchPeriod> {
  const times = [...s.times];
  const headways = computePeriodHeadways(times, true, READ_WINDOWS) as Partial<Record<ReadKey, number | null>>;
  const coverage = computePeriodCoverageHeadways(times, READ_WINDOWS) as Partial<Record<ReadKey, number | null>>;
  // CIV-1958: every yes/no below (steady, uneven, a tail's two-gap check, the midpoint, one gap, the coverage cap) reads the
  // departures' clock minutes; the numbers published (headways, coverage, the uneven wait) keep their exact times.
  const clock = clockTimes(times);
  const headwaysClock = computePeriodHeadways(clock, true, READ_WINDOWS) as Partial<Record<ReadKey, number | null>>;
  const coverageClock = computePeriodCoverageHeadways(clock, READ_WINDOWS) as Partial<Record<ReadKey, number | null>>;
  const sustained = computePeriodSustained(clock, READ_WINDOWS) as Partial<Record<ReadKey, boolean>>;
  const out = {} as Record<ReadKey, StretchPeriod>;
  for (const { key, start, end } of READ_WINDOWS) {
    const runs = coverage[key] != null;
    const steady = sustained[key] === true;
    const uneven = runs && steady && isUnevenPeriod(clock, start, end, headwaysClock[key]);
    // An uneven period reads its longest wait, leaving out only a true start or end of its service
    // (CIV-1064, unevenWait): the 6's Pelham Bay tail starts its evening at 19:41, when the <6> express
    // (another route) serves it, and reads 18, not 41. A wait the window cuts counts, for a tail as for
    // a main stretch (CIV-1414: Sherbrooke 1's tail reads 59, not 37).
    const value = !runs ? null
      : steady && !uneven ? (headways[key] ?? null)
      : uneven ? unevenWait(times, start, end, coverage[key] ?? null, coverageClock[key] ?? null)
      : coverage[key] ?? null;
    // CIV-1156 (#1533): a tail with three departures in the period (two gaps) is steady only when its
    // gaps are even (isSteadyPeriodGaps, #1432). computePeriodSustained tests the longer gap against
    // their mean, which takes in the long gap itself: SEPTA 67's Philadelphia Mills tail, weekday
    // evening gaps 52 and 169, passed and set the direction to 169 while the main stretch runs every 25.
    // Settled rule 3: a tail that does not run steadily is left out. Only whether the tail counts for
    // the period changes here; its own value, the main stretch, the published steady flag and the
    // all-day branch test (countsSettled) are unchanged.
    const ordered = [...new Set(forCrossMidnightWindow(clock, end))].sort((a, b) => a - b);
    const inWindow = ordered.filter(t => t >= start && t <= end);
    const windowGaps = inWindow.slice(1).map((t, i) => t - inWindow[i]);
    const tailSteady = steady && (windowGaps.length !== 2 || isSteadyPeriodGaps(windowGaps, headwaysClock[key] ?? 0));
    // B4: a byTrips tail speaks only in the periods where it is regular (rule D).
    const regularHere = !s.byTrips || (s.activeIn?.includes(key as PeriodKey) ?? false);
    const countsSettled = runs && regularHere && (s.kind === 'main' || (steady && sustainedWithMidpoint(ordered, sustained[key], start, end) === true));
    out[key] = {
      // A tail speaks for the direction only where it runs steadily through the period.
      counts: countsSettled && (s.kind === 'main' || tailSteady),
      countsSettled,
      value,
      headway: headways[key] ?? null,
      coverage: coverage[key] ?? null,
      ...(coverageClock[key] !== coverage[key] ? { coverageClock: coverageClock[key] ?? null } : {}),
      sustained: sustained[key] ?? null,
      sustainedMid: sustainedWithMidpoint([...new Set(forCrossMidnightWindow(clock, end))].sort((a, b) => a - b), sustained[key], start, end),
      oneGap: runs && isOneGapPeriod(clock, start, end, value, sustained[key]),
      uneven,
    };
  }
  return out;
}

/**
 * CIV-1198 (Ryan, 2026-10-30): the longest wait a stretch that runs at night may have before its first
 * 2:00-5:00 departure and after its last. Night networks start when day service and the subway stop,
 * and that hand-over falls inside the window (TTC 304 King from 2:32, while the 504 runs to about 3:10).
 */
export const NIGHT_EDGE_MAX_WAIT_MIN = 60;

/**
 * Night (D7: 26:00-29:00), every gap between departures at most maxGap. A stretch that runs at night
 * (D3: departures on both sides of 3:30) may wait up to NIGHT_EDGE_MAX_WAIT_MIN before its first
 * departure and after its last (CIV-1198: TTC 300's Danforth Rd branch runs every 15 from its first
 * bus at 2:39). Any other stretch keeps both edges at the grade (at most the hour), so day service
 * starting at 4:30 never passes. null: no departure in the window.
 */
export function stretchNight(s: Stretch, maxGap: number): boolean | null {
  return nightServicePasses(s.times, s.nightTimes, maxGap, s.handover, s.nextDays);
}

/**
 * CIV-1384: each night that starts on this service day, as `nightTimes` lists it: this day's own departures with
 * each following morning's, moved 24 hours (the next day's 2:19 is 26:19 after this evening). 'own' is the day's
 * own #297 reading. Without `nextDays`, the day's own reading stands in, as before.
 */
export function nightsStartingOn(times: readonly number[], nightTimes: readonly number[], nextDays?: ReadonlyArray<NextMorning>): (readonly number[])[] {
  if (!nextDays || nextDays.length === 0) return [nightTimes];
  return nextDays.map(next => (next === 'own' ? nightTimes : [...times, ...asNextNight(next.times)]));
}

/** D3 on the nights that start on the stretch's service day (CIV-1384): any of them has departures on both sides of 3:30. */
export function stretchRunsAtNight(s: Pick<Stretch, 'times' | 'nightTimes' | 'nextDays'>): boolean {
  return nightsStartingOn(s.times, s.nightTimes, s.nextDays).some(runsAcrossNightMidpoint);
}

/**
 * CIV-1331: the one night decider, for stretches (stretchNight) and for rows without stretch data
 * (process-core hasNightServiceAtShapeEndpoints), so both paths read the same rules. `times` are the
 * day's departures at the stop, `nightTimes` the same with the #297 overnight shift
 * (nightServiceDepartureTimes: every time before 24:00 also appears 24 hours later). The rules:
 * - every gap between departures in 2:00-5:00 at most maxGap (30, 60 or 90; the Overnight view counts up to 60 and the
 *   Night Service page alone offers 90, CIV-1329 2026-11-04);
 * - the edges are real gaps (CIV-1331 final review), at most the grade and never under an hour (NIGHT_EDGE_MAX_WAIT_MIN):
 *   day service measures from its previous bus to its first in the window and from its last in the window to its next
 *   bus, so a first trip at 2:58 after a last bus at 0:34 (144 minutes with nobody served) fails, as does a last bus
 *   at 4:00 with nothing until 6:30. With no bus before (or after), the window's edge stands in;
 * - #1322: a night-only stretch (nightOnlyStretch) has no service before its first night bus, so the wait from 2:00
 *   to it does not count (TTC 339 at Malvern from 3:03), when that first bus comes by 3:30 (a later one is
 *   early-morning service). After its last bus there is its own next bus within that same limit, or its last bus is
 *   within the hour before 5:00 (CIV-1198), or (CIV-1332, Ryan 2026-11-03) daytime buses start within 90 minutes of it at
 *   its stop or within 400 m ("Riders are covered all night, just by a different route after 4 AM"). `handover`
 *   answers that, told whether the night's trips are written on the morning's own service day (plain 00:00-05:59) or
 *   past 24:00 on the evening's; without it the wait counts. Every night-only stretch goes through these rules,
 *   whether or not it crosses 3:30.
 * - CIV-1384 (Ryan, 2026-11-10): a night belongs to the service day it starts on. `nextDays` are the mornings after
 *   this day's evening (a Weekday's: a Weekday's and, on Friday, Saturday's; Saturday's: Sunday's; Sunday's: a
 *   Weekday's), and every night they make with this evening must pass; none passes on another day's evening. A
 *   morning with no departures at the stop leaves the evening's night on its own, so the wait after its last bus
 *   counts. A day with night service on some of its nights but none on another does not pass (null only when no
 *   night has a departure in the window). Without `nextDays` the day's own times stand in, the evening and its own
 *   morning.
 */
export function nightServicePasses(
  times: readonly number[],
  nightTimes: readonly number[],
  maxGap: number,
  handover?: NightHandover,
  nextDays?: ReadonlyArray<NextMorning>,
): boolean | null {
  if (!nextDays || nextDays.length === 0) return oneNightPasses(times, nightTimes, maxGap, handover);
  const results = nextDays.map(next => next === 'own'
    ? oneNightPasses(times, nightTimes, maxGap, handover)
    // Past 24:00 the last bus is this evening's, handed over to every following morning (handover, as before);
    // written on the next morning's day, it is handed over to that morning's own day service.
    : oneNightPasses(times, nightsStartingOn(times, nightTimes, [next])[0], maxGap, (last, onMorningDay) => (onMorningDay ? next.handover?.(last, true) : handover?.(last, false)) === true));
  if (results.every(r => r === null)) return null;
  return results.every(r => r === true);
}

/** One night: this evening's departures and one following morning's, as `nightTimes` (nightServicePasses' rules). */
function oneNightPasses(exactTimes: readonly number[], exactNightTimes: readonly number[], maxGap: number, handover?: NightHandover): boolean | null {
  // CIV-1958: a yes/no on clock minutes, so an hourly 2:54:52 bus is the timetable's 60-minute gap (NYCT Q1 overnight).
  const times = clockTimes(exactTimes), nightTimes = clockTimes(exactNightTimes);
  const inWindowAt = (t: number) => t >= STRETCH_NIGHT_START_MIN && t <= STRETCH_NIGHT_END_MIN;
  const all = [...new Set(nightTimes)].sort((a, b) => a - b);
  const inWindow = all.filter(inWindowAt);
  if (inWindow.length === 0) return null;
  if (!inWindow.every((t, i) => i === 0 || t - inWindow[i - 1] <= maxGap)) return false;
  const limit = Math.max(maxGap, NIGHT_EDGE_MAX_WAIT_MIN);
  const first = inWindow[0];
  const last = inWindow[inWindow.length - 1];
  const raw = new Set(times);
  const nightOnly = nightOnlyStretch({ times });
  if (nightOnly) {
    // Its first bus is the start of its service, as long as it starts in the night: one whose first bus in the window
    // is at or after 3:30 is early-morning service, not night service.
    if (first >= NIGHT_MIDPOINT_MIN) return false;
  } else {
    // CIV-1331: the bus before is the true last departure before the first night bus, whenever it was. Written past
    // 24:00 on the evening's day, that is the same day's raw times. Written on the morning's own day (a moved time),
    // it is that morning's earlier night trips and this evening's departures, in the same minutes (the evening's
    // 22:00 is 1320 before a first bus at 3:00 written 27:00). So a 22:00 last bus and a 3:00 first fail in both
    // notations, as does 21:55. With no bus before at all, the wait from 2:00 counts. CIV-1384: the evening is always
    // this day's own; the morning is the one nightServicePasses pairs it with (the CIV-1344/1348 checks of a morning
    // after another day's evening are that day's night now, judged on its own row).
    const before = (candidates: Iterable<number>) => { let p: number | undefined; for (const t of candidates) if (t < first && (p == null || t > p)) p = t; return p; };
    const edgeOk = (p: number | undefined) => (p == null ? first - STRETCH_NIGHT_START_MIN <= NIGHT_EDGE_MAX_WAIT_MIN : first - p <= limit);
    // Written past 24:00, the first bus follows this day's own evening, read here from all its trips.
    if (!edgeOk(raw.has(first) ? before(times) : before([...all, ...times]))) return false;
  }
  // After the last bus: written past 24:00, the same day's later raw times and the moved morning times (the #297
  // reading); written on the morning's own day, only the moved times.
  const next = all.find(t => t > last && (raw.has(last) || !raw.has(t)));
  if (nightOnly) {
    // Its own next bus within the limit; or its last bus within the hour before 5:00 (CIV-1198, Ryan 2026-10-30: night
    // networks hand over to day service inside the window); else a daytime handover.
    if (next != null && next - last <= limit) return true;
    if (STRETCH_NIGHT_END_MIN - last <= NIGHT_EDGE_MAX_WAIT_MIN) return true;
  } else return (next == null ? STRETCH_NIGHT_END_MIN - last : next - last) <= limit;
  // The night's last bus, written on the morning's own service day when its raw time is not in `times` (a plain
  // 00:00-05:59 time moved 24 hours, or an overnight-only service's shift).
  return handover?.(last, !raw.has(last)) === true;
}

/** #1322: the most daytime departures a night-only stretch may have: a stray positioning trip or two (TTC 353 has one). */
export const NIGHT_ONLY_MAX_DAY_DEPARTURES = 2;
/**
 * The daytime a night-only stretch has (almost) no departures in: 9 AM to 10 PM. CIV-1331: a night route that runs on
 * into the early morning (TTC 320 on Sundays until about 8 AM, before the subway opens) is still a night route.
 */
export const NIGHT_ONLY_DAY_START_MIN = PERIOD_MINUTES.midday.start;
export const NIGHT_ONLY_DAY_END_MIN = 22 * 60;

/** #1322: the stretch runs only at night: no regular daytime service (at most NIGHT_ONLY_MAX_DAY_DEPARTURES from 9 AM to 10 PM). */
export function nightOnlyStretch(s: Pick<Stretch, 'times'>): boolean {
  return s.times.filter(t => t >= NIGHT_ONLY_DAY_START_MIN && t < NIGHT_ONLY_DAY_END_MIN).length <= NIGHT_ONLY_MAX_DAY_DEPARTURES;
}

/**
 * D3 with the D8 midpoint: service runs at night when it has departures on both sides of the
 * 2-5am window's midpoint (3:30, which counts as the later side). `nightTimes` are GTFS minutes
 * as nightServiceDepartureTimes builds them.
 */
export function runsAcrossNightMidpoint(nightTimes: readonly number[]): boolean {
  const mid = NIGHT_MIDPOINT_MIN;
  return nightTimes.some(x => x >= STRETCH_NIGHT_START_MIN && x < mid) && nightTimes.some(x => x >= mid && x <= STRETCH_NIGHT_END_MIN);
}

/**
 * One direction's Night verdict at `gap` minutes, 2-5am.
 * - 'pass': the main stretch passes and every tail that runs at night passes (D3); for
 *   disconnected pieces, every piece that runs at night passes and at least one runs.
 * - 'partial': the daytime main stretch has no qualifying night service, but the night version
 *   of the direction (its night trips' own stretches) passes the same test: night service on part
 *   of the route, or on a night path (NYC subway 3 and 5, CTA 87). Ryan, 2026-10-15: it counts,
 *   drawn and listed on the part it runs.
 * - 'fail': neither.
 */
export type NightVerdict = 'pass' | 'partial' | 'fail';
function fullNightVerdict(d: DirectionStretches, gap: number): boolean {
  if (!d.main) return false;
  const runsAtNight = (t: Stretch) => stretchRunsAtNight(t);
  const passes = (t: Stretch) => stretchNight(t, gap) === true;
  if (d.disconnected) {
    // The main stretch is only one piece, so it drops out like a tail when it does not run at
    // night (NYC subway S's 42 St shuttle).
    const running = [d.main, ...d.tails.filter(t => !t.byTrips)].filter(runsAtNight);
    return running.length > 0 && running.every(passes);
  }
  return passes(d.main) && d.tails.filter(t => !t.byTrips).filter(runsAtNight).every(passes);
}
export function directionNightVerdict(d: DirectionStretches, gap: number): NightVerdict {
  if (fullNightVerdict(d, gap)) return 'pass';
  // Partial only when night service does not reach the daytime main stretch's middle stop (no
  // departures on both sides of 3:30 there): the night route runs elsewhere or on part of the
  // route. A main stretch that runs at night but fails the gap test (TTC 353: 3:06-4:36 every 30,
  // a 66-minute opening gap) is a fail, whatever a short owl hop on it does.
  if (d.main && !d.disconnected && stretchRunsAtNight(d.main)) return 'fail';
  if (d.night && fullNightVerdict(d.night, gap)) return 'partial';
  return 'fail';
}

/**
 * #1267 (Ryan, 2026-10-31): the Overnight period reads the night verdict, so its value and Night
 * Service never disagree. A direction's night value is the smallest gap at which its verdict passes
 * (pass or partial), up to the window's length: at most 30 exactly when it is Night Service 30, at
 * most 60 exactly when it is Night Service 60. TTC 301 reads 30, not the 71 a 2-6am window gave it
 * across the 5-6am lull before day service. null: nothing in the direction runs at night (D3: no
 * stretch with departures on both sides of 3:30), as for day service that starts at 4:48 (TTC 102),
 * or no gap of 60 or less passes: Night Service's longest grade, so a wait like TTC 504's 172 minutes
 * is not overnight service (#1267, pending Ryan's OK). `wholeDirection`: only a full pass counts, not one on the night version alone
 * (the direction's card row, which stands for the whole direction: NYC subway 3 to New Lots Av
 * runs every 20 at night on its night path, but 220 minutes apart at the row's own stops).
 */
/**
 * #1267: the longest Overnight value; a direction that passes only above it has none (Night Service's 60 grade).
 * CIV-1329 (Ryan, 2026-11-04): the 90 grade is the Night Service page's only, so the Overnight view stays at 60.
 */
export const NIGHT_OVERNIGHT_MAX_VALUE = 60;

export function directionNightValue(d: DirectionStretches, wholeDirection = false): number | null {
  const stretches = [d.main, ...d.tails.filter(t => !t.byTrips), ...(wholeDirection ? [] : [d.night?.main, ...(d.night?.tails ?? [])])];
  if (!stretches.some(st => st != null && stretchRunsAtNight(st))) return null;
  const max = NIGHT_OVERNIGHT_MAX_VALUE;
  const passes = (gap: number) => (wholeDirection ? directionNightVerdict(d, gap) === 'pass' : directionNightVerdict(d, gap) !== 'fail');
  if (!passes(max)) return null;
  // The verdict only gets easier as the gap grows (the edge allowance stays 60 up to here).
  let lo = 1, hi = max;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (passes(mid)) hi = mid; else lo = mid + 1;
  }
  return lo;
}

/**
 * CIV-1349: a stop's full-window wait when its night verdict fails at the Overnight cap: the smallest gap above the
 * cap at which the verdict passes, read by the same rule (NJT 143 on a Sunday morning: 64, Saturday's gap; a last
 * bus at 23:10 before a first at 2:00: 190), searched up to a day. null when no gap passes (its first night bus is
 * over an hour from 2:00 with nothing before it; a night-only stretch starting after 3:30), so the stop shows no
 * value rather than a better one. undefined when no night service crosses 3:30: the verdict never ran, and the plain
 * period reading stands as before.
 */
export function stopNightWait(d: DirectionStretches): number | null | undefined {
  if (![d.main, ...d.tails.filter(t => !t.byTrips)].some(st => st != null && stretchRunsAtNight(st))) return undefined;
  const day = MINUTES_PER_DAY;
  const passes = (gap: number) => directionNightVerdict(d, gap) === 'pass';
  if (!passes(day)) return null;
  // Easier as the gap grows, as in directionNightValue: the edge limit is the gap itself past the hour.
  let lo = NIGHT_OVERNIGHT_MAX_VALUE + 1, hi = day;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (passes(mid)) hi = mid; else lo = mid + 1;
  }
  return lo;
}

/**
 * The trips that shape a direction's night version: those running in the first half of the 2-5am
 * window (2:00-3:30) at some stop, the owl. Day trips that only start up after 3:30 (CTA 87's
 * full-route trips from 3:29 on) would stretch it back over the whole route. The night version is
 * then measured with every trip of the direction.
 */
export function nightOnlyTrips(trips: readonly DirectionTrip[]): DirectionTrip[] {
  const mid = (STRETCH_NIGHT_START_MIN + STRETCH_NIGHT_END_MIN) / 2;
  const inWindow = (t: number) => t >= STRETCH_NIGHT_START_MIN && t < mid;
  return trips.filter(trip => trip.visits.some(v => inWindow(v.minutes) || inWindow(v.minutes + MINUTES_PER_DAY)));
}

export interface DirectionRollup {
  period: Record<ReadKey, {
    value: number | null; coverage: number | null; sustained: boolean | null; sustainedMid: boolean | null; mainValue: number | null;
    /** The main stretch's best reading for the range's low end: its typical gap when uneven (#1142), else mainValue. */
    mainLow: number | null;
    /**
     * #1775: when CIV-1959 B1 read the value from the trunk alone, the slowest counting branch's value (rule 3's range
     * high end), leaving out a tail whose reading is only its wait to the period's edge (#1749) or is over an hour
     * (PERIOD_COVERAGE_MAX_HEADWAY, CIV-3080); otherwise null.
     */
    branchValue?: number | null;
    /** The direction value comes from a counting stretch whose value is one gap (isOneGapPeriod). */
    oneGap: boolean;
    /**
     * Step 5a filter value: the worst counting stretch, each read as the tile rule reads a row
     * (steady with a full-window wait of PERIOD_COVERAGE_MAX_HEADWAY or less: its headway; else its
     * wait). null: the main stretch runs only stray or part-day trips in the period (no departure on
     * one side of its midpoint), so the direction has no regular cadence there.
     */
    filterValue: number | null;
    /**
     * CIV-1579 shadow: the main stretch's own filter value (stretchFilterValue), gated as filterValue
     * is (the main stretch counts, runs through the period, not a sparse overnight), and only when the
     * main stretch is at least PIECE_PARAMS.minStops stops and PIECE_PARAMS.minKm long, the
     * branch minimum (Ryan, 2026-11-15). Nothing reads it yet.
     */
    trunkFilterValue: number | null;
    /** CIV-238: the public grades the main stretch's first or last wait breaks in the period (pipeline/edgeWaits.ts); 0 = none. */
    edgeWaitFail: number;
    /** The main stretch runs through the period (departures on both sides of its midpoint). */
    runs: boolean;
    /** The main stretch has any departure in the period. A direction with none is skipped by the route (a one-way peak route). */
    hasService: boolean;
    /** #934: the main stretch's late start or early end around steady service (card wording only). */
    edge: StretchPeriodEdge | null;
    /** Narrow D6: the main stretch runs through the period, steady but for one gap inside it (card wording only). */
    gap: StretchPeriodGap | null;
    /**
     * #1142: the typical gap when the filter value comes from an uneven stretch (its longest wait),
     * so the card can read "every typical-worst". null otherwise.
     */
    typical: number | null;
  }>;
  night30: boolean;
  night60: boolean;
  /** CIV-1329: passes at 90, the Night Service page's loosest grade (the Overnight view stops at 60). */
  night90: boolean;
  /** #1267: the Overnight value, directionNightValue. */
  nightValue: number | null;
  /** #1267: the direction's own Overnight value (card rows): a full pass only, not on the night version alone. */
  nightDirectionValue: number | null;
  /** Passes only on the night version of the direction (part of the route, or a night path). */
  nightPartial30: boolean;
  nightPartial60: boolean;
  nightPartial90: boolean;
  /** Step 6 shadow: the all-day (6-22h) headline, the worst of the main stretch and each steady tail. */
  allDay: number | null;
  /** Step 6 shadow: the main stretch's midday wait (#899 cap input), null with no midday service. */
  middayWait: number | null;
  limitedOnly: boolean;
  /** Step 6: the #899 inputs, as worstDirection.ts reads them, on the main stretch. */
  midday: { hasReading: boolean; runs: boolean; wait: number | null };
  /** Step 6 shadow: Frequent Service (7-19 every 15, no gap) on the main stretch and every tail running then. */
  frequent: boolean;
  research: { daytime15: boolean; daytime30: boolean; extended15: boolean; extended30: boolean };
}

/**
 * #934: a period whose value is a late start or an early end around steady service (SF Muni 8BX
 * AM: every 8-11 from 7:17, so a 77-minute wait). `from` is the first departure when the start gap
 * sets the value, `until` the last when the end gap does, `every` the median gap between them.
 */
export interface StretchPeriodEdge extends PeriodEdge {
  /** #1276: the stretch the edge is read on: 'main', or a tail's index (a row's stretchIndex when its stretchRole is 'tail'). */
  stretch?: 'main' | number;
}

/**
 * The edge reading of one period at a stretch's reference stop, or null. Only when `value` (the
 * direction's filter value) is that stretch's full-window wait, an edge gap sets it (a steady
 * period reads its spacing, not its wait, so it never does), and the gaps between departures pass
 * the steadiness gap test: the card can then say when service starts or ends instead of "every
 * 77". One edge only: a period that both starts late and ends early keeps the plain reading.
 * Read like computePeriodCoverageHeadways' window.
 */
export function periodEdge(stretchTimes: readonly number[], start: number, end: number, value: number | null): StretchPeriodEdge | null {
  if (value == null) return null;
  const t = departuresInWindow(stretchTimes, start, end, false);
  if (t.length < HEADLINE_MIN_DEPARTURES) return null;
  return lateStartOrEarlyEnd(t, start, end, value, stretchTimes)
    ?? (slowStartFromEnabled() ? slowStartEdge(t, start, end, value) : null)
    ?? (slowEndUntilEnabled() ? slowEndEdge(t, start, end, value, stretchTimes.some(x => x >= end)) : null);
}

function lateStartOrEarlyEnd(t: readonly number[], start: number, end: number, value: number, all: readonly number[] = t): StretchPeriodEdge | null {
  const gaps = t.slice(1).map((x, i) => x - t[i]);
  const lead = t[0] - start;
  const trail = end - t[t.length - 1];
  const inner = Math.max(...gaps);
  if (Math.ceil(Math.max(lead, trail, inner)) !== value || inner >= value) return null;
  const every = medianHeadwayInWindow([...t], start, end, HEADLINE_MIN_DEPARTURES, true);
  if (every == null || every <= 0 || !isSustainedHeadway(gaps, every)) return null;
  // The wait is rounded up to whole minutes; frequencies.txt spacing can leave fractional times.
  const fromEdge = Math.ceil(lead) === value, untilEdge = Math.ceil(trail) === value;
  if (fromEdge === untilEdge) return null;
  // CIV-3121 (#1906): service that runs on across the period's edge at the same spacing neither starts nor stops there.
  // TransLink R2 toward Park Royal runs every 8 through 3 PM, so the wait from 3:00 to its 3:10 bus is the period line,
  // not a late start: no "every 8 min from 3:10 PM". The same steadiness test, with the gap across the edge added.
  const prev = fromEdge ? Math.max(-Infinity, ...all.filter(x => x < t[0] && x < start)) : -Infinity;
  const next = untilEdge ? Math.min(Infinity, ...all.filter(x => x > t[t.length - 1] && x >= end)) : Infinity;
  if (fromEdge && Number.isFinite(prev) && isSustainedHeadway([t[0] - prev, ...gaps], every)) return null;
  if (untilEdge && Number.isFinite(next) && isSustainedHeadway([...gaps, next - t[t.length - 1]], every)) return null;
  return fromEdge ? { from: t[0], every } : { until: t[t.length - 1], every };
}

/**
 * CIV-1411 (Ryan, 2026-11-13): on by default; ATLAS_SLOW_START_FROM=0 turns it off for comparisons.
 * Card wording only; the filter value and the map are unchanged.
 */
export function slowStartFromEnabled(): boolean {
  return !(typeof process !== 'undefined' && process.env?.ATLAS_SLOW_START_FROM === '0');
}

/** A slow start's steady run must cover at least this many departures (#571: 4 after an allowance). Shared with the card (#773). */
// SLOW_START_STEADY_RATIO: no gap in the steady run is over this many times its typical gap. Tighter than the settled
// steadiness test, which lets LA Metro 165 AM's every 15 from 8:17 pass against every 8 from 7:04: the card would say
// "every 8 from 7:04" for a run that slows again. Stop times are whole minutes, so Line 5's every 3.6 reads gaps of 3 to 5
// against 4.
export { SLOW_START_MIN_DEPARTURES, SLOW_START_STEADY_RATIO };

/**
 * CIV-1411 (Ryan, 2026-11-13: "dont we have a 'x mins from x time' fix for this"): the #1277 / #934
 * "every N from <time>" reading, extended from a period with no service before that time to one
 * that starts slowly. TTC Line 5 westbound AM at Laird leaves 6:06, 6:26, 6:46, every 8.5 to 7:27,
 * then every 3.6 to 9:00: the period reads its longest wait (20), and the card can say "every N
 * from 7:27 AM" instead of a bare 20, N being the longest wait from 7:27 to 9:00. A period starts slowly when all of these hold:
 * - the period's value (its longest wait) is set before the time T: by the wait from the period's
 *   start to its first departure or by a gap between departures before T;
 * - from T to the period's end, SLOW_START_MIN_DEPARTURES departures or more, and no gap (the
 *   wait after the last departure to the period's end included) over SLOW_START_STEADY_RATIO (1.5)
 *   times their own typical gap: steady service to the end, no slowdown and no early end;
 * - the value is over UNEVEN_GAP_RATIO times that typical gap (a real slow start, not noise), and the
 *   service before T is slow too: its middle wait (the wait to the first departure included) is over
 *   SLOW_START_STEADY_RATIO times that gap. A single hole in steady service keeps the one-gap reading;
 * - T is at or before the period's midpoint: the steady run covers at least half of it (D8's
 *   midpoint, as periodPartialEdge). A start that stays slow longer keeps its plain longest wait
 *   (Hamilton 51 AM: every 20 until 7:54).
 * T is the earliest departure that passes, so the card names the first time it holds.
 */
export function slowStartEdge(t: readonly number[], start: number, end: number, value: number): StretchPeriodEdge | null {
  const mid = (start + end) / 2;
  for (let k = 1; k < t.length && t[k] <= mid; k++) {
    const rest = t.slice(k);
    if (rest.length < SLOW_START_MIN_DEPARTURES) return null;
    const every = medianHeadwayInWindow([...rest], rest[0], end, HEADLINE_MIN_DEPARTURES, true);
    if (every == null || every <= 0) continue;
    const gaps = rest.slice(1).map((x, i) => x - rest[i]);
    const longest = Math.max(...gaps, end - rest[rest.length - 1]);
    if (longest > SLOW_START_STEADY_RATIO * every) continue;
    if (value <= UNEVEN_GAP_RATIO * every) return null;
    const before = [t[0] - start, ...t.slice(1, k + 1).map((x, i) => x - t[i])];
    // A hole in service that already ran at that pace is not a slow start; it keeps the one-gap reading.
    const sorted = [...before].sort((a, b) => a - b);
    if (sorted[Math.floor(sorted.length / 2)] <= SLOW_START_STEADY_RATIO * every) return null;
    // Ryan (2026-11-13): the card names the longest wait from T on, rounded up like the period's own
    // value, not the typical gap, so it never reads better than the service runs.
    return Math.ceil(Math.max(...before)) === value ? { from: t[k], every: Math.ceil(longest), before: value } : null;
  }
  return null;
}

/** CIV-1913: on by default; ATLAS_SLOW_END_UNTIL=0 turns it off for comparisons. Card wording only. */
export function slowEndUntilEnabled(): boolean {
  return !(typeof process !== 'undefined' && process.env?.ATLAS_SLOW_END_UNTIL === '0');
}

/**
 * CIV-1913 (Ryan: "We already have wording for this"): slowStartEdge's mirror, for a period that runs
 * steadily and then slows down. Kingston 701 weekday evening runs every 15 to about 9 PM, then every
 * 30: the period reads its longest wait (30), and the card says "every 15 until <T>, then every 30"
 * with the settled CIV-1241 "until" words. The same tests as slowStartEdge, with no new numbers:
 * - the period's value is set after T: by a gap after T or, where the value counts it, the wait from
 *   the last departure to the period's end;
 * - from the period's start to T, SLOW_START_MIN_DEPARTURES departures or more, and no gap (the wait
 *   from the period's start to the first departure included) over SLOW_START_STEADY_RATIO times their
 *   own typical gap: steady service from the start;
 * - the steady run's longest wait is under the value, so the card names two different numbers;
 * - the service after T is slow: its middle wait (on the same list that sets the value) is over
 *   SLOW_START_STEADY_RATIO times that typical gap. A single hole in steady service keeps the one-gap
 *   reading. slowStartEdge's UNEVEN_GAP_RATIO test is left out: it would drop every 15 then every 30,
 *   the pattern this reading is for (Kingston 701), and the middle-wait test already rules out noise.
 * T is the latest departure that passes, so the card names the last time the faster service holds.
 * Both numbers are longest waits rounded up, as slowStartEdge's (Ryan, 2026-11-13), so neither part
 * reads better than it runs; `then` is the period's value. No midpoint test: both parts are named.
 */
/** CIV-1913: departures after T that a slow-end reading needs before it names a later cadence. */
export const SLOW_END_MIN_LATER_DEPARTURES = 2;

export function slowEndEdge(t: readonly number[], start: number, end: number, value: number, continuesAfter = true): StretchPeriodEdge | null {
  for (let k = t.length - 2; k >= SLOW_START_MIN_DEPARTURES - 1; k--) {
    const head = t.slice(0, k + 1);
    const every = medianHeadwayInWindow([...head], start, head[head.length - 1], HEADLINE_MIN_DEPARTURES, true);
    if (every == null || every <= 0) continue;
    const gaps = head.slice(1).map((x, i) => x - head[i]);
    const longest = Math.max(head[0] - start, ...gaps);
    if (longest > SLOW_START_STEADY_RATIO * every) continue;
    if (Math.ceil(longest) >= value) continue;
    // The value is set after T: by the wait to the period's end where the value counts it, else by a gap
    // between departures there (CapMetro 300 southbound: 30 with a 38-minute wait to 11 PM). The middle
    // wait reads the same list.
    const inner = t.slice(k + 1).map((x, i) => x - t[k + i]);
    // "Then every N" is a cadence, so it needs at least two departures after T. One trip after a long hole is a
    // hole, not slower service (CyRide midday: every 15 until 9:45 AM, then one bus at 2:30 PM read "then every 285").
    if (inner.length < SLOW_END_MIN_LATER_DEPARTURES) continue;
    // The wait to the period's end counts only where service runs on past it. Where the last trip ends the day,
    // that wait is not a cadence (BART Grey weekday late: every 7 until 11:51 PM, then trains 15–33 min apart until
    // 12:59 AM, and the 61 is 12:59 to 2 AM), so the card keeps its plain reading.
    const withEnd = continuesAfter ? [...inner, end - t[t.length - 1]] : inner;
    const after = Math.ceil(Math.max(...withEnd)) === value ? withEnd : Math.ceil(Math.max(...inner)) === value ? inner : null;
    if (after == null) continue;
    const sorted = [...after].sort((a, b) => a - b);
    // A later T whose steady run already takes in the slower service reads that service's own spacing as
    // typical (CapMetro 300: every 15 to 7:54 PM, then every 30): look earlier.
    const typical = sorted[Math.floor(sorted.length / 2)];
    if (typical <= SLOW_START_STEADY_RATIO * every) continue;
    // #1724 (Ryan, 2026-11-23, "1"): one long wait in otherwise steadier later service is named as a gap, with #773's gap
    // words (ROW_GAP_WORDS_RATIO, no gap over PERIOD_COVERAGE_MAX_HEADWAY), not read as the later cadence (Brampton 1 eastbound
    // weekday evening: every 12 until 7:42 PM, then 18-25 minutes apart with one 37: "then every 25 min, with one 37 min gap").
    // `then` is then the longest of the other waits, so it still never reads better than the service runs; the period's
    // value (the colour and the filter) is unchanged.
    const long = after.filter(w => w > typical * ROW_GAP_WORDS_RATIO);
    if (long.length === 1 && value <= PERIOD_COVERAGE_MAX_HEADWAY) {
      const rest = after.filter(w => w !== long[0]);
      if (rest.length > 0) return { until: t[k], every: Math.ceil(longest), then: Math.ceil(Math.max(...rest)), thenGap: value };
    }
    return { until: t[k], every: Math.ceil(longest), then: value };
  }
  return null;
}

/**
 * #934 (Ryan, 2026-10-16): a period the main stretch covers only part of (D8: no departure on one
 * side of its midpoint) with steady spacing where it runs reads "from 7:17am, every 9 min" or
 * "until 5:40pm, every 10 min" instead of "limited".
 */
export function periodPartialEdge(stretchTimes: readonly number[], start: number, end: number): StretchPeriodEdge | null {
  const t = departuresInWindow(stretchTimes, start, end, false);
  if (t.length < HEADLINE_MIN_DEPARTURES) return null;
  const mid = (start + end) / 2;
  const after = t[0] >= mid;
  const before = t[t.length - 1] < mid;
  if (!after && !before) return null;
  const gaps = t.slice(1).map((x, i) => x - t[i]);
  const every = medianHeadwayInWindow(t, start, end, HEADLINE_MIN_DEPARTURES, true);
  if (every == null || every <= 0 || !isSustainedHeadway(gaps, every)) return null;
  return after ? { from: t[0], every } : { until: t[t.length - 1], every };
}

/** D6, narrowed (Ryan, 2026-10-16): service through the period, steady but for one gap inside it. */
export interface StretchPeriodGap {
  every: number;
  gap: number;
}

/**
 * The one-gap reading of a period at a stretch's reference stop, or null: departures on both sides
 * of the period's midpoint, the gaps between them unsteady by the shared gap test, and steady once
 * the longest is left out. The caller applies it only to periods that run (D8 and the dominant
 * hole check). `every` is the median gap, `gap` the longest.
 */
export function periodOneGap(stretchTimes: readonly number[], start: number, end: number): StretchPeriodGap | null {
  const t = departuresInWindow(stretchTimes, start, end, false);
  if (t.length < 4) return null;
  const mid = (start + end) / 2;
  if (!(t[0] < mid && t[t.length - 1] >= mid)) return null;
  const gaps = t.slice(1).map((x, i) => x - t[i]);
  // One gap inside steady service only where the plain median and the #772 reading agree: where
  // the gaps alternate, the reading rises toward the long gaps (GO 33 PM: every 69, with a 158 min
  // gap), which is not steady service with one gap, so no wording and the card keeps its wait.
  const every = medianHeadwayInWindow(t, start, end, 3, true);
  if (every !== medianHeadwayInWindow(t, start, end, 3)) return null;
  if (every == null || every <= 0 || isSustainedHeadway(gaps, every)) return null;
  const gap = Math.max(...gaps);
  const rest = [...gaps];
  rest.splice(rest.indexOf(gap), 1);
  return isSustainedHeadway(rest, every) ? { every, gap } : null;
}

/** #1749: a period reading set only by the wait to the window's edge: coverage over the cap with no gap inside over it. */
function edgeOnlyReading(times: readonly number[], start: number, end: number, p: StretchPeriod): boolean {
  // CIV-1958: both yes/no tests in clock minutes (JTA 4's 10:36:10 to 11:36:24 is the timetable's hourly gap).
  const capped = p.coverageClock !== undefined ? p.coverageClock : p.coverage;
  if (capped == null || capped <= PERIOD_COVERAGE_MAX_HEADWAY) return false;
  return (innerMaxGapInWindow(clockTimes(times), start, end) ?? 0) <= PERIOD_COVERAGE_MAX_HEADWAY;
}

/** D1 and D3: the direction value is the worst counting stretch; night needs the main stretch and every tail that runs at night. */
export function rollupDirection(dIn: DirectionStretches): DirectionRollup | null {
  if (!dIn.main) return null;
  // CIV-1959 B4: pieces that exist only because of ATLAS_PIECES_BY_TRIPS (byTrips tails, listed after the others) are boundaries and
  // reading rows, not headline voters: the headline, all-day, Frequent Service and night verdicts are read as they were. B1 decides the headline.
  const d: DirectionStretches & { main: Stretch } = { ...dIn, main: dIn.main, tails: dIn.tails.some(t => t.byTrips) ? dIn.tails.filter(t => !t.byTrips) : dIn.tails };
  // CIV-1959 B1: with the switch on and a real shared core, only the trunk is read for the headline (D1's "the slower
  // branch decides" no longer applies to it). Branches keep their own rows, and the night, all-day and Frequent Service
  // verdicts still read them. No trunk (a hub): the slowest piece sets it, as before.
  const trunkOnly = d.headlineFromTrunk === true && headlineTrunk(d) != null;
  const headlinePieces: readonly Stretch[] = trunkOnly ? [d.main] : [d.main, ...d.tails];
  const main = stretchPeriods(d.main);
  const tails = d.tails.map(stretchPeriods);
  // #1072, rule 3: a tail that runs only part of a period because a sibling branch takes over the
  // same cadence from it at the main stretch (HSR 16: every 30 via Wilson until 12:10, then every 30
  // via Fiddler's Green) is read at its own spacing in that period, not at its full-window wait
  // (170), which would fail the direction though a bus comes every 30. Only when the main stretch is steady with
  // every wait within the coverage cap; the tail's trips and the siblings' are apart in time there
  // (one before the other), each has the 3 departures a value needs, and their spacing and the gap
  // at the handover pass the settled steadiness test against each other. A branch that just stops
  // (no sibling, short turns only, overlapping or slower siblings) keeps its wait. The all-day
  // value and Frequent Service are untouched.
  const handsOver = (i: number, key: ReadKey, start: number, end: number): boolean => {
    const t = tails[i][key];
    const m = main[key];
    if (!d.tailHandoverTimes || d.disconnected || !t.counts || t.coverage == null || t.coverage <= PERIOD_COVERAGE_MAX_HEADWAY) return false;
    if (m.sustained !== true || m.sustainedMid !== true || m.coverage == null || m.coverage > PERIOD_COVERAGE_MAX_HEADWAY) return false;
    const { on, off } = d.tailHandoverTimes(i);
    const inWindow = (times: readonly number[]) => departuresInWindow(times, start, end, true);
    const a = inWindow(on), b = inWindow(off);
    if (a.length < MIN_SCHEDULE_DEPARTURES || b.length < MIN_SCHEDULE_DEPARTURES) return false;
    const [first, second] = a[a.length - 1] < b[0] ? [a, b] : b[b.length - 1] < a[0] ? [b, a] : [null, null];
    if (!first || !second) return false;
    const everyA = medianHeadwayInWindow(a, start, end, MIN_SCHEDULE_DEPARTURES, true);
    const everyB = medianHeadwayInWindow(b, start, end, MIN_SCHEDULE_DEPARTURES, true);
    if (everyA == null || everyB == null || everyA <= 0 || everyB <= 0) return false;
    const near = (x: number, y: number) => isSustainedHeadway([x], y) && isSustainedHeadway([y], x);
    return near(everyA, everyB) && near(second[0] - first[first.length - 1], everyA) && near(second[0] - first[first.length - 1], everyB);
  };
  // A tail that hands over is read at its own steady spacing, not left out: the slower branch
  // still decides (D1), so the main stretch's cadence never stands in for a slower branch.
  const turnTaking = (p: StretchPeriod): StretchPeriod => ({ ...p, coverage: p.headway });
  const handover = Object.fromEntries(READ_WINDOWS.map(({ key, start, end }) => [key, d.tails.map((_, i) => handsOver(i, key, start, end))])) as Record<ReadKey, boolean[]>;
  const period = {} as DirectionRollup['period'];
  for (const window of READ_WINDOWS) {
    const { key } = window;
    const counting = [main[key], ...(trunkOnly ? [] : tails.map((t, i) => (handover[key][i] ? turnTaking(t[key]) : t[key])))].filter(p => p.counts && p.value != null);
    period[key] = {
      value: counting.length > 0 ? Math.max(...counting.map(p => p.value!)) : null,
      coverage: counting.length > 0 ? Math.max(...counting.map(p => p.coverage ?? 0)) : null,
      sustained: counting.length > 0 ? counting.every(p => p.sustained === true) : null,
      sustainedMid: counting.length > 0 ? counting.every(p => p.sustainedMid === true) : null,
      // The worst counting stretch sets the value; it is one gap when that stretch's is.
      oneGap: counting.length > 0 && counting.some(p => p.oneGap && p.value === Math.max(...counting.map(c => c.value!))),
      mainValue: main[key].counts ? main[key].value : null,
      mainLow: !main[key].counts ? null : main[key].uneven ? main[key].headway : main[key].value,
      branchValue: !trunkOnly ? null : (() => {
        const branches = tails.map((t, i) => (handover[key][i] ? turnTaking(t[key]) : t[key]))
          // CIV-3080: a branch over an hour stays on its own row and never stretches the range (Ryan on RTD 31, CIV-2232:
          // "For the branch we wouldn't show 10-71"; the card reads "every 10" with the branch on its own line).
          .filter((p, i) => p.counts && p.value != null && p.value <= PERIOD_COVERAGE_MAX_HEADWAY
            && !edgeOnlyReading(d.tails[i].times, window.start, window.end, p));
        return branches.length > 0 ? Math.max(...branches.map(p => p.value!)) : null;
      })(),
      filterValue: null,
      trunkFilterValue: null,
      edgeWaitFail: 0,
      typical: null,
      runs: false,
      hasService: false,
      edge: null,
      gap: null,
    };
  }
  // CIV-1579: a trunk shorter than a branch may be (5 stops, 1 km) has no trunk value.
  const trunkReadable = trunkLongEnough(d.main);
  // Step 5a: the filter value and whether the direction runs, per period (and per CIV-2013 chart window).
  for (const { key, start, end } of READ_WINDOWS) {
    const runs = runsThroughPeriod(d.main.times, start, end, main[key].sustained);
    const filterOf = stretchFilterValue;
    // #961: a sparse overnight window (#897: three departures around a hole of hours) has no
    // value at the row, so it gives none here either; the card would otherwise print its full-
    // window wait as "every N" (MBTA 23 Sunday overnight to Ashmont: every 196). A sparse main
    // stretch leaves the direction without a value, a sparse tail drops out.
    const sparse = (s: Stretch | null | undefined) => s != null && key === 'overnight' && isSparseOvernightWindow(s.times);
    // #1665 (rule 11): the filter value always reads every piece, so the slowest decides it, as with B1 off. A shared
    // trunk may set the direction's headline number (B1), never the filter: it never makes the whole route pass.
    const pieces = [d.main, ...d.tails]
      .map((st, i) => ({ st, stretch: (i === 0 ? 'main' : i - 1) as 'main' | number, p: i === 0 ? main[key] : handover[key][i - 1] ? turnTaking(tails[i - 1][key]) : tails[i - 1][key] }))
      .filter(({ st, p }, i) => p.counts && (i === 0 ? runs && !sparse(d.main) : !sparse(st)));
    // #1749 (Ryan, 2026-11-23, overrides CIV-1241): a tail whose reading is only its wait to the period's edge (it ends or starts partway, so its
    // coverage is over PERIOD_COVERAGE_MAX_HEADWAY while every gap inside is not) leaves the route's value to the pieces
    // that run on: 504C's replacement bus ends at 0:53 in Late (to 2 AM) and read 61 for the whole route. A handover tail (#1072)
    // still counts. Its row keeps its "until 0:53" (edgeOnly, below).
    const isEdgeOnly = ({ st, stretch, p }: (typeof pieces)[number]) => stretch !== 'main' && !handover[key][stretch] && edgeOnlyReading(st.times, start, end, p);
    const countingStretches = pieces.filter(c => !isEdgeOnly(c));
    const edgeOnly = pieces.filter(isEdgeOnly)
      .reduce<(typeof pieces)[number] | null>((worst, c) => (worst == null || (filterOf(c.p) ?? 0) > (filterOf(worst.p) ?? 0) ? c : worst), null);
    const counting = countingStretches.map(c => c.p);
    const values = counting.map(filterOf).filter((v): v is number => v != null);
    period[key].runs = runs;
    period[key].hasService = departuresInWindow(d.main.times, start, end, true).length > 0;
    period[key].filterValue = runs && !sparse(d.main) && values.length > 0 ? Math.max(...values) : null;
    period[key].trunkFilterValue = runs && !sparse(d.main) && main[key].counts && trunkReadable ? filterOf(main[key]) : null;
    period[key].edgeWaitFail = key === 'overnight' ? 0 : edgeWaitFailMask([...new Set(forCrossMidnightWindow([...d.main.times], end))].sort((a, b) => a - b), start, end);
    const setterAt = period[key].filterValue == null ? undefined : countingStretches.find(c => filterOf(c.p) === period[key].filterValue);
    const setter = setterAt?.p;
    period[key].typical = setter?.uneven && setter.headway != null && setter.headway < period[key].filterValue! ? setter.headway : null;
    // An uneven period's card reads its range, not an edge or one-gap wording.
    const uneven = period[key].typical != null;
    // CIV-1241 (Ryan, 2026-11-01): the edge is read on the stretch that sets the filter value, so a
    // branch that runs steadily and then stops (settled rule 3 keeps its full-window wait: AC
    // Transit 22 Sunday midday, every 30 until 12:12, 168) reads "every 30 until 12:12" from the
    // same reading as a main stretch's early end.
    // CIV-1248 (Ryan, 2026-11-01): a period the main stretch covers only part of reads the partial
    // edge of every stretch that starts or ends in it, and the slowest decides (D1), as the filter
    // value's setter does: TTC 110 Sunday AM's trunk runs every 15 from 7:52, its branches every 30.
    // The filter value stays null there (D8).
    const partial = () => headlinePieces
      .map((st, i) => ({ edge: periodPartialEdge(st.times, start, end), stretch: (i === 0 ? 'main' : i - 1) as 'main' | number }))
      .filter((c): c is { edge: StretchPeriodEdge; stretch: 'main' | number } => c.edge != null)
      .reduce<{ edge: StretchPeriodEdge; stretch: 'main' | number } | null>((worst, c) => (worst == null || c.edge.every > worst.edge.every ? c : worst), null);
    // #1276: name the stretch, so the card puts the words on that stretch's row.
    if (uneven) period[key].edge = null;
    else if (runs) {
      // CIV-3694: the setter's edge words also fire where its edge wait fails the value's grade (the filter's mask).
      const edge = periodEdgeWithEdgeWaits((setterAt?.st ?? d.main).times, start, end, period[key].filterValue);
      // #1749: where the pieces that set the value have no edge, the slowest tail left out for its wait to the edge still names
      // when it stops or starts, on its own row (#1276), as it did when it set the value (CIV-1241's words, unchanged).
      const tailEdge = !edge && edgeOnly ? periodEdge(edgeOnly.st.times, start, end, filterOf(edgeOnly.p)) : null;
      period[key].edge = edge ? { ...edge, stretch: setterAt?.stretch ?? 'main' } : tailEdge && { ...tailEdge, stretch: edgeOnly!.stretch };
    } else {
      const slowest = partial();
      // CIV-1248 follow-up (Ryan, 2026-11-01): a branch that runs the whole period counts too, so
      // the direction never reads a faster spacing than one of its branches (TTC 110 Sunday AM
      // southbound: the trunk every 15 from 8:07, Kipling every 30 through the period). The branch's
      // own late start or early end is read as its row's is (CIV-1251); with none, there is no edge.
      const slowerThrough = slowest && headlinePieces
        .map((st, i) => ({ st, own: i === 0 ? main[key] : tails[i - 1][key], stretch: (i === 0 ? 'main' : i - 1) as 'main' | number }))
        .filter(c => c.own.counts && c.own.headway != null && c.own.headway > slowest.edge.every && runsThroughPeriod(c.st.times, start, end, c.own.sustained))
        .reduce<{ own: StretchPeriod; st: Stretch; stretch: 'main' | number } | null>((worst, c) => (worst == null || c.own.headway! > worst.own.headway! ? c : worst), null);
      if (slowerThrough) {
        const edge = slowerThrough.own.uneven ? null : periodEdge(slowerThrough.st.times, start, end, stretchFilterValue(slowerThrough.own));
        period[key].edge = edge && { ...edge, stretch: slowerThrough.stretch };
      } else period[key].edge = slowest && { ...slowest.edge, stretch: slowest.stretch };
    }
    // Only where the settled checks count the period as running: a big-gap period that does not
    // run (TTC 504 overnight, 169 minutes against a typical 5) keeps "Irregular".
    period[key].gap = runs && !uneven && !period[key].edge ? periodOneGap(d.main.times, start, end) : null;
  }
  // D3 with the D8 midpoint test: a tail runs at night only when it has departures on both sides
  // of the window's midpoint. One that only starts its day inside the window (CTA 20's downtown
  // loop at 4:47 and 4:57) or only ends it there does not run at night, and drops out.
  const v30 = directionNightVerdict(d, 30);
  const v60 = directionNightVerdict(d, 60);
  // CIV-1329: the 90 grade, for the Night Service page only (Ryan, 2026-11-04).
  const v90 = directionNightVerdict(d, NIGHT_GRADES[NIGHT_GRADES.length - 1]);
  // Step 6 shadow values. Tails count when they run steadily through some daytime period.
  // Tails that run steadily through midday are all-day branches; a peak-only tail (CTA 9's Beverly
  // tail, a 313-minute midday hole) is limited and takes no part in the all-day value or Frequent.
  // The all-day value reads like phase 2's headline (computeHeadwayStats over the day's grading
  // window, 07-22 or Sunday 09-21), not the 4x dominant-gap check: one 32-minute evening gap on an
  // every-7 trunk (LA Metro 51) must not void the route's all-day value.
  const dayType = d.key.slice(d.key.lastIndexOf('::') + 2) as 'Weekday' | 'Saturday' | 'Sunday';
  const grading = (DEFAULT_CRITERIA.dayTypes[dayType] ?? DEFAULT_CRITERIA.dayTypes.Weekday!).timeWindow;
  // Phase 2's overnight fallback: a main stretch with under two departures in the grading window
  // is a night route, read over all its departures. Its branches are judged overnight, where it
  // runs, so the slower branch decides as by day (TTC 300: the Bloor trunk every 8, its branches
  // every 15 and 16).
  const overnightFallback = d.main.times.filter(x => x >= grading.start && x <= grading.end).length < 2;
  // By day a branch takes part in the all-day value and Frequent Service only when it runs at
  // midday and across the all-day window by #720's coverage test (its own departures span at least
  // ALL_DAY_MIN_COVERAGE of the grading window). A part-day branch still sets its own periods (D1),
  // not the all-day value: TTC 76B (every 30 at midday), SEPTA T3's 12-trip Darby branch.
  const spansWindow = (st: Stretch) => {
    const t = st.times.filter(x => x >= grading.start && x <= grading.end);
    return t.length >= 2 && (Math.max(...t) - Math.min(...t)) / (grading.end - grading.start) >= ALL_DAY_MIN_COVERAGE;
  };
  const allDayTails = d.tails.filter((t, i) => (overnightFallback
    ? tails[i].overnight.countsSettled
    : tails[i].midday.countsSettled && spansWindow(t)));
  const allDayOf = (st: Stretch) => {
    // Phase 2's overnight fallback: with fewer than two departures in the window (a night route),
    // the stretch reads all of its departures.
    let t = st.times.filter(x => x >= grading.start && x <= grading.end);
    if (t.length < 2) t = [...st.times];
    return t.length >= 2 ? Math.round(computeHeadwayStats(t).median) : null;
  };
  const allDays = [d.main, ...allDayTails].map(allDayOf);
  // The #899 rule unchanged, on main's input (the direction's best-served stop over every trip,
  // midday899): a midday reading with a wait under three hours, or a wait of at most
  // ALL_DAY_MIDDAY_MAX_WAIT, means the direction runs at midday (GO 88 Saturday: 90 and 95 at
  // Durham College, though 182 at King St on the local main stretch).
  const middayWait = d.midday899 ? d.midday899.wait : main.midday.coverage;
  const middayHasReading = (d.midday899 ? d.midday899.hasReading : main.midday.headway != null) && middayWait != null && middayWait < 3 * 60;
  const middayRuns = middayHasReading || (middayWait != null && middayWait <= ALL_DAY_MIDDAY_MAX_WAIT);
  // Limited (#720): a direction whose main stretch does not run at midday by that rule has no
  // all-day value: rush-hour-only (OC Transpo 226) or evening-only service, and a median that
  // steps over a 5-hour midday hole (CTA 108: every 20 at the peaks) is not every N all day. Read
  // from the stretch, not phase 2's per-shape class, which a feed giving each trip its own shape
  // (CapMetro 7, every 16 all day) defeats. Phase 2's overnight fallback is the one exception: a
  // night route with under two main-stretch departures in the grading window has no midday by
  // design and keeps its value (TTC 300, 336, 337).
  const limitedOnly = !overnightFallback && !middayRuns;
  const frequentStretches = [d.main, ...allDayTails];
  const researchOf = frequentStretches.map(st => computeResearchFrequentService([...st.times]));
  return {
    period, night30: v30 !== 'fail', night60: v60 !== 'fail', night90: v90 !== 'fail', nightValue: directionNightValue(d), nightDirectionValue: directionNightValue(d, true), nightPartial30: v30 === 'partial', nightPartial60: v60 === 'partial', nightPartial90: v90 === 'partial',
    allDay: !limitedOnly && allDays.every(v => v != null) ? Math.max(...(allDays as number[])) : null,
    limitedOnly,
    middayWait,
    midday: { hasReading: middayHasReading, runs: middayRuns, wait: middayWait },
    frequent: frequentStretches.every(st => hasSustainedFrequentService([...st.times])),
    research: {
      daytime15: researchOf.every(r => r.daytime15), daytime30: researchOf.every(r => r.daytime30),
      extended15: researchOf.every(r => r.extended15), extended30: researchOf.every(r => r.extended30),
    },
  };
}

export interface RouteRollup {
  period: Record<ReadKey, {
    value: number | null; coverage: number | null; range: [number, number] | null;
    /** Step 5a filter value: every direction's filterValue, the worst; null when any has none. */
    filterValue: number | null;
    /** CIV-1579 shadow: every serving direction's trunkFilterValue, the worst; null when any has none. Nothing reads it yet. */
    trunkFilterValue: number | null;
    /** CIV-238: the public grades the main stretch's first or last wait breaks in the period (pipeline/edgeWaits.ts); 0 = none. */
    edgeWaitFail: number;
    /** At least one direction runs through the period ("All" for that period still draws the route). */
    runs: boolean;
  }>;
  night30: boolean;
  night60: boolean;
  /** CIV-1329: every direction passes at 90, the Night Service page's loosest grade. */
  night90: boolean;
  /** #1267: the Overnight value, the worst direction's night value; null when any has none. */
  nightValue: number | null;
  /** The route qualifies only on the night version of some direction: drawn on the part it runs. */
  nightPartial30: boolean;
  nightPartial60: boolean;
  nightPartial90: boolean;
  /** Step 6 shadow: worst direction's all-day headline; null when any direction has none. */
  /** Some direction is limited (#720): its main stretch does not run at midday (rollupDirection). */
  limited: boolean;
  allDay: number | null;
  /** Step 6 shadow: worst direction's midday wait (the #899 cap); null when any direction has no midday service. */
  middayWait: number | null;
  /** Step 6: the #899 midday cap over the route's directions (only with two or more); null: no cap. */
  middayCap: number | null;
  frequent: boolean;
  research: { daytime15: boolean; daytime30: boolean; extended15: boolean; extended30: boolean };
}

/**
 * Rule 1: the route value is the worst direction, and a direction with no value (no stretch data,
 * or no regular cadence in the period) leaves the route with none: never one direction alone.
 * The range (D1, display only) runs from the worst direction's main stretch to the route value,
 * null when they agree. Night: every direction the route runs by day must pass. `dirs` holds one
 * entry per direction the route runs by day, null where it has no stretch data.
 */
export function rollupRoute(dirs: readonly (DirectionRollup | null)[]): RouteRollup {
  const period = {} as RouteRollup['period'];
  const known = dirs.filter((d): d is DirectionRollup => d != null);
  const complete = dirs.length > 0 && known.length === dirs.length;
  for (const { key } of READ_WINDOWS) {
    // A direction read without the chart windows (a hand-built rollup) leaves the route without them.
    if (known.some(d => d.period[key] == null)) continue;
    const values = known.map(d => d.period[key].value);
    const value = complete && values.every(v => v != null) ? Math.max(...(values as number[])) : null;
    const mains = known.map(d => d.period[key].mainLow).filter((v): v is number => v != null);
    const coverages = known.map(d => d.period[key].coverage);
    const low = mains.length === known.length && mains.length > 0 ? Math.max(...mains) : null;
    // A direction with no departure at all in the period does not run in it and is skipped (a
    // one-way peak route: CTA 134 runs only outbound in the PM); one whose departures are only
    // stray or part-day trips leaves the route with no value (rule 3).
    const serving = known.filter(d => d.period[key].hasService);
    const filterValues = serving.map(d => d.period[key].filterValue);
    const trunkValues = serving.map(d => d.period[key].trunkFilterValue);
    // #1775 (CIV-2232, Ryan 2026-11-24: "every 10–30"): rule 3's range runs from the main stretch to the slowest branch. When
    // the trunk set the headline (B1), the branch's value is not in it, so the range's high end reads the slowest branch.
    const branches = known.map(d => d.period[key].branchValue).filter((v): v is number => v != null);
    const high = value != null && branches.length > 0 ? Math.max(value, ...branches) : value;
    // #1902 (CIV-3113; consistency pick by the manager inside CIV-3080, matching the route list): when a branch sets the high
    // end, the low end is the trunk's value, as the list reads it ("every 10–30" for TTC 102 midday). An uneven trunk's
    // typical gap (#1142) stays on the main stretch's row ("every 5–10"), so one range never mixes the two readings.
    const rangeLow = high != null && value != null && high > value ? value : low;
    period[key] = {
      value,
      coverage: value != null && coverages.every(v => v != null) ? Math.max(...(coverages as number[])) : null,
      range: high != null && rangeLow != null && rangeLow !== high ? [Math.min(rangeLow, high), high] : null,
      filterValue: complete && serving.length > 0 && filterValues.every(v => v != null) ? Math.max(...(filterValues as number[])) : null,
      trunkFilterValue: complete && serving.length > 0 && trunkValues.every(v => v != null) ? Math.max(...(trunkValues as number[])) : null,
      // A route fails a grade any serving direction's edge wait breaks (the worst direction decides, as everywhere).
      edgeWaitFail: serving.reduce((m, d) => m | d.period[key].edgeWaitFail, 0),
      runs: known.some(d => d.period[key].runs),
    };
  }
  return {
    period,
    night30: complete && known.every(d => d.night30),
    night60: complete && known.every(d => d.night60),
    night90: complete && known.every(d => d.night90),
    nightValue: complete && known.every(d => d.nightValue != null) ? Math.max(...known.map(d => d.nightValue!)) : null,
    nightPartial30: complete && known.every(d => d.night30) && known.some(d => d.nightPartial30),
    nightPartial60: complete && known.every(d => d.night60) && known.some(d => d.nightPartial60),
    nightPartial90: complete && known.every(d => d.night90) && known.some(d => d.nightPartial90),
    // A limited direction (#720) has no all-day value, so neither has its route: every direction
    // must run all day (#899), and the other direction alone never passes for it.
    limited: known.some(d => d.limitedOnly),
    allDay: complete && known.every(d => d.allDay != null) ? Math.max(...known.map(d => d.allDay!)) : null,
    middayWait: complete && known.every(d => d.middayWait != null) ? Math.max(...known.map(d => d.middayWait!)) : null,
    middayCap: (() => {
      // #899 as worstDirection.ts applies it: some directions run at midday and some do not, the
      // route fails every all-day threshold; all run, it is capped at the longest wait of those
      // with no midday reading; none run (a peak-only route), no cap.
      if (!complete || known.length < 2) return null;
      const runs = known.map(d => d.midday.runs);
      if (runs.some(Boolean) && !runs.every(Boolean)) return Infinity;
      if (!runs.every(Boolean)) return null;
      const caps = known.filter(d => !d.midday.hasReading).map(d => d.midday.wait).filter((v): v is number => v != null);
      return caps.length > 0 ? Math.max(...caps) : null;
    })(),
    frequent: complete && known.every(d => d.frequent),
    research: {
      daytime15: complete && known.every(d => d.research.daytime15), daytime30: complete && known.every(d => d.research.daytime30),
      extended15: complete && known.every(d => d.research.extended15), extended30: complete && known.every(d => d.research.extended30),
    },
  };
}

/** Shadow keys stamped by stampStretchShadow. JSON only: tiles leave them out (prepareAgencyRoutesForTiles). */
export const STRETCH_SHADOW_KEYS = [
  'stretchRouteLimited',
  'stretchPeriodHeadway',
  'stretchPeriodCoverage',
  'stretchPeriodSustained',
  'stretchPeriodSustainedMid',
  'stretchPeriodOneGap',
  'stretchPeriodTypical',
  'stretchPeriodEdge',
  'stretchPeriodGap',
  'stretchRoutePeriodHeadway',
  'stretchPeriodRange',
  'stretchNight30',
  'stretchNight60',
  'stretchNight90',
  'stretchNightPartial30',
  'stretchNightPartial60',
  'stretchNightPartial90',
  'stretchAllDayHeadway',
  'stretchMiddayWait',
  'stretchFrequentService',
  'stretchResearchFrequentService',
  'stretchMeta',
  'stretchRowPeriods',
  'rowSteadyByPeriod',
  'routeNoFigureReason',
  'stretchMainConsistent',
  'stretchRole',
  'stretchIndex',
  'stretchCovers',
  'pieceReadings',
  'rowPeriodEdge',
  'rowPeriodGap',
  'rowMeasuringStopEdge',
  'headwayByPeriodSustainedMid',
  'routeChartWindowHeadway',
  'routeChartWindowTrunkHeadway',
  'routeChartWindowEdgeWaitFail',
] as const;

type ShadowFeature = { properties: Record<string, unknown> };

/** CIV-3802: a feature's own stops in travel order (stopOrder), else as the caller lists them. */
const travelOrderOf = (feature: ShadowFeature, stopsOf: (feature: ShadowFeature) => readonly string[]): readonly string[] =>
  (feature.properties.stopOrder as readonly string[] | undefined) ?? stopsOf(feature);

/** CIV-3802: the stretches with end sections added in the named direction-days, from the patterns their features draw. */
function endSectionStretches(
  byKey: ReadonlyMap<string, DirectionStretches>,
  features: readonly ShadowFeature[],
  slotOf: (feature: ShadowFeature) => { group: string; dirId: string; day: string } | null,
  stopsOf: (feature: ShadowFeature) => readonly string[],
  keys: ReadonlySet<string>,
): Map<string, DirectionStretches> {
  const out = new Map(byKey);
  const drawn = new Map<string, (readonly string[])[]>();
  for (const feature of features) {
    const slot = slotOf(feature);
    if (!slot) continue;
    const key = `${slot.group}::${slot.dirId}::${slot.day}`;
    if (keys.has(key)) (drawn.get(key) ?? drawn.set(key, []).get(key)!).push(travelOrderOf(feature, stopsOf));
  }
  for (const [key, patterns] of drawn) {
    const d = byKey.get(key);
    if (d) out.set(key, withEndSections(d, patterns));
  }
  return out;
}

/**
 * Stamps the stretch shadow fields (spec section 4) on every feature whose route direction day has
 * stretch data. `slotOf` gives a feature's stop-group key parts (the stopDepsByGroup key), null to
 * skip it. Nothing reads these fields yet.
 */
export function stampStretchShadow(
  features: readonly ShadowFeature[],
  byKeyIn: ReadonlyMap<string, DirectionStretches>,
  slotOf: (feature: ShadowFeature) => { group: string; dirId: string; day: string } | null,
  /** A feature's own drawn stops, for its stretch role (5b card rows). */
  stopsOf: (feature: ShadowFeature) => readonly string[] = () => [],
  /** CIV-995 (b): the row's own trips (its headsign's trip ids) and each trip's first departure; null when unknown. */
  rowTripsOf: (feature: ShadowFeature) => { ids: readonly string[]; span: (id: string) => [number, number] | undefined; frequencyTrip: (id: string) => boolean } | null = () => null,
  /** CIV-1959 #1636 (ATLAS_BRANCH_READINGS=1 only): a stop's name, for a branch no headsign names. */
  stopNameOf?: (stopId: string) => string | undefined,
  /** CIV-1959 #1636: told about every branch piece no feature stands for, with its name or why it has none (the log of what was named). */
  onUnnamedPiece?: (info: { key: string; index: number; stops: number; first: string; last: string; tailStops: readonly string[]; refTrips?: number; busiest?: string; busiestTrips?: number; ref: string; to?: string; from?: string; why?: string }) => void,
  /** CIV-3804: direction keys (`route::dir::day`) from an agency's endTailRows, whose rows stand for the tail they end on. */
  endTailKeys?: ReadonlySet<string>,
  /** CIV-3802: direction keys (`route::dir::day`) from an agency's endSectionRows, whose rows each stand for the section their pattern ends on. */
  endSectionKeys?: ReadonlySet<string>,
): void {
  // CIV-3802: a named direction-day gets an end section for each pattern that runs on past its main stretch.
  const byKey = endSectionKeys && endSectionKeys.size > 0 ? endSectionStretches(byKeyIn, features, slotOf, stopsOf, endSectionKeys) : byKeyIn;
  // CIV-995: each stretch's row values once, for the features whose own slot it is.
  const rowValues = new Map<Stretch, StretchRowValues>();
  const rowsOf = (s: Stretch): StretchRowValues => {
    let v = rowValues.get(s);
    if (!v) { v = stretchRowValues(s); rowValues.set(s, v); }
    return v;
  };
  const rollups = new Map<string, DirectionRollup | null>();
  const rollupOf = (key: string): DirectionRollup | null => {
    if (!rollups.has(key)) {
      const d = byKey.get(key);
      rollups.set(key, d ? rollupDirection(d) : null);
    }
    return rollups.get(key)!;
  };
  // Route day → its directions (every direction drawn that day counts as run by day).
  const routeDirs = new Map<string, Set<string>>();
  for (const feature of features) {
    const slot = slotOf(feature);
    if (!slot) continue;
    const routeKey = `${slot.group}::${slot.day}`;
    let dirs = routeDirs.get(routeKey);
    if (!dirs) { dirs = new Set(); routeDirs.set(routeKey, dirs); }
    dirs.add(slot.dirId);
  }
  const routeRollups = new Map<string, RouteRollup | null>();
  const routeRollupOf = (group: string, day: string): RouteRollup | null => {
    const routeKey = `${group}::${day}`;
    if (!routeRollups.has(routeKey)) {
      const dirIds = [...(routeDirs.get(routeKey) ?? [])];
      const dirs = dirIds.map(dirId => rollupOf(`${group}::${dirId}::${day}`));
      routeRollups.set(routeKey, dirs.some(d => d != null) ? rollupRoute(dirs) : null);
    }
    return routeRollups.get(routeKey)!;
  };
  const byPeriod = <T>(pick: (key: PeriodKey) => T) =>
    Object.fromEntries(PERIOD_WINDOWS.map(({ key }) => [key, pick(key)])) as Record<PeriodKey, T>;
  const branchReadings = branchReadingsFromEnv();
  const pieceReadingsByKey = new Map<string, ReturnType<typeof directionPieceReadings>>();
  const periodsByStretch = new Map<Stretch, Record<PeriodKey, StretchPeriod>>();
  const stretchPeriodsOf = (st: Stretch) => {
    let v = periodsByStretch.get(st);
    if (!v) { v = stretchPeriods(st); periodsByStretch.set(st, v); }
    return v;
  };
  const namedTails = new Map<string, Set<number>>();
  const readingFeatures = new Map<string, ShadowFeature[]>();
  for (const feature of features) {
    const slot = slotOf(feature);
    if (!slot) continue;
    const key = `${slot.group}::${slot.dirId}::${slot.day}`;
    const stretches = byKey.get(key);
    const dir = rollupOf(key);
    const route = routeRollupOf(slot.group, slot.day);
    if (!stretches || !dir || !route) continue;
    const p = feature.properties;
    p.stretchPeriodHeadway = byPeriod(k => dir.period[k].value);
    p.stretchPeriodCoverage = byPeriod(k => dir.period[k].coverage);
    p.stretchPeriodSustained = byPeriod(k => dir.period[k].sustained);
    p.stretchPeriodSustainedMid = byPeriod(k => dir.period[k].sustainedMid);
    // #1267: Overnight is one number from the night verdict, so its old 2-6 AM wording inputs (one gap, typical-worst
    // range, late start or early end, one gap inside) are not stamped.
    p.stretchPeriodOneGap = byPeriod(k => k === 'overnight' ? false : dir.period[k].oneGap);
    p.stretchPeriodTypical = byPeriod(k => k === 'overnight' ? null : dir.period[k].typical);
    // #934: only periods with an edge reading, so most features carry an empty object at most.
    {
      const edges = Object.fromEntries(PERIOD_WINDOWS.flatMap(({ key }) => (key !== 'overnight' && dir.period[key].edge ? [[key, dir.period[key].edge]] : [])));
      if (Object.keys(edges).length > 0) p.stretchPeriodEdge = edges;
      else delete p.stretchPeriodEdge;
      const gaps = Object.fromEntries(PERIOD_WINDOWS.flatMap(({ key }) => (key !== 'overnight' && dir.period[key].gap ? [[key, dir.period[key].gap]] : [])));
      if (Object.keys(gaps).length > 0) p.stretchPeriodGap = gaps;
      else delete p.stretchPeriodGap;
    }
    p.stretchRoutePeriodHeadway = byPeriod(k => route.period[k].value);
    p.stretchPeriodRange = byPeriod(k => k === 'overnight' ? null : route.period[k].range);
    p.stretchNight30 = route.night30;
    p.stretchNight60 = route.night60;
    p.stretchNight90 = route.night90;
    p.stretchNightPartial30 = route.nightPartial30;
    p.stretchNightPartial60 = route.nightPartial60;
    p.stretchNightPartial90 = route.nightPartial90;
    // Step 6 shadow: nothing reads these yet.
    p.stretchAllDayHeadway = route.allDay;
    p.stretchRouteLimited = route.limited;
    // Step 6: the all-day filter value and the #899 cap from the stretches (tiles: scalars; a
    // missing value or no midday service is the no-service sentinel, no cap is 0, so an MVT tile
    // never drops them and falls back to today's fields).
    p.routeAllDayHeadway = route.allDay ?? NO_PERIOD_SERVICE_TILE_VALUE;
    p.routeMiddayCap = route.middayCap == null ? 0 : Number.isFinite(route.middayCap) ? route.middayCap : NO_PERIOD_SERVICE_TILE_VALUE;
    p.stretchMiddayWait = route.middayWait;
    p.stretchFrequentService = slot.day === 'Weekday' ? route.frequent : false;
    p.stretchResearchFrequentService = route.research;
    // #1267: Overnight reads the night verdict's value (directionNightValue), as Night Service does.
    p.routeFilterHeadwayByPeriod = byPeriod(k => k === 'overnight' ? route.nightValue : route.period[k].filterValue);
    p.directionFilterHeadwayByPeriod = byPeriod(k => k === 'overnight' ? dir.nightDirectionValue : dir.period[k].filterValue);
    // CIV-1579 shadow (nothing reads it yet): the route value read on the main stretch alone (the trunk), every
    // direction passing, the worst deciding. Where the trunk has no value but the route has (a trunk under the branch
    // minimum), it is the route's own value, so a short-trunk route keeps today's D1 reading and the app can read this
    // alone. Overnight is unchanged: it reads the night verdict, as above.
    {
      const ewf: Partial<Record<PeriodKey, number>> = {};
      for (const { key } of PERIOD_WINDOWS) if (route.period[key].edgeWaitFail) ewf[key] = route.period[key].edgeWaitFail;
      if (Object.keys(ewf).length) p.routeEdgeWaitFailByPeriod = ewf; else delete p.routeEdgeWaitFailByPeriod;
    }
    // CIV-2013: the route's filter value, trunk value and CIV-238 edge mask over each chart window, weekdays only, for
    // the coverage study's window rules. JSON only (tiles never carry it); nothing on screen reads it.
    if (slot.day === 'Weekday' && CHART_WINDOWS.every(({ key }) => route.period[key] != null)) {
      const pick = <T>(f: (k: ChartWindowKey) => T) => Object.fromEntries(CHART_WINDOWS.map(({ key }) => [key, f(key)])) as Record<ChartWindowKey, T>;
      p.routeChartWindowHeadway = pick(k => route.period[k].filterValue);
      p.routeChartWindowTrunkHeadway = pick(k => route.period[k].trunkFilterValue ?? route.period[k].filterValue);
      p.routeChartWindowEdgeWaitFail = pick(k => route.period[k].edgeWaitFail);
    } else {
      delete p.routeChartWindowHeadway;
      delete p.routeChartWindowTrunkHeadway;
      delete p.routeChartWindowEdgeWaitFail;
    }
    p.routeTrunkHeadwayByPeriod = byPeriod(k => k === 'overnight' ? route.nightValue : route.period[k].trunkFilterValue ?? route.period[k].filterValue);
    // CIV-1579: which of the row's stops are on its direction's main stretch (1, else empty), run-length encoded
    // (encodeStopRuns), so coverage can count a trunk's stops without its branches. Aligned to the row's stopOrder,
    // never fullStopOrder: the full line lives in the sections file, and coverage reads the route file.
    const ownStops = p.stopOrder as readonly string[] | undefined;
    if (stretches.main && Array.isArray(ownStops) && ownStops.length > 0) {
      const onMain = new Set(stretches.main.stops);
      p.trunkStopMask = encodeStopRuns(ownStops.map(stop => (onMain.has(stop) ? 1 : null)));
    } else delete p.trunkStopMask;
    // CIV-321: per drawn stop and period, every trip of the direction running through the stop, along
    // the display-only full line where the row has one (S4), else the row's own stops.
    const stopOrder = (p.fullStopOrder ?? p.stopOrder) as readonly string[] | undefined;
    if (stretches.throughTimesAlong && Array.isArray(stopOrder) && stopOrder.length > 0) p.stretchStopPeriodValues = stopPeriodValues(stopOrder, stretches.throughTimesAlong, stretches.handoverAt, stretches.nextDaysAt);
    else delete p.stretchStopPeriodValues;
    // #1322: Overnight runs where the night verdict passes at 60 (the 90 grade is the Night Service page's only,
    // CIV-1329), not by the 2-6 AM midpoint test, which a first trip at 3 AM passes (RTD A Line).
    p.routeRunsByPeriod = byPeriod(k => k === 'overnight' ? route.night60 : route.period[k].runs);
    // Card rows (5b): which stretch this row stands for. A row whose own stops cover a whole tail
    // stands for it (the longest such tail); else one covering the whole main stretch stands for
    // the main stretch; else it is a variant (a short turn, a positioning trip, a pattern that only
    // touches a branch) and names no destination row.
    {
      const own = new Set(stopsOf(feature));
      const covers = (stops: readonly string[]) => stops.length > 0 && stops.every(stop => own.has(stop));
      // CIV-3804: in a direction-day an agency names in endTailRows, the tail the row ends on comes first: the one whose
      // stops reach furthest along the row's own stop order (a tail's end stop can be arrival-only and left out of it, #1425).
      const ownOrder = endTailKeys?.has(key) ? new Map(((p.stopOrder as readonly string[] | undefined) ?? []).map((s, i) => [s, i])) : null;
      const reach = (t: { stops: readonly string[] }) => (ownOrder ? Math.max(-1, ...t.stops.map(s => ownOrder.get(s) ?? -1)) : 0);
      const tailIdx = stretches.tails
        .map((t, i) => ({ t, i }))
        .filter(({ t }) => covers(t.stops))
        .sort((a, b) => reach(b.t) - reach(a.t) || b.t.stops.length - a.t.stops.length)[0]?.i;
      // CIV-3802: in a direction-day an agency names in endSectionRows, a row stands for the section its pattern ends on.
      const endSlot = endSectionKeys?.has(key) ? endSectionSlot(stretches, travelOrderOf(feature, stopsOf)) : null;
      if (endSlot) { p.stretchRole = endSlot.role; p.stretchIndex = endSlot.index; }
      else if (tailIdx != null) { p.stretchRole = 'tail'; p.stretchIndex = tailIdx; }
      else if (stretches.main && covers(stretches.main.stops)) { p.stretchRole = 'main'; p.stretchIndex = 0; }
      else { p.stretchRole = 'variant'; delete p.stretchIndex; }
      // #1276: every stretch the row's stops cover, so a period edge (stretchPeriodEdge[k].stretch)
      // finds its rows where no row stands for that stretch (TTC 110 Weekday PM: tail 3).
      const coversAll: ('main' | number)[] = [
        ...(stretches.main && covers(stretches.main.stops) ? ['main' as const] : []),
        ...stretches.tails.flatMap((t, i) => (covers(t.stops) ? [i] : [])),
      ];
      // CIV-3802: a named row stands for its own section only, so another row's section never reads as run by others (#1823)
      // and the main row reads its own stretch.
      if (endSlot) { p.stretchCovers = [endSlot.role === 'main' ? 'main' : endSlot.index]; p.stretchNamedRow = true; }
      else if (coversAll.length > 0) p.stretchCovers = coversAll;
      else delete p.stretchCovers;
      if (!endSlot) delete p.stretchNamedRow;
    }
    p.stretchMeta = featureStretchMeta(stretches, p.stretchRole as 'main' | 'tail' | 'variant' | undefined, p.stretchIndex as number | undefined, rowsOf);
    // CIV-1959 B3 (ATLAS_BRANCH_READINGS=1, off by default): the direction's pieces and what each shows per period. A new field
    // only; nothing above or below changes with it set.
    if (branchReadings) {
      if (!pieceReadingsByKey.has(key)) pieceReadingsByKey.set(key, directionPieceReadings(stretches, (st, k) => stretchFilterValue(stretchPeriodsOf(st)[k])));
      const readings = pieceReadingsByKey.get(key);
      if (readings) {
        p.pieceReadings = pieceReadingsForFeature(readings, stretches, p.stretchRole as 'main' | 'tail' | 'variant' | undefined, p.stretchIndex as number | undefined);
        (readingFeatures.get(key) ?? readingFeatures.set(key, []).get(key)!).push(feature);
        if (p.stretchRole === 'tail' && p.stretchIndex != null) (namedTails.get(key) ?? namedTails.set(key, new Set()).get(key)!).add(p.stretchIndex as number);
      }
    }
    // CIV-995 (b): the periods in which every one of the row's own trips is counted at its stretch's reference stop, from
    // the trip ids (not counts). Only there may the card read the stretch's values for the row; elsewhere, its own trips.
    const ownSlot = p.stretchRole === 'main' ? stretches.main : p.stretchRole === 'tail' ? stretches.tails[p.stretchIndex as number] : null;
    // CIV-3802: a named row stands for its section by the setting, so it reads the section's figure in every period the
    // section publishes one (its own trips are not checked against the section's, as the section is defined by them).
    const rowPeriods = ownSlot && endSectionKeys?.has(key) && endSectionSlot(stretches, travelOrderOf(feature, stopsOf))
      ? PERIOD_KEYS.filter(k => rowsOf(ownSlot).cadence[k] != null)
      : ownSlot ? stretchRowPeriods(ownSlot, rowTripsOf(feature)) : [];
    if (rowPeriods.length > 0) p.stretchRowPeriods = rowPeriods;
    else delete p.stretchRowPeriods;
    // CIV-3748 (shadow, no reader): the row's own trips judged by the selector's own tests, per period.
    const rowSteady = rowSteadyByPeriod(rowTripsOf(feature));
    if (rowSteady && Object.keys(rowSteady).length > 0) p.rowSteadyByPeriod = rowSteady;
    else delete p.rowSteadyByPeriod;
    // CIV-1588 (#728 follow-up): a variant (short turn) whose own trips all run the main stretch in a period reads the
    // main stretch's steadiness there, not its own far-terminal flag. No new threshold: the main stretch's own verdict.
    const mainPeriods = p.stretchRole === 'variant' && stretches.main ? stretchRowPeriods(stretches.main, rowTripsOf(feature)) : [];
    if (mainPeriods.length > 0) {
      const consistent = rowsOf(stretches.main!).consistent;
      p.stretchMainConsistent = Object.fromEntries(mainPeriods.map(k => [k, consistent.includes(k)]));
    } else delete p.stretchMainConsistent;
  }
  // CIV-1959 #1636 (ATLAS_BRANCH_READINGS=1): each branch piece no feature stands for gets its name (nameUnnamedPiece) on its entry, on every
  // feature of the direction, where the card finds it. Nothing runs, and nothing is written, with the switch off.
  if (branchReadings) {
    for (const [key, fs] of readingFeatures) {
      const stretches = byKey.get(key);
      if (!stretches) continue;
      const named = namedTails.get(key) ?? new Set<number>();
      const own = fs.map(f => ({ headsign: String(f.properties.headsign ?? ''), stopOrder: ((f.properties.stopOrder as string[] | undefined) ?? []) }));
      stretches.tails.forEach((tail, index) => {
        if (named.has(index)) return;
        const result = nameUnnamedPiece(tail.stops, tail.position, stretches.main?.stops ?? null, own, stopNameOf);
        // Read where most of its trips pass, not at the middle of a stretch only some of them run (see busiestStop); only where that stop has more trips than the reference stop.
        const tripsAt = (stop: string) => stretches.timesAtStop?.(stop).tripCount ?? 0;
        const busiest = stretches.timesAtStop ? busiestStop(tail.stops, tripsAt, tail.refStop) : tail.refStop;
        const best = tripsAt(busiest) > tripsAt(tail.refStop) ? busiest : tail.refStop;
        onUnnamedPiece?.({ key, index, stops: tail.stops.length, first: tail.stops[0], last: tail.stops[tail.stops.length - 1], tailStops: tail.stops, refTrips: tripsAt(tail.refStop), busiest: best, busiestTrips: tripsAt(best), ref: tail.refStop, ...result });
        if (!('to' in result || 'from' in result)) return;
        const alt = best !== tail.refStop ? { ...tail, refStop: best, ...stretches.timesAtStop!(best) } : null;
        const altPeriods = alt ? piecePeriodTreatments(alt, (st, k) => stretchFilterValue(stretchPeriodsOf(st)[k])) : null;
        for (const f of fs) {
          const readings = f.properties.pieceReadings as { pieces: Array<{ kind: string; index: number; to?: string; from?: string; refStop?: string; periods?: object }> } | undefined;
          const entry = readings?.pieces.find(piece => piece.kind === 'branch' && piece.index === index);
          if (!entry) continue;
          Object.assign(entry, 'to' in result ? { to: result.to } : { from: result.from });
          if (altPeriods && Object.keys(altPeriods).length > 0) Object.assign(entry, { refStop: best, periods: altPeriods });
        }
      });
    }
  }
  // The filter fields sit on every feature of a route-day or on none (no mixing with today's pools).
  const complete = new Map<string, boolean>();
  const anyStretch = new Set<string>();
  for (const feature of features) {
    const slot = slotOf(feature);
    if (!slot) continue;
    const routeKey = `${slot.group}::${slot.day}`;
    complete.set(routeKey, (complete.get(routeKey) ?? true) && feature.properties.routeFilterHeadwayByPeriod !== undefined);
    if (feature.properties.routeFilterHeadwayByPeriod !== undefined) anyStretch.add(routeKey);
  }
  for (const feature of features) {
    const slot = slotOf(feature);
    const routeKey = slot ? `${slot.group}::${slot.day}` : null;
    // CIV-3748 (shadow, no reader): why a route-day has no stretch figure.
    if (routeKey && !complete.get(routeKey)) feature.properties.routeNoFigureReason = anyStretch.has(routeKey) ? 'directionWithoutStretch' : 'noStretch';
    else delete feature.properties.routeNoFigureReason;
    if (routeKey && complete.get(routeKey)) continue;
    delete feature.properties.routeFilterHeadwayByPeriod;
    delete feature.properties.routeRunsByPeriod;
    delete feature.properties.directionFilterHeadwayByPeriod;
    delete feature.properties.routeAllDayHeadway;
    delete feature.properties.routeMiddayCap;
    delete feature.properties.routeTrunkHeadwayByPeriod;
    delete feature.properties.trunkStopMask;
  }
}
