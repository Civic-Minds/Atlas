/**
 * Shared processing core: GTFS zip buffer → GeoJSON string + computed center.
 * Used by process-gtfs.ts (local zip) and refresh.ts (downloaded feeds).
 */
import { branchEndOverride, type BranchEndOverride } from './branchEnds.js';
import { pipelineRunDateYmd } from './pipelineTimeZone.js';
import { boardableDrawnStops, drawnStopsBeforeTerminal, stopReading } from './drawnStops.js';
import { parseGtfsZip } from './parseGtfs.js';
import { computeRunningTimes, runningTimePatternsJson, runningTimesJson, type RunningTimePatterns } from './runningTime.js';
import { pickRepresentativeWeekday, ROUTE_FULL_WEEK_MIN_WEEKDAYS } from './representativeWeekday.js';
import { weekdayNoTripPeriods, type NoTripPeriodsByRoute } from './noTripPeriods.js';
import type { GtfsData, AnalysisResult, RawRouteDepartures } from '../types/gtfs.js';
import { computeRawDepartures, findBlockOnlyTripIds } from './transit-phase1.js';
import { applyAnalysisCriteria, BURST_MAX_SPAN_MINUTES, determineTierWithEdgeGapAllowance, previousNightTailDays } from './transit-phase2.js';
import { calculateCorridors } from './transit-logic.js';
import { detectReferenceDate, getActiveServiceIds } from './transit-calendar.js';
import { calendarFromNextServiceDates } from './serviceDates.js';
import { readWeekOf } from './readWeek.js';
import { prefixGtfsIds } from './supplementalIds.js';
import { directionSplitsOf, mergeDirectionSplitRoutes, type DirectionSplit } from './directionSplitRoutes.js';
import { bookingRequiredRouteIds } from './bookedRoutes.js';
import { DEFAULT_CRITERIA } from './defaults.js';
import { MIN_SCHEDULE_DEPARTURES, TIER_MAXES } from '../shared/rules/frequency.js';
import { normalizeGtfs, type GtfsPreprocess, type GtfsPreprocessSetting, type GtfsTransformOptions } from './preprocess/run.js';
import { clearLoneOriginRows, convergingOriginKeys, convergingOriginShapeKeys, stampOriginRowOwnTrips, labelConvergingOrigins, originLabelOf, type ConvergingOriginRow } from './convergingOrigins.js';
import { validateGtfs, type ValidationReport } from './validation.js';
import { resolveDisplayHeadsign } from '../shared/headsignDisplay.js';
import { routeGroupKey } from '../shared/routeGroupKey.js';
import { LIVE_POLLING_ROUTES } from '../shared/livePollingConfig.js';
import { PERIOD_KEYS, PERIOD_MINUTES as PERIODS, periodKeyForHour, MINUTES_PER_DAY, SPARKLINE_HOURS, SPARKLINE_START_HOUR, type PeriodKey, type HeadwayByPeriod, type HeadwayByPeriodMaxGap, type HeadwayByPeriodSustained } from '../shared/config.js';
import { ROUTE_ARTIFACT_SCHEMA_VERSION } from '../shared/artifactSchema.js';
import { DAY_TYPES, WEEKDAYS, type DayName, type DayType } from '../types/gtfs.js';
import { ALL_DAYS } from '../shared/dayTypes.js';
import { buildStopRoutePeriodBits } from './stopRoutePeriods.js';
import { expandFrequencyWindow, expandTripFrequencyWindows, isSingleTripFrequencyWindow, parseFrequencyWindow, SINGLE_TRIP_WINDOW_MAX_DEPARTURES, SINGLE_TRIP_WINDOW_SPAN_TOLERANCE_MIN, t2m, type FrequencyWindow } from './transit-utils.js';
import { computeHourHeadways, computeHourMaxGaps, computeHourDepartureCounts, withNextMorning, runsBeforeNightMidpoint, countDayDepartures, computeDepartureSpan, computeTripStartFirst, computeTripStartLast, departureBoundsInHour, type DepartureSpan, hasDepartureInClockHour, computePeriodHeadways, computePeriodHeadwayRanges, computePeriodMaxGaps, computePeriodSustained, computeResearchFrequentService, forCrossMidnightWindow, HEADLINE_MIN_DEPARTURES, HEADLINE_WINDOWS, headlineWindowValue, headsignOverlapMinHeadway, headwayToTier, headwayToTierOn, isSparseOvernightWindow, isThinAllDayTerminalSample, isUnevenTwoGapMiddayTerminalSample, medianHeadwayInWindow, MIN_ALL_DAY_TERMINAL_DEPARTURES, nightServiceDepartureTimes, periodHeadwayInWindow, sparseOvernightHeadway, resolveTerminalPeriodHeadway, sustainedMedianHeadwayInWindow, TIER_RANK, keepingStartUpTrips } from './headway-utils.js';
import { computeRouteBaseFares, detectBusSubType } from './route-metadata.js';
import { buildStopsMeta } from './stopsMeta.js';
import { buildTimetable } from './timetable.js';
import { watchedSpeedLegs } from './watchedTripFlags.js';
import { haversineDistance } from './utils.js';
import { clipLineBetweenPositions, clipLineBetweenStops, projectStopsOntoShape, simplifyLine } from './geometry.js';
import { computeLivePollingOffsets, computeLiveTripStopTimes } from './live-polling-offsets.js';
import { annotateShortTurnVariants, buildShapeSelectionContext, joinsAsLeg } from './shape-selection.js';
import { stampWorstDirectionHeadways, stampRouteIrregularDirection } from './worst-direction.js';
import type { GeoJsonFeature, StopEntry } from './geojson-types.js';
import { assessFeedQuality, type FeedQuality } from '../shared/feedQuality.js';
import { calendarWithTrips, latestAdvertisedServiceDate } from './feedFreshness.js';
import { recordedFeedExpiry } from './refreshMeta.js';
import { routeDataQualityWarningForShape } from './routeDataQuality.js';
import { deriveRouteBranch } from '../shared/routeBranch.js';
import { headsignBranchCode } from '../shared/branchCode.js';
import { isRailRoute } from './routeMode.js';
import { computePeriodCoverageHeadways, departuresInWindow, periodMedianHeadway } from './headway-utils.js';
import { isNightRouteDirection, nextServiceDay, nightStartsBeforeWindow, overnightPeriodValues, overnightWindowTimes } from './overnightTerminal.js';
import { makeShapeCoverChecker } from './shapeCoverage.js';
import { annotateSharedStretches, contiguousSharedRuns, isPoolablePattern, READ_ONLY_POOL_STOP_FIELDS, readsPoolReadOnly } from './sharedStretch.js';
import { boardsAt, isThinPool } from './stopEligibility.js';
import { platformsAsStation, remapWith } from './platformAsStation.js';
import { noOwnServicePeriods } from './noOwnService.js';
import { endedServiceByRoute, laterServiceByRoute } from './seasonalPause.js';
import { nearDuplicateTripIds } from './nearDuplicateTrips.js';
import { dropNoLocationStopTimes } from './noLocationStops.js';
import { decideDedupe, runsInDay, type DedupePattern } from './featureDedupe.js';
import { decideHeadline, decidePeriod, liftTierOnDestinationPool, OVERSTATED_HEADLINE_MARGIN, pooledDaytimeWindow, pooledMiddayWorstWait, pooledStepOneHeadway, settleTier, terminalReading, type PeriodValue } from './routeGrading.js';
import type { SharedStretchPattern } from './sharedStretch.js';
import { applyBranchReadCorrections, correctionsFor, type BranchReadCorrection } from './branchReadCorrections.js';
import { endTailKeys, type EndTailRow } from './endTailRows.js';
import { mainStretchRuleFor, type MainStretchByVisits } from './mainStretchByVisits.js';
import { endSectionKeys, type EndSectionRow } from './endSectionRows.js';
import { periodEdge, periodOneGap } from './periodEdges.js';
import { ownEdgesAtStop, directionStretches, gatedRiderWait, nightOnlyTrips, nightServicePasses, periodSustainedMid, NIGHT_HANDOVER_MAX_WAIT_MIN, NIGHT_ONLY_MAX_DAY_DEPARTURES, NIGHT_ONLY_DAY_START_MIN, NIGHT_ONLY_DAY_END_MIN, NIGHT_HANDOVER_RADIUS_M, type NightHandover, type NextMorning, rollupDirection, runsAcrossNightMidpoint, runsThroughPeriod, stampStretchShadow, type DirectionStretches, type TripVisit } from './tripSets.js';
import { buildPooledStopMap, pooledHeadwayInWindow, pooledReadingInWindow, type StopSharers } from './stopPools.js';
import { periodFilterValue } from '../shared/periodEligibility.js';
import { rowStretch } from '../shared/measuringStop.js';
import { branchReadingsFromEnv, headlineFromTrunkFromEnv, patternPools, pieceReadingFromEnv, pieceReadingOverlay, readFeaturePieces } from './pieces.js';
import { NIGHT_GRADES, type NightServiceFrequency } from '../shared/nightService.js';
import { runNow } from '../shared/runClock.js';
import { WEEKDAY_CALENDAR_FIELDS } from '../shared/rules/days.js';
import { totalDepartures } from '../shared/combinedService.js';

export type { GtfsPreprocess, GtfsPreprocessSetting };
export type { HeadwayByPeriod };
export type HeadwayByHour = Partial<Record<number, number | null>>;
export type { GeoJsonFeature, StopEntry };

/**
 * CIV-1305: a stop point's parent station, exactly as stops.txt gives it: parentStation (the
 * parent_station id) and parentStationName (that parent's stop_name, left out when the parent is not in
 * stops.txt). Nothing for a stop with no parent_station, or for a parent itself (location_type 1).
 * The client decides which parents are stations; no rule here.
 */
export function parentStationProps(
  stop: { parent_station?: string | null; location_type?: string | null },
  stopNameById: ReadonlyMap<string, string | undefined>,
): { parentStation?: string; parentStationName?: string } {
  const parent = stop.parent_station;
  if (!parent || stop.location_type === '1') return {};
  const name = stopNameById.get(parent);
  return name ? { parentStation: parent, parentStationName: name } : { parentStation: parent };
}

/**
 * NRT publishes scheduled evening/night route variants separately from its daytime routes.
 * Those variants are valid scheduled service, but their shorter operating window previously
 * made phase 2 classify them as span/limited service. Keep their period-specific headways while
 * giving them the normal frequency tier used by the map and route cards.
 */
export function normalizeNrtAnalysisResult(result: AnalysisResult): AnalysisResult {
  if (result.tier !== 'span' || !Number.isFinite(result.medianHeadway) || result.medianHeadway <= 0) {
    return result;
  }
  return { ...result, tier: headwayToTier(result.medianHeadway) };
}

// The one-trip-per-window rule (#702, #706) lives in transit-utils so route-level
// (transit-phase1) and stop-level expansion share it.
export type { FrequencyWindow };

/**
 * Return offsets for the repeated departures described by one frequencies.txt row.
 *
 * Per GTFS, start_time/end_time bound when trips start, so departures are
 * generated while `generated < end`. Some exporters (TransLoc, e.g. Coast RTA)
 * instead write one row per scheduled trip: the window is exactly that trip's
 * run time and headway_secs is a meaningless value below it, so the literal
 * expansion invents a second departure just before the window ends (#702).
 * When `tripSpanMinutes` is given and the row is one scheduled trip
 * (isSingleTripFrequencyWindow in transit-utils), only that trip is returned.
 * Long windows (genuine all-day frequency blocks, even when the exporter
 * stretched stop_times to the window) still expand normally.
 */
export function expandFrequencyOffsets(
  firstTripDeparture: number,
  start: number,
  end: number,
  headwayMinutes: number,
  tripSpanMinutes?: number,
  tripFrequencyRowCount?: number,
): number[] {
  if (!Number.isFinite(firstTripDeparture)) return [];
  return expandFrequencyWindow({ start, end, headwayMinutes }, tripSpanMinutes, tripFrequencyRowCount)
    .map(generated => generated - firstTripDeparture);
}

/**
 * True when a frequencies.txt row is one scheduled trip written as a window
 * (#702, #706). Delegates to the shared rule in transit-utils
 * (isSingleTripFrequencyWindow), so the #711 timetable-repeat exemption below
 * and the expansion itself (expandFrequencyWindow) always agree on which rows
 * are single trips, including the #706 single-row layover allowance.
 */
export function isSingleTripWindow(window: FrequencyWindow, tripSpanMinutes?: number, tripFrequencyRowCount?: number): boolean {
  if (!(window.headwayMinutes > 0) || window.end <= window.start) return false;
  const departures = Math.ceil((window.end - window.start) / window.headwayMinutes);
  return isSingleTripFrequencyWindow(window.end - window.start, departures, tripSpanMinutes, tripFrequencyRowCount);
}

/**
 * TransLoc block exports write one frequency trip per vehicle block, timed
 * only at its first stop (the block's start) and last stop (the block's end),
 * with the stops between untimed: waco TL-56 05:00 ... 19:15 across 26 stops
 * with a 05:00-19:15 window every 2807 s, clemson-cat Gold 07:00 ... 18:07.
 * The last stop's time is not one run's offset, so adding each generated
 * departure to it put that stop's service 14 hours late, and since the last
 * stop is the route terminal, the route showed only evening and overnight
 * service (#722).
 *
 * Recognised by that exact signature: exactly two timed stops, the first and
 * last in stop_sequence order, matching the earliest window start and latest
 * window end, with more departures than a single-trip row (#702) has.
 */
export function isStretchedBlockTrip(
  tripStops: ReadonlyArray<{ stop_sequence?: string | number; departure_time?: string; arrival_time?: string }>,
  windows: readonly FrequencyWindow[],
): boolean {
  if (tripStops.length < 2 || windows.length === 0) return false;
  const ordered = [...tripStops].sort((a, b) => Number(a.stop_sequence) - Number(b.stop_sequence));
  const timeOf = (st: { departure_time?: string; arrival_time?: string }) => t2m(st.departure_time || st.arrival_time || '');
  const timed = ordered.filter(st => timeOf(st) !== null);
  if (timed.length !== 2 || timed[0] !== ordered[0] || timed[1] !== ordered[ordered.length - 1]) return false;
  const first = timeOf(timed[0])!;
  const last = timeOf(timed[1])!;
  const start = Math.min(...windows.map(window => window.start));
  const end = Math.max(...windows.map(window => window.end));
  const departures = windows.reduce((sum, window) => sum + (window.headwayMinutes > 0 && window.end > window.start ? Math.ceil((window.end - window.start) / window.headwayMinutes) : 0), 0);
  return departures > SINGLE_TRIP_WINDOW_MAX_DEPARTURES
    && Math.abs(first - start) <= SINGLE_TRIP_WINDOW_SPAN_TOLERANCE_MIN
    && Math.abs(last - end) <= SINGLE_TRIP_WINDOW_SPAN_TOLERANCE_MIN;
}

/**
 * Departures per frequency trip, used to pick the representative weekday. Same
 * rule as the route and stop levels: single-trip windows count once and
 * overlapping rows dedupe, so phantom departures cannot sway which weekday is
 * picked (#723). Trips with no valid window are absent.
 */
export function frequencyDepartureCounts(
  frequencies: ReadonlyArray<{ trip_id: string; start_time: string; end_time: string; headway_secs: string | number }> | undefined,
  stopTimes: ReadonlyArray<{ trip_id: string; arrival_time?: string; departure_time?: string }> | undefined,
): Map<string, number> {
  const windowsByTripId = new Map<string, FrequencyWindow[]>();
  for (const frequency of frequencies ?? []) {
    const window = parseFrequencyWindow(frequency);
    if (!window) continue;
    const rows = windowsByTripId.get(frequency.trip_id) ?? [];
    rows.push(window);
    windowsByTripId.set(frequency.trip_id, rows);
  }
  const spanBounds = new Map<string, [number, number]>();
  if (windowsByTripId.size > 0) {
    for (const st of stopTimes ?? []) {
      if (!windowsByTripId.has(st.trip_id)) continue;
      const mins = t2m(st.departure_time || st.arrival_time || '');
      if (mins === null) continue;
      const bounds = spanBounds.get(st.trip_id);
      if (!bounds) spanBounds.set(st.trip_id, [mins, mins]);
      else { bounds[0] = Math.min(bounds[0], mins); bounds[1] = Math.max(bounds[1], mins); }
    }
  }
  const counts = new Map<string, number>();
  for (const [tripId, windows] of windowsByTripId) {
    const bounds = spanBounds.get(tripId);
    const count = expandTripFrequencyWindows(windows, bounds ? bounds[1] - bounds[0] : undefined).length;
    if (count > 0) counts.set(tripId, count);
  }
  return counts;
}

/**
 * Offsets for every frequencies.txt row of one trip, with overlapping rows
 * deduplicated (#711): a departure generated by a later row inside an earlier
 * row's window is dropped, so two window sets describing the same hours (uga
 * M Milledge has 07:00-18:30 twice) do not stack. Back-to-back and
 * after-midnight rows (18:30-25:00 then 01:00-02:30) do not overlap and still
 * expand in full. Rows on different trips are not touched: two vehicles with
 * offset windows (terrebonne-parish 21) are real combined service.
 */
export function expandTripFrequencyOffsets(
  firstTripDeparture: number,
  windows: readonly FrequencyWindow[],
  tripSpanMinutes?: number,
): number[] {
  if (!Number.isFinite(firstTripDeparture)) return [];
  return expandTripFrequencyWindows(windows, tripSpanMinutes).map(generated => generated - firstTripDeparture);
}

/** Departures this close (minutes) from different template trips are one departure. */
const COINCIDENT_DEPARTURE_TOLERANCE_MIN = 1;

/**
 * Offsets kept for each template trip of one route, service, direction and
 * stop pattern, once departures that coincide with an earlier trip's are
 * dropped (#711).
 *
 * TransLoc block exports write one frequency trip per vehicle block, and a
 * block that takes over mid-day can restart on top of another block's cycle:
 * clemson-cat Gold_03 starts at 13:45, 0.7 min after Gold_01's 13:44 pass, and
 * both repeat every 1213 s, so every afternoon departure is listed twice and
 * the stop headway drops to 1. Riders see one bus, so a departure within
 * COINCIDENT_DEPARTURE_TOLERANCE_MIN of one already kept (earlier trip in file
 * order wins) is dropped. Offset vehicles (Gold_02 15 min behind Gold_01,
 * terrebonne-parish 21's 7 min) are real extra service and stay.
 */
export function dropCoincidentTemplateDepartures(
  templates: ReadonlyArray<{ first: number; offsets: readonly number[] }>,
): number[][] {
  const kept: number[] = [];
  return templates.map(({ first, offsets }) => {
    const own = offsets.filter(offset => !kept.some(start => Math.abs(start - (first + offset)) <= COINCIDENT_DEPARTURE_TOLERANCE_MIN));
    kept.push(...own.map(offset => first + offset));
    return own;
  });
}

/**
 * Share of a pattern's generated frequency departures that same-pattern
 * scheduled trips must account for before its templates count as a repeat of
 * the timetable.
 */
const TIMETABLE_REPEAT_MIN_SHARE = 0.5;

/**
 * Frequency windows that repeat a timetable the feed also lists as ordinary
 * trips, so their generated departures must not be added again (#711).
 *
 * uga writes a 00:00 template with frequency windows next to the full
 * timetable for the same route and stop pattern (M Milledge: 37 same-pattern
 * scheduled trips plus a template that expands to about 33 more), so counting
 * both stacks every departure. `templates` and `scheduledStartMinutes` must be
 * for one route, service, direction and stop pattern.
 *
 * Two tests, both needed:
 * - Pattern level: same-pattern scheduled starts inside the template windows
 *   must reach half of the departures the templates generate. A few scheduled
 *   extras inside a genuine frequency block (terrebonne-parish 21: 1 start in
 *   a 2-departure window, ~40 generated overall) leave every window expanded.
 * - Window level: only windows that contain at least one same-pattern
 *   scheduled start are dropped. A window the timetable never reaches (say an
 *   evening-only frequency block after a daytime timetable) keeps its service.
 *
 * Window density alone cannot replace the pattern test: uga L's morning
 * windows hold 0.33 scheduled starts per generated departure, below
 * terrebonne's 0.5, yet they repeat the timetable.
 */
export function windowsRepeatedByTimetable(
  templates: ReadonlyArray<{ windows: readonly FrequencyWindow[]; departures: number }>,
  scheduledStartMinutes: readonly number[],
): Set<FrequencyWindow> {
  const repeated = new Set<FrequencyWindow>();
  const generated = totalDepartures(templates.map(template => template.departures));
  if (generated === 0 || scheduledStartMinutes.length === 0) return repeated;
  const inWindow = (minute: number, window: FrequencyWindow) => minute >= window.start && minute < window.end;
  const inside = scheduledStartMinutes.filter(minute =>
    templates.some(template => template.windows.some(window => inWindow(minute, window)))).length;
  if (inside < generated * TIMETABLE_REPEAT_MIN_SHARE) return repeated;
  for (const template of templates) {
    for (const window of template.windows) {
      if (scheduledStartMinutes.some(minute => inWindow(minute, window))) repeated.add(window);
    }
  }
  return repeated;
}

const CHAINED_TRIP_MAX_LAYOVER_MIN = 10;

/**
 * Stop times where a bus ends one trip and the same block continues from that stop on the next
 * trip of the same service, route and direction within 10 minutes (#341). Keyed
 * trip|stop|stop_sequence of the ending trip's last stop; the value says whether the continuing
 * trip keeps the headsign. Trips without a block_id, hand-overs between different blocks, and
 * layovers over 10 minutes are not chained.
 */
export function findChainedTripEnds(
  trips: ReadonlyArray<{ trip_id: string; route_id: string; service_id: string; block_id?: string; direction_id?: string; trip_headsign?: string }>,
  stopTimesByTripId: ReadonlyMap<string, ReadonlyArray<{ stop_id: string; stop_sequence: string | number; arrival_time?: string; departure_time?: string }> | undefined>,
  firstDepartureByTripId: ReadonlyMap<string, number>,
): Map<string, boolean> {
  const chained = new Map<string, boolean>();
  const tripsByBlock = new Map<string, Array<(typeof trips)[number]>>();
  for (const trip of trips) {
    const block = trip.block_id?.trim();
    if (!block || !firstDepartureByTripId.has(trip.trip_id)) continue;
    const key = `${block}::${trip.service_id}`;
    const list = tripsByBlock.get(key) ?? [];
    list.push(trip);
    tripsByBlock.set(key, list);
  }
  const endpoints = (tripId: string) => {
    const ordered = [...(stopTimesByTripId.get(tripId) ?? [])]
      .sort((a, b) => Number(a.stop_sequence) - Number(b.stop_sequence));
    return { first: ordered[0], last: ordered[ordered.length - 1] };
  };
  for (const list of tripsByBlock.values()) {
    if (list.length < 2) continue;
    list.sort((a, b) => firstDepartureByTripId.get(a.trip_id)! - firstDepartureByTripId.get(b.trip_id)!);
    for (let i = 0; i + 1 < list.length; i++) {
      const ending = list[i], next = list[i + 1];
      if (ending.route_id !== next.route_id || (ending.direction_id ?? '') !== (next.direction_id ?? '')) continue;
      const a = endpoints(ending.trip_id).last, b = endpoints(next.trip_id).first;
      if (!a || !b || a.stop_id !== b.stop_id) continue;
      const arrive = t2m(a.arrival_time || a.departure_time || ''), leave = t2m(b.departure_time || b.arrival_time || '');
      if (arrive === null || leave === null || leave < arrive || leave - arrive > CHAINED_TRIP_MAX_LAYOVER_MIN) continue;
      chained.set(`${ending.trip_id}|${a.stop_id}|${a.stop_sequence}`,
        (ending.trip_headsign ?? '').trim() === (next.trip_headsign ?? '').trim());
    }
  }
  return chained;
}

/**
 * A trip's stop_times in stop_sequence order, keeping only its first visit to
 * each stop. Loop and out-and-back trips pass the same stop twice; counting both
 * visits interleaves two departures per trip and halves the headway (#712,
 * same rule as the stop_times pass, AI-121).
 */
// Sorted by stop_sequence here, while the stop_times pass walks file order.
// GTFS does not require stop_times.txt to be sorted, so stop_sequence is the
// correct order; the stop_times pass is shared by every agency and is left as
// it is (feeds in practice write each trip in sequence order, so the two agree).
export function firstVisitStopTimes<T extends { stop_id: string; stop_sequence?: string | number }>(tripStops: readonly T[]): T[] {
  const ordered = [...tripStops].sort((a, b) => Number(a.stop_sequence) - Number(b.stop_sequence));
  const seen = new Set<string>();
  const out: T[] = [];
  for (const st of ordered) {
    if (seen.has(st.stop_id)) continue;
    seen.add(st.stop_id);
    out.push(st);
  }
  return out;
}

/** A trip runs a drawn line when it serves at least two thirds of the line's stops (the branch pool's test). */
export function servesMostOfLine(servedStops: number, lineStops: number): boolean {
  return servedStops * 3 >= lineStops * 2;
}

/**
 * CIV-2233 (#1776; Ryan, 2026-11-26, option 1: "Count every trip of the row, wherever it ends"): a row's trip count
 * is read at its end stop, so a trip that ends without reaching it was counted nowhere (RTD FreeRide toward Union
 * Station: 41 of 296 weekday trips end at Union Station Loop). Per row of one route, direction and day, how many trips
 * reach no row's end stop but run most of that row's line; each such trip goes to the one row it covers best (ties:
 * the first). A trip that reaches any row's end stop is already in that row's count and is left alone, which keeps
 * the CIV-1069 rule that a row never takes another pattern's trips. `trips` holds each trip's stops (with parents).
 */
export function offEndTripsPerRow(rowStops: ReadonlyArray<readonly string[]>, trips: Iterable<ReadonlySet<string>>): number[] {
  const added = rowStops.map(() => 0);
  const lines = rowStops.map(order => [...new Set(order)]);
  const ends = new Set(rowStops.filter(order => order.length > 0).map(order => order[order.length - 1]));
  for (const served of trips) {
    if ([...ends].some(id => served.has(id))) continue;
    let best = -1;
    let bestShare = 0;
    lines.forEach((line, i) => {
      if (line.length === 0) return;
      const hit = line.filter(id => served.has(id)).length;
      const share = hit / line.length;
      if (servesMostOfLine(hit, line.length) && share > bestShare) { best = i; bestShare = share; }
    });
    if (best >= 0) added[best] += 1;
  }
  return added;
}

/**
 * CIV-3154 (#1929), under CIV-2233's rule (Ryan, 2026-11-26: "Count every trip of the row, wherever it ends"): when a
 * route, direction and day has only one row, every trip of the group with the row's headsign that runs most of that
 * row's line is the row's own (a trip under another headsign is left out, as it may be a pattern Atlas doesn't draw), so its trip count is never lower than the number of those trips (distinct start times, as countDayDepartures
 * reads distinct times). The end-stop list the count reads drops trips that skip stops near the end (Danville VA North
 * Main: 7 of 17 weekday loops skip Squire Armory and Social Security, so the row read 11). Only the count: the hour
 * counts, span and every frequency value keep reading the end stop. Rows that share a group are left alone, since a
 * trip there may belong to a sibling (CIV-1069). `trips` holds each trip's stops (with parents) and its first time.
 */
export function loneRowTripCount(rowStops: readonly string[], trips: Iterable<{ served: ReadonlySet<string>; start: number }>): number {
  const line = [...new Set(rowStops)];
  if (line.length === 0) return 0;
  const starts = new Set<number>();
  for (const { served, start } of trips) {
    if (servesMostOfLine(line.filter(id => served.has(id)).length, line.length)) starts.add(start);
  }
  return starts.size;
}

/**
 * Use all departures for the feature's destination at its terminal stop.
 * Different shapes can add or omit an intermediate stop while still providing
 * the same terminal service; using only one shape creates false gaps there.
 */
export function selectTerminalDepartureTimes(
  shapeTimes: number[] | undefined,
  headsignTimes: number[] | undefined,
): number[] | undefined {
  return headsignTimes ?? shapeTimes;
}

/**
 * Headline and tier read from a branch-scoped terminal sample (the headsign's departures at the
 * terminal) for a feature drawn on a thin shape that won feature dedupe. Null unless the sample
 * has daytime service of its own (midday or PM peak), so a night route's early-morning trips never
 * become its headline (ttc 329 and 334 Sunday). The headline is the sustained 6-22h median; the
 * tier runs phase 2's own tier rule on the sample's day window. Phase 2 graded only the thin
 * shape's trips (capmetro 2: four trips per shape, an 80-minute hole, "infrequent" under a
 * 16-minute headline).
 */
/** The Step 1 headline window (midday, then PM peak, then a sustained 6-22h value) read as the
 * typical wait on the headsign's pooled departures at the terminal, or null (#772). */
function pooledTerminalHeadway(times: readonly number[] | undefined): number | null {
  if (!times || times.length === 0) return null;
  const sorted = [...times].sort((a, b) => a - b);
  return headlineWindowValue(sorted, { typical: true });
}

export function scopedTerminalHeadline(
  times: readonly number[] | undefined,
  day: DayType,
  routeType: string,
): { headway: number; tier: string | null } | null {
  // Unique times: phase 1 drops duplicate departures, and a zero-minute gap would loosen the
  // every-gap allowance (wsf 73 Bainbridge: 161 trips, 23 distinct times).
  const sorted = [...new Set(times ?? [])].sort((a, b) => a - b);
  const hasDaytime = headlineWindowValue(sorted, { allDay: false }) != null;
  if (!hasDaytime) return null;
  // The sample must be all-day service, not a burst of its own (cta 82 Homan & Congress: three
  // PM short turns minutes apart would read 8): at least four departures over 6-22h, spread
  // over more than phase 2's burst span.
  const daytime = sorted.filter(t => t >= HEADLINE_WINDOWS.allDay.start && t <= HEADLINE_WINDOWS.allDay.end);
  if (new Set(daytime).size < MIN_ALL_DAY_TERMINAL_DEPARTURES
    || daytime[daytime.length - 1] - daytime[0] <= BURST_MAX_SPAN_MINUTES) return null;
  const headway = sustainedMedianHeadwayInWindow(sorted, HEADLINE_WINDOWS.allDay.start, HEADLINE_WINDOWS.allDay.end, HEADLINE_MIN_DEPARTURES, undefined, true);
  if (headway == null) return null;
  const dayConfig = DEFAULT_CRITERIA.dayTypes[day];
  if (!dayConfig) return { headway, tier: null };
  const { start, end } = dayConfig.timeWindow;
  const windowed = sorted.filter(t => t >= start && t <= end);
  if (windowed.length < MIN_SCHEDULE_DEPARTURES) return { headway, tier: null };
  const gaps = windowed.slice(1).map((t, i) => t - windowed[i]);
  const determined = determineTierWithEdgeGapAllowance(
    gaps,
    windowed.length,
    windowed[windowed.length - 1] - windowed[0],
    dayConfig.tiers,
    DEFAULT_CRITERIA.graceMinutes,
    DEFAULT_CRITERIA.maxGraceViolations,
    DEFAULT_CRITERIA.gracePercent,
    DEFAULT_CRITERIA.violationPercent,
    {
      rawDepartureTimes: sorted,
      analysisTimes: windowed,
      day: (day === 'Weekday' ? 'Wednesday' : day) as DayName,
      routeType,
    },
    DEFAULT_CRITERIA.violationPercentByTier,
  );
  return { headway, tier: determined === 'span' ? 'infrequent' : determined };
}

export { selectPeriodCoverageHeadway } from './routeGrading.js';

/**
 * CIV-1331 review: rows without stretch data are graded one by one (hasNightServiceAtShapeEndpoints); a route runs
 * through the night only when every direction does (the settled rule: never one direction alone). A row keeps a
 * night grade only when every direction of its route that day has a row passing it. Runs before any surface reads the
 * row flags (the map overlay, the Night Service index and list, nightRoutesInView); stretch rows are graded again
 * later from the route's own every-direction verdict.
 */
export function combineRowNightDirections(rows: ReadonlyArray<{ routeDay: string; dirId: number | string; props: Record<string, unknown> }>): void {
  type Grade = `${NightServiceFrequency}`;
  const grades = NIGHT_GRADES.map(String) as Grade[];
  const byRouteDay = new Map<string, Map<number | string, Record<Grade, boolean>>>();
  for (const { routeDay, dirId, props } of rows) {
    let dirs = byRouteDay.get(routeDay);
    if (!dirs) { dirs = new Map(); byRouteDay.set(routeDay, dirs); }
    const prev = dirs.get(dirId) ?? (Object.fromEntries(grades.map(g => [g, false])) as Record<Grade, boolean>);
    dirs.set(dirId, Object.fromEntries(grades.map(g => [g, prev[g] || props[`nightService${g}`] === true])) as Record<Grade, boolean>);
  }
  for (const { routeDay, props } of rows) {
    const dirs = [...byRouteDay.get(routeDay)!.values()];
    for (const g of grades) if (props[`nightService${g}`] === true && !dirs.every(d => d[g])) props[`nightService${g}`] = false;
    props.nightService = props.nightService60;
  }
}

/**
 * Evaluate route-level Night Service from either end of a shape, for rows without stretch data. CIV-1331: it reads
 * the stretches' own decider (tripSets nightServicePasses), so both paths apply the same rules: 2-5 AM, gaps at most
 * the grade (30, 60, or 90 for the Night Service page only), an hour's edge for day service, and the night-only start exemption.
 */
export function hasNightServiceAtShapeEndpoints(
  endpointStopIds: readonly (string | undefined)[],
  routeDepartures: ReadonlyMap<string, number[]>,
  overnightOnlyDepartures: ReadonlyMap<string, number[]> = new Map(),
  maxGapMinutes: number = 60,
  /** CIV-1332: the handover check at a stop (tripSets NightHandover); without it a night-only route's end wait counts. */
  handoverAt?: (stopId: string) => NightHandover | undefined,
  /** CIV-1384: the mornings after the day's evening at the stop (tripSets nightServicePasses nextDays). */
  nextAt?: (stopId: string) => ReadonlyArray<NextMorning>,
): boolean {
  return [...new Set(endpointStopIds.filter((id): id is string => id != null))].some(stopId => {
    const departures = routeDepartures.get(stopId);
    if (!departures) return false;
    return nightServicePasses(departures, nightServiceDepartureTimes(departures, overnightOnlyDepartures.get(stopId) ?? []), maxGapMinutes, handoverAt?.(stopId), nextAt?.(stopId)) === true;
  });
}


export interface ProcessOptions extends GtfsTransformOptions {
  slug?: string;
  /** #1292: per route and direction, the main stretch's reference stop where the middle stop is skipped by the route's own trips. */
  refStopOverrides?: Array<{ routeShortName: string; directionId: number; stopId: string }>;
  /** #1514: named route-periods whose slower branch is read by branch pooling (pipeline/branchReadCorrections.ts). */
  branchReadCorrections?: BranchReadCorrection[];
  /** CIV-3804: route-direction-days whose rows stand for the tail they end on (pipeline/endTailRows.ts). */
  endTailRows?: EndTailRow[];
  /** CIV-3808: route directions whose converging origins are judged without the stop-share floor (pipeline/convergingOrigins.ts). */
  convergingOriginRows?: ConvergingOriginRow[];
  /** CIV-3812: route-directions whose main stretch is the regular pattern with the most stop visits (pipeline/mainStretchByVisits.ts). */
  mainStretchByVisits?: MainStretchByVisits[];
  /** CIV-3802: route-direction-days whose rows each stand for the section their pattern ends on (pipeline/endSectionRows.ts). */
  endSectionRows?: EndSectionRow[];
  /** Prefix for this feed's route, trip and shape ids (a supplemental feed's `supplementalIdPrefixes` entry). */
  idPrefix?: string;
  /** CIV-1006: force a route's booking-required status by short name, over the pickup_type share rule. */
  bookingRequiredRoutes?: Record<string, boolean>;
  /** #1824: routes (short names) whose timetable runs to the second; their times keep seconds (parseGtfs.ts dropFeedSeconds). */
  secondsRoutes?: string[];
  /** #1719: hand-checked branch ends where a row's stop list stops short of its trips' real end (branchEnds.ts). */
  branchEnds?: BranchEndOverride[];
  manualBaseFare?: number;
  /**
   * When true, continue after GTFS validation errors (log only).
   * Default false: throw GtfsValidationError so process CLI fails closed.
   * Refresh catches the error and soft-skips the agency.
   */
  force?: boolean;
  /**
   * Analysis-only override used by local comparison audits. Production callers
   * omit this and continue to use the default analysis criteria.
   */
  analysisCriteriaFn?: (raw: RawRouteDepartures[]) => AnalysisResult[];
  /**
   * Explicit reference date (YYYYMMDD) in place of the detected one. Only the History v2 backfill
   * sets it (flag-gated), to re-read a feed at a normal week instead of a holiday-week date. Unset
   * everywhere else, so the picker below is unchanged.
   */
  referenceDate?: string;
  /**
   * Stage 4 of the reference-date plan (CIV-1011): read the week riders face from the run date
   * (readWeekOf / pickRiderWeek) instead of detectReferenceDate. Set by processAgencyFeeds for
   * the live map; History backfills and direct callers keep the old picker. An explicit
   * referenceDate takes precedence; the referenceDateFromRunDate and next-service-dates opt-ins
   * are ignored while it is on (CIV-1101).
   */
  riderWeek?: boolean;
  /** The anchor for riderWeek (YYYYMMDD); serviceAnchor() of the run date when unset. Tests pin it. */
  serviceAnchor?: string;
  /** When Atlas first obtained this file (YYYYMMDD), for the listing-end safeguard (findListingEnd). */
  fileDate?: string | null;
  /**
   * Agency opt-in (Clemson Area Transit, #1040): a pattern whose every trip is a block trip (only
   * first and last stop timed) gets no computed headway. See findBlockTrips in transit-phase1.ts.
   */
  skipBlockTripHeadways?: boolean;
  /** Read-only view of the phase 2 results, for tests and audits. Does not change the output. */
  onAnalysisResults?: (results: readonly AnalysisResult[]) => void;
  /** Tests only (frequency focus step 3): the stretch selector's output beside stopDepsByGroup, for the trip-membership check. */
  onStretches?: (input: { stretches: ReadonlyMap<string, DirectionStretches>; stopDepsByGroup: ReadonlyMap<string, ReadonlyMap<string, readonly number[]>> }) => void;
  /**
   * Read-only view of the feed and the service ids active on each calendar day of the read week,
   * after the near-duplicate drop, for local tools (CIV-1685 vehicles-needed script). Does not change the output.
   */
  /**
   * Reports the service days read. feedCalendar/feedCalendarDates are the feed's own calendar, before the rider week
   * replaces it, so a caller can check the read against what the feed lists (Studio's comparison, #1581).
   */
  onServiceDays?: (input: { gtfs: GtfsData; referenceDate: string; activeServiceIdsByCalendarDay: ReadonlyMap<DayName, ReadonlySet<string>>; feedCalendar?: GtfsData['calendar']; feedCalendarDates?: GtfsData['calendarDates'] }) => void;
}

/** Thrown when validateGtfs reports errors and options.force is not set. */
export class GtfsValidationError extends Error {
  readonly report: ValidationReport;
  constructor(report: ValidationReport) {
    super(`GTFS validation failed with ${report.errors} error(s)`);
    this.name = 'GtfsValidationError';
    this.report = report;
  }
}


export interface ProcessResult {
  geojson: string;
  corridorsGeojson: string; // isCorridor features only, served separately
  stopsJson: string; // JSON: Record<stopId, StopEntry> — for Corridors stop search
  tripsJson: string; // JSON: Record<tripId, {d: directionId, h: headsign|null, e?: last stop id}> for live vehicle enrichment
  stopsMetaJson: string; // JSON: StopsMetaFile — per-stop facts (routes, direction) for external consumers
  /** CIV-3205: JSON Timetable (shared/timetable.ts), the trips between stops the MCP's trip_time and combined_frequency read. Not read by the map. */
  timetableJson: string;
  featureCount: number;
  center: [number, number] | null;
  timezone: string | null;     // agency_timezone from agency.txt (IANA name, e.g. "America/Toronto"), or null if absent
  feedExpiry: string | null;   // feed_end_date from feed_info.txt, or null if absent
  /** Latest service date across feed_info, calendar.txt and added calendar_dates; uncapped. Feed with `feedExpiry` through recordedFeedExpiry() to get the value to store. */
  calendarExpiry: string | null;
  /** Latest service date from calendar.txt and added calendar_dates alone (no feed_info); can only lower the recorded expiry (#1039). */
  calendarOnlyEnd: string | null;
  /**
   * CIV-1011 safeguard: the date most routes stopped being listed with nothing replacing them
   * (findListingEnd); the map then reads the last full listed week. null otherwise, or on the old picker.
   */
  listingEnd: string | null;
  /**
   * CIV-1101 Part B: the reference date this run read (the picked week's, or the old picker's), so
   * History's sidecar records the same week the map was built from instead of picking again.
   */
  referenceDate: string;
  /** Monday of the week the new picker read; null on the old picker. */
  serviceWeekStart: string | null;
  feedVersion: string | null;  // feed_version from feed_info.txt, or null if absent
  livePollingSidecar?: Record<string, any>;
  shapeAnomalies?: import('../types/gtfs.js').ShapeAnomaly[];
  feedQuality: FeedQuality;
  /** CIV-1275: lines the feed published as one route per direction, merged here (#1285); History reads their old keys from the artifact. */
  directionSplits?: DirectionSplit[];
  /** CIV-471: route_id -> the weekday periods it runs no trip at all (noTripPeriods.ts). History writers read it; no map artifact carries it. */
  noTripPeriodsByRoute?: NoTripPeriodsByRoute;
}

/**
 * Stop order for a route with no usable shape: the stop_sequence order of the candidate trip that
 * serves the most known stops. Rows are sorted by numeric stop_sequence (file order is not
 * meaningful), unknown stops are dropped, and a stop revisited by a loop is kept at its first visit.
 */
export function representativeStopSequence(
  candidateTrips: ReadonlyArray<{ trip_id: string }>,
  stopTimesByTripId: ReadonlyMap<string, ReadonlyArray<{ stop_id: string; stop_sequence: string | number }> | undefined>,
  hasStop: (stopId: string) => boolean,
): string[] {
  let best: string[] = [];
  for (const trip of candidateTrips) {
    const tripStops = stopTimesByTripId.get(trip.trip_id) ?? [];
    if (tripStops.length <= best.length) continue;
    const sequence: string[] = [];
    const seen = new Set<string>();
    for (const stopTime of [...tripStops].sort((a, b) => Number(a.stop_sequence) - Number(b.stop_sequence))) {
      if (!hasStop(stopTime.stop_id) || seen.has(stopTime.stop_id)) continue;
      seen.add(stopTime.stop_id);
      sequence.push(stopTime.stop_id);
    }
    if (sequence.length > best.length) best = sequence;
  }
  return best;
}

/**
 * Grouping key for a GTFS route (shared routeGroupKey): its short name, or `id:<route_id>` when
 * the short name is missing, empty or whitespace-only (#717). Keys only -- displayed names keep
 * the raw short name, so a feed with no short names (clemson-cat, coast-rta) never shows ids.
 */
export function routeGroupName(route: { route_short_name?: string | null } | undefined, routeId: string): string {
  return routeGroupKey(route?.route_short_name, routeId);
}

/**
 * Number of weekdays (Mon-Fri) on which each route_id::direction has scheduled service, counted
 * across ALL of its trips, shapes and patterns (#710). A weekday counts when the direction has
 * at least two departures that day (phase 1 drops a day with fewer), from services active that
 * weekday at the reference date, or from a service whose calendar.txt row omits the weekday but
 * which calendar_dates.txt adds on that weekday at least three times within 6 weeks of the
 * reference date (and inside its calendar.txt range) (Seattle Streetcar 128666: calendar Tue+Wed, added every Mon/Thu/Fri), or
 * from a calendar.txt service whose regular weekly pattern includes the weekday (see below).
 * getActiveServiceIds does not read those additions for calendar.txt services, so without this
 * a route that runs every weekday looked like a Tue+Wed route.
 */
export function weekdayServiceDaysByRouteDir(
  gtfs: Pick<GtfsData, 'trips' | 'frequencies' | 'calendar' | 'calendarDates' | 'synthesizedDirectionRouteIds'>,
  referenceDate: string,
  activeServiceIdsByDay: ReadonlyMap<DayName, ReadonlySet<string>>,
  // Additions count only within 6 weeks of the reference date and, for a calendar.txt service,
  // inside its own date range: an addition from another season, or a few special-event dates,
  // must not make a part-week route look like full-week service (it would then show the days
  // it does run as "Weekday").
  additionRule: { windowDays: number; withinCalendarRange: boolean } = { windowDays: 42, withinCalendarRange: true },
  // route_id::dir::DayName days whose only service is the previous night's after-midnight tail
  // (previousNightTailDays, #718). They are another night's service, not that weekday's: a
  // Mon+Tue night route with 00:00-form tails must not count Wednesday as a service day.
  previousNightTails: ReadonlySet<string> = new Set(),
): Map<string, number> {
  const ymd = (date: string) => new Date(Number(date.slice(0, 4)), Number(date.slice(4, 6)) - 1, Number(date.slice(6, 8)));
  const reference = ymd(referenceDate).getTime();
  const DAY = 86400000;
  /** CIV-3680: how far each side of the reference date calendar_dates removals are counted. */
  const CALENDAR_REMOVAL_WINDOW_DAYS = 90;
  // Regular weekly pattern: a calendar.txt service whose range covers the reference date
  // runs on its flagged weekdays unless calendar_dates removes most of those dates (within
  // 90 days). A short suspension in the reference week (GCRTA Blue Line, Oct 2026: the
  // regular Mon-Fri service removed for two weeks) does not make the route a part-week route.
  const removed = new Set<string>();
  for (const cd of gtfs.calendarDates ?? []) if (cd.exception_type === '2') removed.add(`${cd.service_id}|${cd.date}`);
  const regular = new Map<string, boolean[]>();
  for (const cal of gtfs.calendar ?? []) {
    if (cal.start_date > referenceDate || cal.end_date < referenceDate) continue;
    const from = Math.max(ymd(cal.start_date).getTime(), reference - CALENDAR_REMOVAL_WINDOW_DAYS * DAY);
    const to = Math.min(ymd(cal.end_date).getTime(), reference + CALENDAR_REMOVAL_WINDOW_DAYS * DAY);
    const flags = WEEKDAY_CALENDAR_FIELDS.map((field, index) => {
      if (cal[field] !== '1') return false;
      let total = 0;
      let kept = 0;
      for (let t = from; t <= to; t += DAY) {
        const date = new Date(t);
        if (date.getDay() !== index + 1) continue;
        total += 1;
        const key = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
        if (!removed.has(`${cal.service_id}|${key}`)) kept += 1;
      }
      return total > 0 && kept * 2 > total;
    });
    regular.set(cal.service_id, flags);
  }
  const additions = new Map<string, number[]>();
  const calendarRange = new Map((gtfs.calendar ?? []).map(cal => [cal.service_id, [cal.start_date, cal.end_date] as const]));
  for (const cd of gtfs.calendarDates ?? []) {
    if (cd.exception_type !== '1') continue;
    const date = ymd(cd.date);
    if (Math.abs(date.getTime() - reference) / DAY > additionRule.windowDays) continue;
    const range = additionRule.withinCalendarRange ? calendarRange.get(cd.service_id) : undefined;
    if (range && (cd.date < range[0] || cd.date > range[1])) continue;
    const dow = date.getDay();
    if (dow === 0 || dow === 6) continue;
    const counts = additions.get(cd.service_id) ?? [0, 0, 0, 0, 0];
    counts[dow - 1] += 1;
    additions.set(cd.service_id, counts);
  }
  const departuresByTrip = new Map<string, number>();
  for (const frequency of gtfs.frequencies ?? []) {
    const start = t2m(frequency.start_time);
    const end = t2m(frequency.end_time);
    const headway = Number(frequency.headway_secs) / 60;
    if (start === null || end === null || !Number.isFinite(headway) || headway < 1 || end <= start) continue;
    departuresByTrip.set(frequency.trip_id, (departuresByTrip.get(frequency.trip_id) ?? 0) + Math.ceil((end - start) / headway));
  }
  const departures = new Map<string, number[]>();
  for (const trip of gtfs.trips ?? []) {
    const added = additions.get(trip.service_id);
    const key = `${trip.route_id}::${trip.direction_id?.trim() || '0'}`;
    WEEKDAYS.forEach((day, index) => {
      if (!activeServiceIdsByDay.get(day)?.has(trip.service_id)
        && !((added?.[index] ?? 0) >= 3)
        && !regular.get(trip.service_id)?.[index]) return;
      if (previousNightTails.has(`${key}::${day}`)) return;
      const counts = departures.get(key) ?? [0, 0, 0, 0, 0];
      counts[index] += departuresByTrip.get(trip.trip_id) ?? 1;
      departures.set(key, counts);
    });
  }
  const days = new Map([...departures].map(([key, counts]) => [key, counts.filter(count => count >= 2).length]));
  // A synthesized direction is a guess from shapes, not the feed's direction: Kalamazoo gives
  // Mon-Thu and Friday trips their own shapes, and the guess put a Friday-only shape in
  // "direction 1" of a route that runs both ways every weekday. Decide those routes as a whole.
  const synthesized = gtfs.synthesizedDirectionRouteIds;
  if (synthesized && synthesized.size > 0) {
    const routeCounts = new Map<string, number[]>();
    for (const [key, counts] of departures) {
      const routeId = key.slice(0, key.lastIndexOf('::'));
      if (!synthesized.has(routeId)) continue;
      const sum = routeCounts.get(routeId) ?? [0, 0, 0, 0, 0];
      counts.forEach((count, index) => { sum[index] += count; });
      routeCounts.set(routeId, sum);
    }
    for (const key of days.keys()) {
      const routeId = key.slice(0, key.lastIndexOf('::'));
      const sum = routeCounts.get(routeId);
      if (sum) days.set(key, sum.filter(count => count >= 2).length);
    }
  }
  return days;
}

/** Local run date as YYYYMMDD. */
/** #1877: a trip's last stop id, the stop with its highest stop_sequence; undefined for a trip with no stop times. */
export function tripLastStopId(stopTimes: ReadonlyArray<{ stop_id: string; stop_sequence: string | number }> | undefined): string | undefined {
  let last: { stop_id: string; stop_sequence: string | number } | undefined;
  for (const st of stopTimes ?? []) if (!last || Number(st.stop_sequence) > Number(last.stop_sequence)) last = st;
  return last?.stop_id || undefined;
}

function runDateYmd(): string {
  const d = runNow(); // #1523: ATLAS_RUN_AT pins it
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
}
export { MIN_THIN_REPLACING_DEPARTURES } from './featureDedupe.js';

/** #728: the destination pool at a line's terminal must have this many unique departures (and more than the drawn shape) before its every-gap grade can lift the line's tier. */
export const MIN_POOLED_TIER_DEPARTURES = 8;
/** #865: a sibling pattern's terminal this close to the drawn terminal is the same destination for the line's period values. */
export const SIBLING_TERMINAL_MAX_METERS = 250;
/** CIV-3680: a drawn pattern needs at least this many stops (a terminal and a pooled stop before it) to read a sibling's terminal. */
export const SIBLING_TERMINAL_MIN_STOPS = 3;

/**
 * A midday reading, the test behind "limited" for a variant of a line with midday service
 * elsewhere (CIV-150, decision of 2026-10-14): at least MIN_ALL_DAY_TERMINAL_DEPARTURES unique
 * departures 9-15h, spread past a burst (BURST_MAX_SPAN_MINUTES). A longer minimum span was
 * tried (half the window) and limited the patterns of lines that alternate two full-length
 * variants, each of whose own midday departures sit inside two hours while riders get the pair
 * all day (SEPTA 40 eastbound Lombard / via Pine St, CTA 26 and 20, TTC 134).
 */
export function hasMiddayReading(times: readonly number[] | undefined): boolean {
  const midday = [...new Set(times ?? [])].filter(t => t >= HEADLINE_WINDOWS.midday.start && t <= HEADLINE_WINDOWS.midday.end).sort((a, b) => a - b);
  return midday.length >= MIN_ALL_DAY_TERMINAL_DEPARTURES && midday[midday.length - 1] - midday[0] > BURST_MAX_SPAN_MINUTES;
}

/**
 * CIV-3920: a line whose stops' departures are all at night: none from 9 AM to 11 PM (the overnight floor's test), and at
 * least one from the Late period's start or before the AM peak. A peak-only express (AC Transit NX3) also has none from
 * 9 AM to 11 PM, but no night departure, so it isn't one.
 */
export function runsNightOnly(stopTimes: Iterable<readonly number[]>): boolean {
  let night = false;
  for (const times of stopTimes) {
    for (const t of times) {
      if (t >= PERIODS.midday.start && t < PERIODS.late.start) return false;
      if (t >= PERIODS.late.start || t < PERIODS.amPeak.start) night = true;
    }
  }
  return night;
}

export async function processGtfsBuffer(
  buf: Buffer,
  onStatus?: (msg: string) => void,
  options?: ProcessOptions,
): Promise<ProcessResult> {
  let gtfs = await parseGtfsZip(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, onStatus, { keepLongShapeJumps: options?.keepLongShapeJumps, skipClusteredJumpRepair: options?.skipClusteredJumpRepair, agencySlug: options?.slug, secondsRoutes: options?.secondsRoutes });
  // A supplemental feed whose ids would collide with the main feed's (NJ Transit rail): see supplementalIds.ts.
  if (options?.idPrefix) gtfs = prefixGtfsIds(gtfs, options.idPrefix);
  // CIV-3558: stop times at a stop placed at 0,0 are left out before anything reads them (headsigns from the last stop, directions, shapes, counts) (noLocationStops.ts).
  const noLocation = dropNoLocationStopTimes(gtfs, options?.stopTimeFixes);
  if (noLocation.dropped > 0) {
    onStatus?.(`Left out ${noLocation.dropped} stop time(s) at ${noLocation.stopIds.length} stop(s) placed at 0,0; ${noLocation.oneTripWindows} frequency window(s) kept at one trip (CIV-3558), ${noLocation.movedWindows} moved to the first stop left (#2140).`);
    gtfs = noLocation.gtfs;
  }
  gtfs = normalizeGtfs(gtfs, options, onStatus);

  const validation = validateGtfs(gtfs, options?.slug ?? 'feed');
  if (validation.errors > 0) {
    const errorIssues = validation.issues.filter(i => i.severity === 'error');
    onStatus?.(`Validation: ${validation.errors} error(s), ${validation.warnings} warning(s)`);
    for (const issue of errorIssues.slice(0, 12)) {
      onStatus?.(`  [${issue.code}] ${issue.file}: ${issue.message}`);
    }
    if (!options?.force) {
      throw new GtfsValidationError(validation);
    }
    onStatus?.('  continuing despite validation errors (--force)');
  } else if (validation.warnings > 0) {
    onStatus?.(`Validation: ${validation.warnings} warning(s)`);
  }

  // #1285: a line the feed splits into one route per direction (BART "Yellow-S" and "Yellow-N") is
  // one route with two directions. See directionSplitRoutes.ts.
  const directionSplit = mergeDirectionSplitRoutes(gtfs);
  if (directionSplit.merged.length > 0) {
    gtfs = directionSplit.gtfs;
    onStatus?.(`Direction-split routes merged: ${directionSplit.merged.map(m => `${m.base} (${m.keptRouteId} + ${m.mergedRouteId})`).join(', ')}`);
  }

  const routeBaseFares = computeRouteBaseFares(gtfs, options?.manualBaseFare);

  const routeById = new Map((gtfs.routes ?? []).map(r => [r.route_id, r]));

  const stopsById = new Map<string, { lat: number; lon: number }>();
  for (const stop of gtfs.stops ?? []) {
    const lat = parseFloat(stop.stop_lat);
    const lon = parseFloat(stop.stop_lon);
    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      stopsById.set(stop.stop_id, { lat, lon });
    }
  }

  // The feed's own calendar, kept for the expiry below when the week replaces the calendar.
  const feedCalendar = gtfs.calendar;
  const feedCalendarDates = gtfs.calendarDates;
  // CIV-1101: the live map reads one model, the week riders face (readWeekOf, pickRiderWeek), for
  // every agency. The run-date and next-service-dates opt-ins below are read only by the old
  // picker: History backfills and direct callers.
  const useRiderWeek = !!options?.riderWeek && !options.referenceDate;
  // Old picker, feed opt-in (an agency's nextServiceDatesFeedUrls): rolling per-day service_ids, read
  // from one typical real weekday, Saturday and Sunday after the run date. See serviceDates.ts.
  const nextServiceDates = !useRiderWeek && options?.dayTypesFromNextServiceDates
    ? calendarFromNextServiceDates(gtfs.calendar ?? [], gtfs.calendarDates ?? [], gtfs.trips ?? [], runDateYmd(), {
      skipWeekendEvents: options?.nextServiceDatesSkipWeekendEvents,
    })
    : null;
  if (nextServiceDates) {
    gtfs = { ...gtfs, calendar: nextServiceDates.calendar, calendarDates: [] };
    const { Weekday, Saturday, Sunday } = nextServiceDates.dates;
    onStatus?.(`Next service dates: Weekday ${Weekday}, Saturday ${Saturday}, Sunday ${Sunday}`);
  }
  // Stage 4 (CIV-1011): the week riders face, written back as that week's calendar so every reader
  // below (phase 1, corridors, converging origins, part-week counts) reads it.
  const riderWeek = useRiderWeek
    ? readWeekOf(gtfs, { anchor: options!.serviceAnchor, fileDate: options!.fileDate }).riderWeek
    : null;
  // CIV-1076: routes with trips in the file but none in the read week, and the date each runs again.
  const resumingRoutes = riderWeek
    ? laterServiceByRoute({
      calendar: gtfs.calendarSynthesized ? [] : gtfs.calendar ?? [],
      calendarDates: gtfs.calendarDates ?? [],
      trips: gtfs.trips ?? [],
      // A week with no service at all has no dates; its reference date stands in.
      weekDates: (d => d.length ? d : [riderWeek.referenceDate])(Object.values(riderWeek.week.dates).filter((d): d is string => !!d)),
    })
    : {};
  // CIV-3974: routes with trips in the file but none this week or later, and the calendar that served each last.
  const endedRoutes = riderWeek
    ? endedServiceByRoute({
      calendar: gtfs.calendarSynthesized ? [] : gtfs.calendar ?? [],
      calendarDates: gtfs.calendarDates ?? [],
      trips: gtfs.trips ?? [],
      weekDates: (d => d.length ? d : [riderWeek.referenceDate])(Object.values(riderWeek.week.dates).filter((d): d is string => !!d)),
      resuming: resumingRoutes,
    })
    : {};
  if (riderWeek) {
    gtfs = { ...gtfs, calendar: riderWeek.calendar, calendarDates: [] };
    const { dates } = riderWeek.week;
    onStatus?.(`Service week from ${riderWeek.week.weekStart ?? dates.Monday ?? '?'} (anchor ${riderWeek.anchor})${riderWeek.listingEnd ? `; most routes stopped being listed after ${riderWeek.listingEnd.date}` : ''}`);
  }
  const refDate = riderWeek
    ? riderWeek.referenceDate
    : nextServiceDates
    ? nextServiceDates.referenceDate
    : options?.referenceDate
    ? options.referenceDate
    : options?.referenceDateFromRunDate
    ? runDateYmd()
    : detectReferenceDate(gtfs.calendar ?? [], gtfs.calendarDates, gtfs.trips);
  // Union all 7 days, not just Monday/Saturday/Sunday — an agency whose weekday
  // service runs e.g. Tuesday-Friday only (no Monday service at all) had every
  // one of its route::dir keys silently excluded from shape selection, dropping
  // otherwise-valid phase1/phase2 results with `if (!shapeId) continue` further
  // down (Fredericksburg Regional Transit pattern).
  const activeServiceIdsByCalendarDay = new Map<DayName, Set<string>>(
    ALL_DAYS.map(day => [day, getActiveServiceIds(gtfs.calendar ?? [], gtfs.calendarDates ?? [], day, refDate)]),
  );
  // #1143: a trip copied under a second service a minute apart would double every departure; drop
  // the copy before phase 1 and the stop pass count anything (nearDuplicateTrips.ts has the rule).
  const nearDuplicates = nearDuplicateTripIds(gtfs, activeServiceIdsByCalendarDay);
  if (nearDuplicates.size > 0) {
    onStatus?.(`Dropped ${nearDuplicates.size} near-duplicate trip(s) listed under a second service (#1143).`);
    gtfs = { ...gtfs, trips: gtfs.trips.filter(t => !nearDuplicates.has(t.trip_id)), stopTimes: gtfs.stopTimes.filter(st => !nearDuplicates.has(st.trip_id)) };
  }
  // Converging origins (TTC 29 northbound) get a route variant so each origin draws its own
  // row, judged on the same active service sets the rest of the pipeline draws.
  labelConvergingOrigins(gtfs, activeServiceIdsByCalendarDay, { waiveStopShare: convergingOriginKeys(options?.convergingOriginRows) });
  options?.onServiceDays?.({ gtfs, referenceDate: refDate, activeServiceIdsByCalendarDay, feedCalendar, feedCalendarDates });
  // CIV-471: the weekday periods each route runs no trip at all, for History's "No midday buses" (noTripPeriods.ts).
  const noTripPeriodsByRoute = weekdayNoTripPeriods(gtfs, activeServiceIdsByCalendarDay);
  const activeServiceIdsByDay = new Map<DayType, Set<string>>();
  const calendarDaysForType = (dayType: DayType): DayName[] =>
    dayType === 'Weekday' ? [...WEEKDAYS] : [dayType as DayName];
  for (const dayType of DAY_TYPES) {
    activeServiceIdsByDay.set(
      dayType,
      // Spread each Set: flatMap only flattens arrays, so returning the Set itself
      // stored Set objects instead of service ids and emptied all stop data.
      new Set(calendarDaysForType(dayType).flatMap(day => [...activeServiceIdsByCalendarDay.get(day)!])),
    );
  }
  const activeForShapes = new Set<string>(ALL_DAYS.flatMap(day => [...activeServiceIdsByCalendarDay.get(day)!]));
  const shapes = buildShapeSelectionContext(gtfs, routeById, activeForShapes, activeServiceIdsByDay, options?.slug, convergingOriginShapeKeys(gtfs.routes, options?.convergingOriginRows));
  const {
    shapeById,
    headsignDisplayShape,
    headsignDisplayShapeByDay,
    routeDirToHeadsign,
    routeDirToDisplayShape,
    shapeFilterForPhase1,
    dayPickShapes,
    lastStopByTrip,
    stopNameById,
  } = shapes;

  onStatus?.('Running phase 1...');
  const raw = computeRawDepartures(gtfs, refDate, shapeFilterForPhase1, options?.slug, { skipBlockTripHeadways: options?.skipBlockTripHeadways, dayPickShapes });
  onStatus?.('Running phase 2...');
  // Same tail days phase 2 uses (#718), so the part-week decision (phase 2) and the stop-level
  // full-week check below both skip a weekday that only carries the previous night's tail.
  const weekdayServiceDays = weekdayServiceDaysByRouteDir(gtfs, refDate, activeServiceIdsByCalendarDay, undefined, previousNightTailDays(raw));
  // A burst or stray-trip pattern is demoted to irregular only when other regular shapes already
  // draw its road (#732). Unknown geometry counts as not covered, so nothing is hidden blindly.
  const isShapeCovered = makeShapeCoverChecker(shapeById);
  const analyze = options?.analysisCriteriaFn
    ?? ((input: RawRouteDepartures[]) => applyAnalysisCriteria(input, undefined, undefined, weekdayServiceDays, isShapeCovered));
  const analyzed = analyze(raw);
  options?.onAnalysisResults?.(analyzed);
  const results = analyzed.map(result =>
    options?.slug === 'niagara' ? normalizeNrtAnalysisResult(result) : result,
  );

  // Per-stop headway computation (AI-96): map serviceId → dayTypes, then tripId → groups,
  // so each service block contributes to every applicable weekday/weekend bucket.
  const serviceIdToDayTypes = new Map<string, Set<DayType>>();
  for (const dayType of DAY_TYPES) {
    for (const id of activeServiceIdsByDay.get(dayType) ?? []) {
      const types = serviceIdToDayTypes.get(id) ?? new Set<DayType>();
      types.add(dayType);
      serviceIdToDayTypes.set(id, types);
    }
  }
  // The Weekday stop maps (route/direction group, headsign and shape) each describe ONE
  // representative weekday, picked per map by the same median-count rule phase 2 uses for
  // each route-level Weekday rollup subgroup (#710). Pooling every service that runs on any
  // of Mon-Fri interleaved timetables that never run on the same day (cata-state-college
  // White Loop: Mon-Thu and Friday every 5-6 min shown as every 3) and let a service from
  // only some weekdays set the weekday value. Only days with service are candidates, so a
  // feed with no Monday service (Tue-Fri) still has weekday stop data, and a Monday holiday
  // is already swapped for a typical week by getActiveServiceIds (#658).
  type StopTripGroup = {
    routeId: string; shortName: string; dirId: string; dayType: DayType; headsign: string | null;
    /** The trip's display headsign: `headsign` without a rail origin (metricHeadsign, CIV-1152). */
    displayHeadsign: string | null;
    shapeId: string | null; serviceId: string; routeVariant: string | null;
    // Whether this trip's departures go into the group, headsign and shape maps. Always
    // true outside Weekday; for Weekday, true only when the trip runs on that map's day.
    inGroup: boolean; inHeadsign: boolean; inShape: boolean;
  };
  // TRAIN DESTINATION READING (CIV-2025, #1712; Ryan, 2026-11-22: "1", keeping this one train-only rule): a train line's
  // stop data is read by destination, every trip going to its headsign whatever its drawn shape, so short trips and
  // stopping patterns on shapes of their own count (NYC 1 from 238 St, MARC, SEPTA's Girard trolley). CIV-1152: the
  // origins of a rail direction that converge under one headsign (CTA Green's Harlem-bound trips from Ashland/63rd and
  // from Cottage Grove) each key their stop data by headsign and origin. Every other route reads its shape first.
  const railRouteIds = new Set((gtfs.routes ?? []).filter(route => isRailRoute(route, options?.slug)).map(route => route.route_id));
  // CIV-3808: a bus direction the agency names in convergingOriginRows reads each origin's own trips, as a rail line does.
  const originOwnTripDirections = convergingOriginShapeKeys(gtfs.routes, options?.convergingOriginRows);
  const metricHeadsign = (routeId: string, headsign: string | null, variant: unknown, dirId?: unknown): string | null => {
    const origin = originLabelOf(variant);
    return headsign && origin && (railRouteIds.has(routeId) || originOwnTripDirections.has(`${routeId}::${String(dirId ?? '0').trim() || '0'}`)) ? `${headsign} ${origin}` : headsign;
  };
  const featureMetricHeadsign = (feature: GeoJsonFeature): string | null =>
    metricHeadsign(feature.properties.routeId as string, feature.properties.headsign as string | null, feature.properties.routeVariant, feature.properties.directionId);
  const stopTripMeta = new Map<string, { shortName: string; dirId: string; headsign: string | null; displayHeadsign: string | null; shapeId: string | null }>();
  for (const trip of gtfs.trips ?? []) {
    if (!serviceIdToDayTypes.has(trip.service_id)) continue;
    // Use shortName as the group key so agencies with multiple route_ids per line (e.g. GO Transit
    // date-prefixed IDs like 04260626-LW / 06260926-LW) merge into one combined stop frequency group.
    const route = routeById.get(trip.route_id);
    const shortName = route?.route_short_name ?? trip.route_id;
    // An empty short name must not become one agency-wide stop group (#717).
    const groupName = routeGroupName(route, trip.route_id);
    const longName = route?.route_long_name?.trim() ?? null;
    let rawHeadsign = trip.trip_headsign?.trim() || null;
    if (!rawHeadsign) {
      const lastStopId = lastStopByTrip.get(trip.trip_id);
      if (lastStopId) rawHeadsign = stopNameById.get(lastStopId) ?? null;
    }
    const displayHeadsign = resolveDisplayHeadsign(rawHeadsign, shortName, longName);
    const headsign = metricHeadsign(trip.route_id, displayHeadsign, trip.route_variant, trip.direction_id);
    stopTripMeta.set(trip.trip_id, { shortName: groupName, dirId: String(trip.direction_id ?? '0'), headsign, displayHeadsign, shapeId: trip.shape_id || null });
  }
  const frequencyDepartureCount = frequencyDepartureCounts(gtfs.frequencies, gtfs.stopTimes);
  // Stop maps are keyed by short name + direction (plus headsign and shape), while phase 2
  // groups by route_id + direction + headsign + shape. That difference is deliberate: stop
  // maps merge route_ids that share a short name (GO date-prefixed ids), and each map picks
  // its own day so a feature whose display shape runs on fewer days keeps its own shape
  // data instead of falling back to another pattern's (cata-state-college VE Campus).
  const weekdayMapKeys = (meta: { shortName: string; dirId: string; headsign: string | null; shapeId: string | null }) => ({
    group: `${meta.shortName}::${meta.dirId}`,
    headsign: meta.headsign ? `${meta.shortName}::${meta.dirId}::${meta.headsign}` : null,
    shape: meta.shapeId,
  });
  // Departures per weekday for every Weekday map key, frequencies.txt windows expanded.
  const weekdayCounts = { group: new Map<string, number[]>(), headsign: new Map<string, number[]>(), shape: new Map<string, number[]>() };
  // Map keys fed by at least one route direction that runs on 3+ weekdays (not partial).
  const servesFullWeek = { group: new Set<string>(), headsign: new Set<string>(), shape: new Set<string>() };
  for (const trip of gtfs.trips ?? []) {
    const meta = stopTripMeta.get(trip.trip_id);
    if (!meta || !serviceIdToDayTypes.get(trip.service_id)!.has('Weekday')) continue;
    const departures = frequencyDepartureCount.get(trip.trip_id) ?? 1;
    const keys = weekdayMapKeys(meta);
    const fullWeek = (weekdayServiceDays.get(`${trip.route_id}::${trip.direction_id?.trim() || '0'}`) ?? 0) >= ROUTE_FULL_WEEK_MIN_WEEKDAYS;
    for (const kind of ['group', 'headsign', 'shape'] as const) {
      const key = keys[kind];
      if (key == null) continue;
      if (fullWeek) servesFullWeek[kind].add(key);
      const counts = weekdayCounts[kind].get(key) ?? WEEKDAYS.map(() => 0);
      WEEKDAYS.forEach((day, index) => {
        if (activeServiceIdsByCalendarDay.get(day)!.has(trip.service_id)) counts[index] += departures;
      });
      weekdayCounts[kind].set(key, counts);
    }
  }
  const representativeWeekday = { group: new Map<string, DayName>(), headsign: new Map<string, DayName>(), shape: new Map<string, DayName>() };
  for (const kind of ['group', 'headsign', 'shape'] as const) {
    for (const [key, counts] of weekdayCounts[kind]) {
      // Shared with the running time (CIV-84); see pickRepresentativeWeekday for the rule.
      const index = pickRepresentativeWeekday(counts, servesFullWeek[kind].has(key));
      if (index === null) continue;
      representativeWeekday[kind].set(key, WEEKDAYS[index]);
    }
  }
  const tripGroupByTripId = new Map<string, StopTripGroup[]>();
  // Clemson (#1040, opt-in): block trips whose pattern has no timed trip add no stop departures.
  const blockOnlyTripIds = options?.skipBlockTripHeadways ? findBlockOnlyTripIds(gtfs) : null;
  for (const trip of gtfs.trips ?? []) {
    const meta = stopTripMeta.get(trip.trip_id);
    if (!meta) continue;
    if (blockOnlyTripIds?.has(trip.trip_id)) continue;
    const keys = weekdayMapKeys(meta);
    const runsOnRepresentativeDay = (kind: 'group' | 'headsign' | 'shape'): boolean => {
      const key = keys[kind];
      const day = key == null ? undefined : representativeWeekday[kind].get(key);
      return day != null && activeServiceIdsByCalendarDay.get(day)!.has(trip.service_id);
    };
    tripGroupByTripId.set(trip.trip_id, [...serviceIdToDayTypes.get(trip.service_id)!].map(dayType => ({
        routeId: trip.route_id,
        ...meta,
        dayType,
        serviceId: trip.service_id,
        routeVariant: trip.route_variant?.trim() || null,
        inGroup: dayType !== 'Weekday' || runsOnRepresentativeDay('group'),
        inHeadsign: dayType !== 'Weekday' || runsOnRepresentativeDay('headsign'),
        inShape: dayType !== 'Weekday' || runsOnRepresentativeDay('shape'),
    })));
  }
  // Max raw stop_time minute seen anywhere for each service_id. Needed below: a service_id
  // qualifies as a genuine overnight-only block (#297; e.g. CTA Red Line's 00:10-02:45 under
  // its own dedicated service_id, day-type-pooled at the wrong end of the array, invisible to
  // the overnight window [1560,1800]) only if its OWN entire trip set sits below
  // the early-morning cutoff -- NOT merely "has no extended trips". A service_id whose early
  // trip is just that day's own normal start (e.g. CTA's daytime service_id, first trip 03:00,
  // last trip 23:52 -- no extended notation either, but clearly not overnight-only) must NOT
  // qualify, or its early trip gets nonsensically duplicated as a "next night" departure.
  // Verified against MiWay and NYCT Subway too: both have exactly one Monday-active service_id
  // covering the whole day, so neither qualifies -- their apparent tail-end gap (last trip to
  // 6am) has no other Monday service_id to borrow from, meaning the gap is genuinely absent
  // from the feed, not stranded elsewhere. Shifting would fabricate departures, not recover them.
  const serviceIdMaxMinute = new Map<string, number>();
  for (const st of gtfs.stopTimes ?? []) {
    const tripGroups = tripGroupByTripId.get(st.trip_id);
    if (!tripGroups || tripGroups.length === 0) continue;
    const timeStr = st.departure_time || st.arrival_time;
    if (!timeStr) continue;
    const mins = t2m(timeStr);
    if (mins === null) continue;
    const serviceId = tripGroups[0].serviceId;
    const prev = serviceIdMaxMinute.get(serviceId);
    if (prev === undefined || mins > prev) serviceIdMaxMinute.set(serviceId, mins);
  }
  // stopDepsByGroup["routeId::dirId::dayType"] → stopId → sorted departure minutes
  const stopDepsByGroup = new Map<string, Map<string, number[]>>();
  // CIV-226: the service patterns (shape ids) of each row's trips at each stop, by group and headsign key.
  const stopPatternsByKey = new Map<string, Map<string, Set<string>>>();
  // Headsign-scoped deps for display trunk headways (RGRTA 21/22: combined trunk deps
  // from competing branches produced misleading "every 13–30 min" ranges).
  const stopDepsByHeadsignGroup = new Map<string, Map<string, number[]>>();
  // Shape-scoped deps: some feeds (NRT 301/401) reuse one generic headsign across trips
  // on genuinely different shapes (e.g. a short direct pattern and the return leg of a
  // different, unrelated corridor that happens to also end near the same hub stop), so
  // headsign alone doesn't separate them. Keying by the feature's own display shape_id
  // catches this — two trips only pool together here if they trace the same physical path.
  const stopDepsByShapeGroup = new Map<string, Map<string, number[]>>();
  // CIV-1071: each stop list above has a departure twin: the same visits, less the stop times a rider
  // cannot board at (boardsAt). The lists above say which stops a pattern serves and feed drawing, stop
  // order and every route value; the twins feed only the stop values a feature publishes (stopHeadways,
  // stopPeriodHeadways, stopPeriodCoverageHeadways), so a drop-off-only terminal stays drawn but shows
  // no departures. departuresOf links a list to its twin.
  const departuresOf = new WeakMap<Map<string, number[]>, Map<string, number[]>>();
  const departureTwin = (maps: Map<string, Map<string, number[]>>, key: string): Map<string, number[]> => {
    let served = maps.get(key);
    if (!served) { served = new Map(); maps.set(key, served); }
    let twin = departuresOf.get(served);
    if (!twin) { twin = new Map(); departuresOf.set(served, twin); }
    return twin;
  };
  // The stops of each shape and day where a rider can board: at least one stop time whose
  // pickup_type is not 1. A stop the shape only drops off at (a layover it starts from, a
  // terminal it ends at: LA Metro 28's Division 13 layover and Century City, RFTA L's last stop)
  // has no departure a rider can take, so it gets no stop grade and never settles the tier
  // (#879). Keyed like stopDepsByShapeGroup.
  const boardableStopsByShape = new Map<string, Set<string>>();
  const markBoardable = (shKey: string, stopId: string) => {
    let set = boardableStopsByShape.get(shKey);
    if (!set) { set = new Set(); boardableStopsByShape.set(shKey, set); }
    set.add(stopId);
  };
  // Night-service-only mirrors of stopDepsByGroup/stopDepsByHeadsignGroup (#297): an early
  // (pre-6am) departure on a genuinely overnight-only service_id (see serviceIdMaxMinute above)
  // is shifted +1440 and pushed here instead, so it lands inside the overnight
  // [1560,1800] window without altering the times every other consumer (headway, tier,
  // sparkline, ...) reads from stopDepsByGroup/stopDepsByHeadsignGroup. Deliberately no
  // shape-scoped mirror -- the Step 5 terminalRawTimes fallback bottoms out at stopDepsByGroup
  // regardless, so this still covers every route that reaches the night-service check.
  const stopDepsByGroupNight = new Map<string, Map<string, number[]>>();
  // CIV-1384: Sunday's night runs into Monday's morning, and the Weekday maps hold one representative weekday, whose
  // early trips can be a service that never runs on a Monday (CTA's weekday owls: Tuesday to Saturday). So the Weekday
  // group's departures before noon on services that run on the rider week's Monday, every weekday service counted,
  // as Monday's morning after Sunday's evening (nextDaysAt).
  const mondayMorningByGroup = new Map<string, Map<string, number[]>>();
  const mondayServiceIds = activeServiceIdsByCalendarDay.get('Monday') ?? new Set<string>();
  const MONDAY_MORNING_END_MIN = 12 * 60;
  // Frequency focus step 3 (shadow): every trip of each route direction day that feeds
  // stopDepsByGroup, with its first visit of each stop, for the stretch selector (tripSets.ts).
  // The same membership as stopDepsByGroup (inGroup, chained ends, frequency expansion); parent
  // stations left out, as patterns are read on the stops the trips list.
  const stretchVisitsByGroup = new Map<string, Map<string, Array<TripVisit & { seq: number }>>>();
  const addStretchVisit = (gKey: string, tripKey: string, visit: TripVisit & { seq: number }) => {
    let trips = stretchVisitsByGroup.get(gKey);
    if (!trips) { trips = new Map(); stretchVisitsByGroup.set(gKey, trips); }
    let visits = trips.get(tripKey);
    if (!visits) { visits = []; trips.set(tripKey, visits); }
    visits.push(visit);
  };
  const stopDepsByHeadsignGroupNight = new Map<string, Map<string, number[]>>();
  // Shared-stretch pooling (CIV-82): each pattern's departures inside its route group,
  // direction and day, all on the GROUP's representative weekday (inGroup), so patterns
  // pooled at a shared stop never mix two different weekdays. Keyed by shape for buses and
  // by headsign for rail, the same scope as each feature's own stop metrics. Read only by
  // annotateSharedStretches; no existing value uses it.
  const stopDepsBySharedMember = new Map<string, Map<string, number[]>>();
  // CIV-850: the same lists for rush-hour-only bus patterns (rushEligibleHeadsigns), which never
  // join stopDepsBySharedMember. Read only by rushPeriodOverlay, for the pattern's own stop values.
  const stopDepsByRushMember = new Map<string, Map<string, number[]>>();
  // CIV-3928: the same lists for irregular and span patterns whose headsign is in no shared pool (readOnlyEligibleHeadsigns).
  // Read only by those patterns' own stop values (readOnlySharersFor); never by another pattern.
  const stopDepsByReadOnlyMember = new Map<string, Map<string, number[]>>();
  // The patterns of each route direction and day with a midday reading at some stop, built
  // once from stopDepsBySharedMember after the stop_times pass. A pattern whose own terminal
  // has no midday reading while a sibling here has one is a variant (short turn, peak branch)
  // of a line with midday service, and is limited (CIV-150).
  let middayMembersByPool: Map<string, Set<string>> | null = null;
  const middayMembers = (poolKey: string): ReadonlySet<string> => {
    if (!middayMembersByPool) {
      middayMembersByPool = new Map();
      for (const [key, stopMap] of stopDepsBySharedMember) {
        const at = key.indexOf('::', key.indexOf('::', key.indexOf('::') + 2) + 2);
        if (at < 0) continue;
        if (![...stopMap.values()].some(times => hasMiddayReading(times))) continue;
        const pool = key.slice(0, at);
        let members = middayMembersByPool.get(pool);
        if (!members) { members = new Set(); middayMembersByPool.set(pool, members); }
        members.add(key.slice(at + 2));
      }
    }
    return middayMembersByPool.get(poolKey) ?? new Set();
  };
  // The patterns of each route direction and day that draw a feature. A midday sibling counts
  // only when it draws: communitytransit 130 Saturday to Edmonds runs hourly all day on two
  // shapes with different last stops, the drawn shape has no midday trips and the midday shape
  // lost dedupe to it, so the whole direction went dark as a "variant" of a line nobody drew.
  const keepsHeadline = (feature: GeoJsonFeature): boolean => feature.properties.tier !== 'span' && feature.properties.serviceClass !== 'irregular'
    && !rushHourOnlyFeatures.has(feature);
  let drawnMembersByPool: Map<string, Set<string>> | null = null;
  const drawnMembers = (poolKey: string): ReadonlySet<string> => {
    if (!drawnMembersByPool) {
      drawnMembersByPool = new Map();
      for (const [feature, { shortName, dirId, day }] of featureStopHeadwaySlots) {
        // A sibling keeps a headline only when phase 2 gave it a tier and a regular class: a
        // span or irregular pattern never does (capmetro 550 NB: the midday short turns to
        // Lakeline are span, so the Leander line is not their variant).
        if (feature.geometry.type !== 'LineString' || partialWeekdayFeatures.has(feature) || !keepsHeadline(feature)) continue;
        const member = sharedPatternKey(feature.properties.routeId as string, featureMetricHeadsign(feature), featureShapeId.get(feature));
        if (!member) continue;
        const pool = `${shortName}::${dirId}::${day}`;
        let members = drawnMembersByPool.get(pool);
        if (!members) { members = new Set(); drawnMembersByPool.set(pool, members); }
        members.add(member);
      }
    }
    return drawnMembersByPool.get(poolKey) ?? new Set();
  };
  // The headsigns each route direction and day draws, `${routeId}|${headsign}`. A sibling under a
  // headsign that never became a shared member (its headsign was not shared-eligible, so it is
  // in no stopDepsBySharedMember entry) still counts as the line's midday service when its
  // headsign group has a midday reading: middayMembers alone could not see it.
  let drawnHeadsignsByPool: Map<string, Set<string>> | null = null;
  const drawnHeadsigns = (poolKey: string): ReadonlySet<string> => {
    if (!drawnHeadsignsByPool) {
      drawnHeadsignsByPool = new Map();
      for (const [feature, { shortName, dirId, day }] of featureStopHeadwaySlots) {
        if (feature.geometry.type !== 'LineString' || partialWeekdayFeatures.has(feature) || !feature.properties.headsign || !keepsHeadline(feature)) continue;
        const pool = `${shortName}::${dirId}::${day}`;
        let set = drawnHeadsignsByPool.get(pool);
        if (!set) { set = new Set(); drawnHeadsignsByPool.set(pool, set); }
        set.add(`${feature.properties.routeId}|${featureMetricHeadsign(feature)}`);
      }
    }
    return drawnHeadsignsByPool.get(poolKey) ?? new Set();
  };
  // A pattern: route_id + shape (every trip on the feature's own shape, as in its shape-scoped stop metrics); a train line,
  // route_id + headsign (the train destination reading, CIV-2025 #1712).
  const sharedPatternKey = (routeId: string, headsign: string | null, shapeId: string | null | undefined): string | null => {
    if (railRouteIds.has(routeId)) return `${routeId}|hs|${headsign ?? ''}`;
    return shapeId ? `${routeId}|sh|${shapeId}` : null;
  };
  // Trips pool only under a headsign that an eligible feature draws (regular or time-limited,
  // not span, partial-weekday or drop-off-only): `${shortName}::${dir}::${day}::${routeId}::${headsign}`.
  // Filled from the built features before the stop_times pass reads it.
  const sharedEligibleHeadsigns = new Set<string>();
  const sharedMemberKey = (grp: { routeId: string; shortName: string; dirId: string; dayType: string; headsign: string | null; shapeId: string | null }): string | null => {
    if (!sharedEligibleHeadsigns.has(`${grp.shortName}::${grp.dirId}::${grp.dayType}::${grp.routeId}::${grp.headsign ?? ''}`)) return null;
    const member = sharedPatternKey(grp.routeId, grp.headsign, grp.shapeId);
    return member ? `${grp.shortName}::${grp.dirId}::${grp.dayType}::${member}` : null;
  };
  // CIV-850: headsigns of rush-hour-only bus features (readsRushPool), keyed like sharedEligibleHeadsigns.
  const rushEligibleHeadsigns = new Set<string>();
  const rushMemberKey = (grp: { routeId: string; shortName: string; dirId: string; dayType: string; headsign: string | null; shapeId: string | null }): string | null => {
    if (!rushEligibleHeadsigns.has(`${grp.shortName}::${grp.dirId}::${grp.dayType}::${grp.routeId}::${grp.headsign ?? ''}`)) return null;
    const member = sharedPatternKey(grp.routeId, grp.headsign, grp.shapeId);
    return member ? `${grp.shortName}::${grp.dirId}::${grp.dayType}::${member}` : null;
  };

  // CIV-3928: headsigns of irregular and span features that read the pool read-only, keyed like sharedEligibleHeadsigns.
  const readOnlyEligibleHeadsigns = new Set<string>();
  const readOnlyMemberKey = (grp: { routeId: string; shortName: string; dirId: string; dayType: string; headsign: string | null; shapeId: string | null }): string | null => {
    if (!readOnlyEligibleHeadsigns.has(`${grp.shortName}::${grp.dirId}::${grp.dayType}::${grp.routeId}::${grp.headsign ?? ''}`)) return null;
    const member = sharedPatternKey(grp.routeId, grp.headsign, grp.shapeId);
    return member ? `${grp.shortName}::${grp.dirId}::${grp.dayType}::${member}` : null;
  };

  // A frequency-based trip has one representative stop-time sequence, while
  // frequencies.txt describes the repeated departures. Add those generated
  // departures to stop-level metrics after the ordinary stop_times pass below.
  const firstDepartureByTripId = new Map<string, number>();
  const lastDepartureByTripId = new Map<string, number>();
  const stopTimesByTripId = new Map<string, typeof gtfs.stopTimes>();
  for (const st of gtfs.stopTimes ?? []) {
    const mins = t2m(st.departure_time || st.arrival_time);
    if (mins !== null) {
      const previous = firstDepartureByTripId.get(st.trip_id);
      if (previous === undefined || mins < previous) firstDepartureByTripId.set(st.trip_id, mins);
      const previousLast = lastDepartureByTripId.get(st.trip_id);
      if (previousLast === undefined || mins > previousLast) lastDepartureByTripId.set(st.trip_id, mins);
    }
    const tripStops = stopTimesByTripId.get(st.trip_id) ?? [];
    tripStops.push(st);
    stopTimesByTripId.set(st.trip_id, tripStops);
  }
  // A bus that ends one trip at a stop and leaves it again on the next trip of the same block,
  // route and direction is one vehicle passing, not two: TTC splits each 47 Lansdowne run at
  // Lansdowne Station (arrive 10:52, depart 10:54 on the next trip), so that stop counted every
  // bus twice and read every 2 min against the route's 7 (#341). The ending trip's arrival there
  // is left out of the pooled stop departures (route group, headsign when the next trip keeps
  // it, shared stretch), where the continuing trip's departure is also counted. The shape's own
  // map keeps it, so the ending trip's terminal stays in its stop list.
  const chainedTripEnds = findChainedTripEnds(gtfs.trips ?? [], stopTimesByTripId, firstDepartureByTripId);
  // #1425: each trip's last stop_sequence, so a shared stretch does not read the arrival of a trip that
  // only reaches the stretch at its last stop as a departure where other trips leave from that stop
  // (Niagara 45B ends at NOTL Campus, 4361, and goes on as route 40, which the same-route chained-end
  // guard above does not see). A loop's
  // closing visit repeats its first stop, which keeps only its first visit, so the loop's start still
  // counts. A one-stop trip is not marked.
  const lastStopSequenceByTripId = new Map<string, number>();
  for (const [tripId, tripStops] of stopTimesByTripId) {
    if (tripStops.length < 2) continue;
    lastStopSequenceByTripId.set(tripId, Math.max(...tripStops.map(st => Number(st.stop_sequence))));
  }
  const isTripFinalStop = (tripId: string, stopSequence: string | number) => lastStopSequenceByTripId.get(tripId) === Number(stopSequence);
  // Routes whose feed has no usable shape are published as a Point with noRouteShape. Their stop
  // order comes from one representative trip's stop_sequence (the matching trip that serves the
  // most stops), not from the order stops happen to appear in stop_times.txt.
  const tripsByRouteDir = new Map<string, NonNullable<typeof gtfs.trips>>();
  for (const trip of gtfs.trips ?? []) {
    const key = `${trip.route_id}::${String(trip.direction_id ?? '0')}`;
    const list = tripsByRouteDir.get(key) ?? [];
    list.push(trip);
    tripsByRouteDir.set(key, list);
  }
  const maplessStopSequenceForResult = (result: AnalysisResult): string[] => {
    const serviceIds = new Set(result.serviceIds ?? []);
    const route = routeById.get(result.route);
    const shortName = route?.route_short_name ?? result.route;
    const longName = route?.route_long_name?.trim() ?? null;
    const wantedHeadsign = result.headsign ? resolveDisplayHeadsign(result.headsign, shortName, longName) : null;
    const candidates = (tripsByRouteDir.get(`${result.route}::${String(result.dir)}`) ?? []).filter(candidate => {
      if (serviceIds.size > 0 && !serviceIds.has(candidate.service_id)) return false;
      if (wantedHeadsign == null) return true;
      const rawHeadsign = candidate.trip_headsign?.trim() || null;
      return resolveDisplayHeadsign(rawHeadsign, shortName, longName) === wantedHeadsign;
    });
    return representativeStopSequence(candidates, stopTimesByTripId, stopId => stopsById.has(stopId));
  };
  const maplessStopSequence = new Map<GeoJsonFeature, string[]>();
  // Track first visit per (trip_id, stop_id) to avoid double-counting loop routes
  // where the terminus appears at both the start and end of the same trip.
  const stopFirstVisit = new Map<string, Set<string>>();

  // Build route features; deduplicate by (routeShortName, directionId, day) so feeds with
  // multiple schedule-period route IDs (e.g. GO Transit 04260626-LW / 06260926-LW) don't
  // emit two overlapping features per line. When duplicates exist, keep the lower headway
  // (more frequent / more trips active in the analysis window).
  const dedupedFeatures = new Map<string, GeoJsonFeature>();
  // CIV-1456: the branch IDs the raw headsigns of each slot lead with (TTC 52A), before cleaning drops them.
  const slotBranchCodes = new Map<string, Set<string | null>>();
  // What dedupe knows about the pattern holding each slot (featureDedupe.ts).
  const dedupedPattern = new Map<string, DedupePattern>();
  // Feature → the shapeId it was actually built from, so the per-stop headway
  // resolution loop below can pool departures scoped to that exact physical path.
  const featureShapeId = new Map<GeoJsonFeature, string>();
  // #897: a feature's own overnight value withheld as a sparse window (Step 5 still weighs it).
  const sparseOvernightBranchHw = new Map<GeoJsonFeature, number>();
  // Feature → its stop-map group name (routeGroupName), which differs from the displayed
  // routeShortName when the feed's short name is empty (#717).
  const featureGroupName = new Map<GeoJsonFeature, string>();
  // Feature → how many departures backed its own (branch-level) headway, so Step 4 below can
  // tell a real branch frequency from a noisy one before trusting it over the terminal-computed
  // value. Not serialized to the GeoJSON output — pipeline-internal only. See issue #263.
  // Weekday features of routes that skip the representative weekday (#710), and days whose only
  // service is the previous night's after-midnight tail (#718): no stop metrics.
  const partialWeekdayFeatures = new Set<GeoJsonFeature>();
  // #720: steady rush-hour-only patterns. They are rated now, but pool and stand as siblings as
  // they did when they were one-off, so their peak trips never lift another line's readings
  // (lacmta 105 to Marlton/King read 10, the trunk's peak, for a weekday PM pattern every ~20).
  const rushHourOnlyFeatures = new Set<GeoJsonFeature>();
  /**
   * CIV-1011 #6: which patterns pool, written once. A pattern adds its trips to the shared stretch
   * pool unless it is partial-weekday or previous-night-tail, rush-hour only, or not a poolable
   * pattern (span, irregular, drop-off only: isPoolablePattern). A feature reads the pool on its own
   * stops only when its own pattern is in the pool: readsSharedPool lets a rush-hour-only pattern
   * through, but it is never a pool member, so that read finds nothing (CIV-850). A rush-hour-only
   * bus pattern reads the pool through its own narrower path instead (readsRushPool, rushPeriodOverlay
   * below): its rush-period stop values only, never adding its trips to what others read.
   */
  const addsToSharedPool = (feature: GeoJsonFeature): boolean => !partialWeekdayFeatures.has(feature) && !rushHourOnlyFeatures.has(feature) && isPoolablePattern(feature);
  const readsSharedPool = (feature: GeoJsonFeature): boolean => feature.geometry.type === 'LineString' && !partialWeekdayFeatures.has(feature) && isPoolablePattern(feature);
  // CIV-850: a rush-hour-only pattern that would pool but for being rush-hour only (any mode, CIV-2025). Its own
  // trips are kept in their own map (stopDepsByRushMember), apart from the shared pool.
  const readsRushPool = (feature: GeoJsonFeature): boolean => readsSharedPool(feature) && rushHourOnlyFeatures.has(feature);
  // #961: rows whose own overnight value #897 withheld as a sparse window.
  const withheldOvernightFeatures = new Set<GeoJsonFeature>();
  const rowOwnLists = new Map<GeoJsonFeature, string>();
  const featureBranchTripCount = new Map<GeoJsonFeature, number>();
  // CIV-321 S4: per slot, the shapes of its rated patterns (not span, irregular or partial-weekday;
  // rush-hour-only counts, as GO KI's Kitchener trains do) with their stop sequences, to give the kept
  // row a display-only full line. The colours along it count only the trains that run there, per period.
  const fullLineCandidates = new Map<string, Set<string>>();
  const shapeStopSequence = new Map<string, string[]>();
  const stopSequenceOfShape = (routeId: string, dir: string | number, shapeId: string): string[] => {
    const cacheKey = `${routeId}::${dir}::${shapeId}`;
    let hit = shapeStopSequence.get(cacheKey);
    if (!hit) {
      const trips = (tripsByRouteDir.get(`${routeId}::${String(dir)}`) ?? []).filter(trip => trip.shape_id === shapeId);
      hit = representativeStopSequence(trips, stopTimesByTripId, stopId => stopsById.has(stopId));
      shapeStopSequence.set(cacheKey, hit);
    }
    return hit;
  };
  /** CIV-1723: every stop of the leg is on another shape of the route in that direction. */
  const legRunsOnOtherPatterns = (routeId: string, dir: string | number, legShapeId: string, exclude: string[]): boolean => {
    const leg = stopSequenceOfShape(routeId, dir, legShapeId);
    if (leg.length === 0) return false;
    const others = new Set<string>();
    const shapeIds = new Set((tripsByRouteDir.get(`${routeId}::${String(dir)}`) ?? []).map(trip => trip.shape_id).filter((id): id is string => !!id && !exclude.includes(id)));
    for (const id of shapeIds) for (const stopId of stopSequenceOfShape(routeId, dir, id)) others.add(stopId);
    return leg.every(stopId => others.has(stopId));
  };
  /**
   * CIV-1723: no other shape of the route that way ends at the leg's last stop, so a row read there
   * does not read another pattern's arrivals as its own (TTC 63B at St Clair). South Bend 7's legs
   * all end at MTC, and an evening-only row read there showed the other patterns' daytime "every 60".
   */
  const endsOnOwnStop = (routeId: string, dir: string | number, legShapeId: string, exclude: string[]): boolean => {
    const leg = stopSequenceOfShape(routeId, dir, legShapeId);
    const end = leg[leg.length - 1];
    if (end == null) return false;
    const shapeIds = new Set((tripsByRouteDir.get(`${routeId}::${String(dir)}`) ?? []).map(trip => trip.shape_id).filter((id): id is string => !!id && !exclude.includes(id)));
    for (const id of shapeIds) if (stopSequenceOfShape(routeId, dir, id).at(-1) === end) return false;
    return true;
  };
  /**
   * CIV-1723: a shape whose trips end where they start is a loop, never where the route goes on to
   * (Cascades East 20: Indian Head back to Indian Head; its stop sequence drops the repeated stop).
   */
  const shapeIsLoop = (routeId: string, dir: string | number, legShapeId: string): boolean =>
    (tripsByRouteDir.get(`${routeId}::${String(dir)}`) ?? []).some(trip => {
      if (trip.shape_id !== legShapeId) return false;
      const times = [...(stopTimesByTripId.get(trip.trip_id) ?? [])].sort((x, y) => Number(x.stop_sequence) - Number(y.stop_sequence));
      return times.length > 1 && times[0].stop_id === times[times.length - 1].stop_id;
    });
  const dedupeKeyRoute = new Map<string, { routeId: string; dir: string | number }>();
  /** CIV-1719: the shape drawing each dedupe slot, to tell two legs of one route apart. */
  const dedupedShapeId = new Map<string, string>();
  for (const result of results) {
    const key = `${result.route}::${result.dir}`;
    // Use the headsign-specific shape so each pattern (e.g. Bramalea GO vs Kitchener GO, or 
    // bidirectional bus routes with a shared direction_id) maps to its own correctly-lengthed geometry.
    const hKey = (result.headsign) ? `${key}::${result.headsign}` : null;
    const dayHKey = hKey && result.day ? `${hKey}::${result.day}` : null;
    const shapeId = (result.shapeId && shapeById.has(result.shapeId))
      ? result.shapeId
      : (dayHKey && headsignDisplayShapeByDay.has(dayHKey))
      ? headsignDisplayShapeByDay.get(dayHKey)
      : (hKey && headsignDisplayShape.has(hKey))
      ? headsignDisplayShape.get(hKey)
      : routeDirToDisplayShape.get(key);
    const points = shapeId ? shapeById.get(shapeId) : undefined;
    const hasRouteShape = points != null && points.length >= 2;
    const maplessSequence = hasRouteShape ? [] : maplessStopSequenceForResult(result);
    const firstMaplessStop = maplessSequence.length > 0 ? stopsById.get(maplessSequence[0]) : undefined;
    const fallbackPoint = firstMaplessStop
      ? [Math.round(firstMaplessStop.lon * 100000) / 100000, Math.round(firstMaplessStop.lat * 100000) / 100000]
      : null;
    if (!hasRouteShape && !fallbackPoint) continue;

    const route = routeById.get(result.route);
    const shortName = route?.route_short_name ?? result.route;
    // Normalize headsign for dedup using the same clean function as display.
    // This collapses raw variants (e.g. "Hancock", "To Hancock Plaza") that clean to the same label.
    const routeLongName = route?.route_long_name?.trim() ?? null;
    const cleanedForDedup = resolveDisplayHeadsign(result.headsign, shortName, routeLongName);
    // Deduplicate by (shortName, dir, day, headsign) so separate directions and terminuses
    // aren't collapsed together.
    const branchKey = result.routeVariant?.trim() || '';
    const groupName = routeGroupName(route, result.route);
    const dedupeKey = cleanedForDedup
      ? `${groupName}::${result.dir}::${result.day}::${cleanedForDedup}::${branchKey}`
      : `${groupName}::${result.dir}::${result.day}::${branchKey}`;
    if (!slotBranchCodes.has(dedupeKey)) slotBranchCodes.set(dedupeKey, new Set());
    slotBranchCodes.get(dedupeKey)!.add(headsignBranchCode(result.headsign, shortName));
    const existing = dedupedFeatures.get(dedupeKey);
    const incumbent = dedupedPattern.get(dedupeKey);
    const initialPeriodHeadways = computePeriodHeadways(result.times);
    const notRated = result.partialWeekday || result.previousNightTailOnly || result.serviceClass === 'irregular' || result.tier === 'span';
    const newHeadway = notRated ? null : Math.round(initialPeriodHeadways.midday ?? result.medianHeadway);
    // Dedupe picks the shape that speaks for the slot by the plain median, as before #772, so
    // reading alternating gaps honestly never swaps which shape is drawn.
    const newDedupeHeadway = notRated ? null
      : Math.round(computePeriodHeadways(result.times, false).midday ?? result.plainMedianHeadway ?? result.medianHeadway);
    // The slot's representative weekday (#716) and how much of the slot this pattern carries
    // on it: the dedupe rules themselves are in featureDedupe.ts.
    const repWeekday = result.day === 'Weekday'
      ? (cleanedForDedup ? representativeWeekday.headsign.get(`${groupName}::${result.dir}::${metricHeadsign(result.route, cleanedForDedup, result.routeVariant, result.dir)}`) : undefined)
        ?? representativeWeekday.group.get(`${groupName}::${result.dir}`)
      : undefined;
    // A pattern "carries" the representative weekday when it has at least half of the slot's
    // departures on it. A thin fragment (capmetro gives nearly every trip its own shape) is
    // never preferred over a more frequent pattern just for running on that day.
    const repIndex = repWeekday != null ? WEEKDAYS.indexOf(repWeekday) : -1;
    const slotCounts = repWeekday == null ? undefined
      : (cleanedForDedup ? weekdayCounts.headsign.get(`${groupName}::${result.dir}::${metricHeadsign(result.route, cleanedForDedup, result.routeVariant, result.dir)}`) : undefined)
        ?? weekdayCounts.group.get(`${groupName}::${result.dir}`);
    const shapeCounts = result.shapeId ? weekdayCounts.shape.get(result.shapeId) : undefined;
    const newRunsOnRepDay = repWeekday != null && (result.daysIncluded?.includes(repWeekday) ?? false);
    const newCarriesRepDay = newRunsOnRepDay && shapeCounts != null && slotCounts != null
      && shapeCounts[repIndex] * 2 >= slotCounts[repIndex];
    const candidate: DedupePattern = {
      hasShape: hasRouteShape,
      dedupeHeadway: newDedupeHeadway,
      headway: newHeadway,
      departures: new Set(result.times).size,
      hasDaytime: result.times.some(t => t >= HEADLINE_WINDOWS.midday.start && t < HEADLINE_WINDOWS.pmPeak.end),
      runsInDay: runsInDay(initialPeriodHeadways),
      runsMidday: initialPeriodHeadways.midday != null,
      runsOnRepDay: newRunsOnRepDay,
      carriesRepDay: newCarriesRepDay,
      line: hasRouteShape ? points!.map(([lat, lon]) => [lon, lat]) : undefined,
      rushHourOnly: result.rushHourOnly === true,
    };
    if (hasRouteShape && shapeId && !notRated) {
      const list = fullLineCandidates.get(dedupeKey) ?? new Set<string>();
      list.add(shapeId);
      fullLineCandidates.set(dedupeKey, list);
      dedupeKeyRoute.set(dedupeKey, { routeId: result.route, dir: result.dir });
    }
    // CIV-1719 (#1546), CIV-1723 (#1550): of two legs of one route (one ends where the other
    // starts, joinsAsLeg), the slot is drawn by the leg that goes on, so the row reads arrivals where the route ends,
    // not at the stop where the legs meet and the next leg's departures leave (Barrie 8B Sunday:
    // 725 to 9012, then 9012 to Georgian College, hourly each, read "every 30" at 9012). For legs a
    // day's pick joined (CIV-1719), always; otherwise only when the leg ending at the junction has
    // no stop of its own, every stop served by another pattern of the route that way (TTC 63B,
    // peaks only: its first leg runs on 63A's stops to 14743 and read 63A's midday "every 10"
    // there), and the leg that goes on ends at a stop of its own and is not a loop.
    const incumbentShapeId = dedupedShapeId.get(dedupeKey);
    let legOrder: 'incumbent' | 'candidate' | null = null;
    if (existing && incumbentShapeId && shapeId && incumbentShapeId !== shapeId) {
      const before = stopSequenceOfShape(result.route, result.dir, incumbentShapeId);
      const after = stopSequenceOfShape(result.route, result.dir, shapeId);
      const order = joinsAsLeg(before, after) ? (before[before.length - 1] === after[0] ? 'candidate' : after[after.length - 1] === before[0] ? 'incumbent' : null) : null;
      const dayPicked = result.headsign ? dayPickShapes.get(`${result.route}::${result.dir}::${result.headsign}`) : undefined;
      const firstLeg = order === 'candidate' ? incumbentShapeId : shapeId;
      const nextLeg = order === 'candidate' ? shapeId : incumbentShapeId;
      if (order && ((dayPicked?.has(incumbentShapeId) && dayPicked.has(shapeId))
        || (legRunsOnOtherPatterns(result.route, result.dir, firstLeg, [incumbentShapeId, shapeId])
          && endsOnOwnStop(result.route, result.dir, nextLeg, [incumbentShapeId, shapeId])
          && !shapeIsLoop(result.route, result.dir, nextLeg)))) legOrder = order;
    }
    if (legOrder === 'incumbent') continue;
    if (legOrder !== 'candidate' && decideDedupe(incumbent, candidate, repWeekday) === 'keep') continue;

    const newFeature: GeoJsonFeature = {
      type: 'Feature',
      geometry: hasRouteShape
        ? {
            type: 'LineString',
            coordinates: points!.map(([lat, lon]) => [
              Math.round(lon * 100000) / 100000,
              Math.round(lat * 100000) / 100000,
            ]),
          }
        : { type: 'Point', coordinates: fallbackPoint! },
      properties: {
        routeId: result.route,
        directionId: parseInt(result.dir),
        routeDataQualityWarning: hasRouteShape && shapeId
          ? routeDataQualityWarningForShape(shapeId, gtfs.shapeAnomalies)
          : undefined,
        noRouteShape: !hasRouteShape,
        tier: result.tier,
        weekdayTierVariation: result.weekdayTierVariation,
        edgeGapAllowance: result.edgeGapAllowance,
        serviceClass: result.serviceClass ?? (result.tier === 'span' ? 'irregular' : 'regular'),
        headway: newHeadway,
        headwayByPeriod: computePeriodHeadways(result.times),
        periodCoverageHeadway: computePeriodCoverageHeadways(result.times),
        headwayRangeByPeriod: computePeriodHeadwayRanges(result.times),
        maxGapByPeriod: computePeriodMaxGaps(result.times),
        headwayByPeriodSustained: computePeriodSustained(result.times),
        // D8 shadow (frequency focus step 3): nothing reads it.
        headwayByPeriodSustainedMid: periodSustainedMid(result.times),
        partialWeekdayServiceByPeriod: result.partialWeekday
          ? Object.fromEntries(PERIOD_KEYS.map(key => [key, result.partialWeekdayPeriods?.includes(key) ?? false]))
          : undefined,
        headwayByHour: computeHourHeadways(result.times, SPARKLINE_HOURS),
        maxGapByHour: computeHourMaxGaps(result.times, SPARKLINE_HOURS),
        departuresByHour: computeHourDepartureCounts(result.times, SPARKLINE_HOURS),
        departuresInDay: countDayDepartures(result.times),
        // CIV-1611: the first and last of those same departures (minutes), for the agency page's hours bar.
        departureSpan: computeDepartureSpan(result.times, SPARKLINE_HOURS),
        routeShortName: shortName,
        routeVariant: result.routeVariant ?? null,
        routeLongName: route?.route_long_name ?? null,
        routeBranch: deriveRouteBranch(options?.slug, shortName, resolveDisplayHeadsign(result.headsign, shortName, routeLongName)),
        routeColor: route?.route_color ?? null,
        routeType: parseInt(result.routeType || '3'),
        busSubType: detectBusSubType(result.routeType, shortName, route?.route_long_name ?? null, options?.slug),
        baseFare: routeBaseFares.get(result.route) ?? null,
        day: result.day,
        headsign: resolveDisplayHeadsign(result.headsign, shortName, routeLongName)
          ?? routeDirToHeadsign.get(key) ?? null,
      },
    };
    if (existing) maplessStopSequence.delete(existing);
    dedupedFeatures.set(dedupeKey, newFeature);
    dedupedPattern.set(dedupeKey, candidate);
    if (shapeId) dedupedShapeId.set(dedupeKey, shapeId);
    else dedupedShapeId.delete(dedupeKey);
    if (!hasRouteShape) maplessStopSequence.set(newFeature, maplessSequence);
    if (hasRouteShape && shapeId) featureShapeId.set(newFeature, shapeId);
    const branchSparseOvernight = sparseOvernightHeadway(result.times);
    if (branchSparseOvernight != null) sparseOvernightBranchHw.set(newFeature, branchSparseOvernight);
    featureGroupName.set(newFeature, groupName);
    featureBranchTripCount.set(newFeature, result.times.length);
    if (result.partialWeekday || result.previousNightTailOnly) partialWeekdayFeatures.add(newFeature);
    else partialWeekdayFeatures.delete(newFeature);
    if (result.rushHourOnly) rushHourOnlyFeatures.add(newFeature);
  }
  // CIV-1456: a row carries a branch ID only when every pattern in its slot names the same one (display only: no key,
  // grouping or value reads it). A slot mixing a coded and an uncoded headsign, or two codes, gets none.
  for (const [dedupeKey, feature] of dedupedFeatures) {
    const codes = slotBranchCodes.get(dedupeKey);
    const only = codes && codes.size === 1 ? [...codes][0] : null;
    if (only) feature.properties.branchCode = only;
  }
  // CIV-321 S4: a kept row whose slot has a rated pattern serving every stop it draws and more (GO KI
  // Union-bound: the Kitchener trains past the Mount Pleasant short turns) carries that longer shape as
  // display-only fields (fullLine, fullStopOrder, fullStopPositions), read only by the beta section
  // colours. The row's own geometry, stops and every value stay as they are (Ryan, 2026-10-18).
  for (const [dedupeKey, feature] of dedupedFeatures) {
    const keptShape = featureShapeId.get(feature);
    const route = dedupeKeyRoute.get(dedupeKey);
    const shapes = fullLineCandidates.get(dedupeKey);
    if (!keptShape || !route || !shapes || shapes.size < 2) continue;
    const kept = new Set(stopSequenceOfShape(route.routeId, route.dir, keptShape));
    if (kept.size < 2) continue;
    let best: { shapeId: string; stops: string[] } | null = null;
    for (const shapeId of shapes) {
      if (shapeId === keptShape) continue;
      const stops = stopSequenceOfShape(route.routeId, route.dir, shapeId);
      if (stops.length <= kept.size || ![...kept].every(stop => stops.includes(stop))) continue;
      if (!best || stops.length > best.stops.length) best = { shapeId, stops };
    }
    const points = best ? shapeById.get(best.shapeId) : undefined;
    if (!best || !points || points.length < 2) continue;
    const projected = projectStopsOntoShape(best.stops, stopsById, points).sort((a, b) => a.t - b.t);
    if (projected.length < 2) continue;
    feature.properties.fullLine = points.map(([lat, lon]) => [Math.round(lon * 100000) / 100000, Math.round(lat * 100000) / 100000]);
    feature.properties.fullStopOrder = projected.map(p => p.stopId);
    feature.properties.fullStopPositions = projected.map(p => Math.round(p.t * 10000) / 10000);
  }
  const features = [...dedupedFeatures.values()];

  // Attach per-stop headways — populated once stop_times are scanned below.
  // We store a reference to the pending map so the loop below can fill it.
  const featureStopHeadwaySlots = new Map<GeoJsonFeature, { shortName: string; dirId: string; day: string }>();
  for (const feature of features) {
    const p = feature.properties;
    if (p.routeShortName != null && p.directionId != null && p.day) {
      featureStopHeadwaySlots.set(feature, {
        shortName: featureGroupName.get(feature) ?? (p.routeShortName as string),
        dirId: String(p.directionId),
        day: p.day as string,
      });
    }
  }

  for (const [feature, slot] of featureStopHeadwaySlots) {
    const headsignKey = `${slot.shortName}::${slot.dirId}::${slot.day}::${feature.properties.routeId}::${featureMetricHeadsign(feature) ?? ''}`;
    if (readsRushPool(feature)) rushEligibleHeadsigns.add(headsignKey);
    if (!partialWeekdayFeatures.has(feature) && !rushHourOnlyFeatures.has(feature) && readsPoolReadOnly(feature)) readOnlyEligibleHeadsigns.add(headsignKey);
    if (!addsToSharedPool(feature)) continue;
    sharedEligibleHeadsigns.add(headsignKey);
  }
  // A headsign another feature already adds to the shared pool reads it there (its trips are pool members).
  for (const key of sharedEligibleHeadsigns) readOnlyEligibleHeadsigns.delete(key);

  // Extract stops for clickable stations
  onStatus?.('Deriving per-stop metadata (routes, direction)...');
  const stopsMeta = buildStopsMeta(gtfs);
  const stopDirections = new Map<string, string>();
  for (const s of stopsMeta.stops) {
    if (s.direction) stopDirections.set(s.id, s.direction);
  }

  const stopFeatures: GeoJsonFeature[] = [];
  const routesByStop = new Map<string, Set<string>>();
  const tripById = new Map((gtfs.trips ?? []).map(t => [t.trip_id, t]));

  // Build child→parent map for GTFS parent_station hierarchy (AI-117).
  // Some agencies (e.g. OC Transpo) reference only child platform IDs in stop_times;
  // parent station IDs are never referenced directly. We propagate child routes and
  // departures up to the parent so parent stations appear on the map with correct badges.
  const childToParent = new Map<string, string>();
  for (const stop of gtfs.stops ?? []) {
    if (stop.parent_station) childToParent.set(stop.stop_id, stop.parent_station);
  }

  // CIV-1812: the service-day cutoff, 06:00: a trip before it can belong to the previous day's night (its own
  // minute AND its service_id's max, serviceIdMaxMinute, must be below it -- see that map's comment). Not the
  // Night Service window, which is 2-5 AM (FREQUENCY_RULES.md rule 10).
  const SERVICE_DAY_CUTOFF_MIN = 6 * 60;

  // A trip with usable frequencies.txt rows is a template: GTFS reads its
  // stop_times only as offsets from each generated start, and the expansion
  // below adds every departure it really makes. Its literal times are not a
  // departure of their own (uga writes templates at 00:00, which showed as
  // fake late-night service, #721). Decided from the rows before any dedupe,
  // so a template whose windows all repeat the timetable adds nothing.
  const frequencyTemplateTripIds = new Set<string>();
  for (const frequency of gtfs.frequencies ?? []) {
    // Same row validity as the expansion (parseFrequencyWindow, shared with
    // route level, #706): a trip whose rows are all unusable keeps its literal
    // stop_times instead of losing every departure.
    const window = parseFrequencyWindow(frequency);
    if (window && window.end > window.start) frequencyTemplateTripIds.add(frequency.trip_id);
  }

  for (const st of gtfs.stopTimes ?? []) {
    const trip = tripById.get(st.trip_id);
    if (!trip) continue;
    if (!routesByStop.has(st.stop_id)) routesByStop.set(st.stop_id, new Set());
    routesByStop.get(st.stop_id)!.add(trip.route_id);

    // Propagate route up to parent station
    const parentId = childToParent.get(st.stop_id);
    if (parentId) {
      if (!routesByStop.has(parentId)) routesByStop.set(parentId, new Set());
      routesByStop.get(parentId)!.add(trip.route_id);
    }

    // Per-stop departure collection
    const chainedEnd = chainedTripEnds.get(`${st.trip_id}|${st.stop_id}|${st.stop_sequence}`);
    const tripGroups = frequencyTemplateTripIds.has(st.trip_id) ? [] : (tripGroupByTripId.get(st.trip_id) ?? []);
    for (const grp of tripGroups) {
      const timeStr = st.departure_time || st.arrival_time;
      if (timeStr) {
        const mins = t2m(timeStr);
        if (mins !== null) {
          const gKey = `${grp.shortName}::${grp.dirId}::${grp.dayType}`;
          const hsKey = grp.headsign ? `${grp.shortName}::${grp.dirId}::${grp.dayType}::${grp.headsign}` : null;
          const shKey = grp.shapeId ? `${grp.shapeId}::${grp.dayType}` : null;
          const smKey = sharedMemberKey(grp);
          const rushKey = rushMemberKey(grp);
          const roKey = readOnlyMemberKey(grp);
          const recordPattern = (key: string | null) => {
            if (!key) return;
            let byStop = stopPatternsByKey.get(key);
            if (!byStop) { byStop = new Map(); stopPatternsByKey.set(key, byStop); }
            let set = byStop.get(st.stop_id);
            if (!set) { set = new Set(); byStop.set(st.stop_id, set); }
            set.add(trip.shape_id ?? '');
          };
          if (grp.inGroup) recordPattern(gKey);
          if (grp.inHeadsign) recordPattern(hsKey);
          const pushTwin = (twin: Map<string, number[]>, stopId: string, mins: number) => {
            let arr = twin.get(stopId);
            if (!arr) { arr = []; twin.set(stopId, arr); }
            arr.push(mins);
          };
          const pushDep = (maps: Map<string, Map<string, number[]>>, key: string, stopId: string, mins: number) => {
            let map = maps.get(key);
            if (!map) { map = new Map(); maps.set(key, map); }
            let arr = map.get(stopId);
            if (!arr) { arr = []; map.set(stopId, arr); }
            arr.push(mins);
          };
          const night = mins < SERVICE_DAY_CUTOFF_MIN && (serviceIdMaxMinute.get(grp.serviceId) ?? Infinity) < SERVICE_DAY_CUTOFF_MIN;
          const pushAll = (stopId: string) => {
            const pooledOk = chainedEnd === undefined;
            const headsignOk = chainedEnd !== true;
            if (grp.inGroup && pooledOk) pushDep(stopDepsByGroup, gKey, stopId, mins);
            if (grp.dayType === 'Weekday' && pooledOk && mins < MONDAY_MORNING_END_MIN && mondayServiceIds.has(grp.serviceId)) pushDep(mondayMorningByGroup, gKey, stopId, mins);
            if (hsKey && grp.inHeadsign && headsignOk) pushDep(stopDepsByHeadsignGroup, hsKey, stopId, mins);
            if (shKey && grp.inShape) pushDep(stopDepsByShapeGroup, shKey, stopId, mins);
            // Drop-off-only stop times (pickup_type 1) are not departures a rider can take.
            if (smKey && grp.inGroup && pooledOk && boardsAt(st)) pushDep(stopDepsBySharedMember, smKey, stopId, mins);
            if (rushKey && grp.inGroup && pooledOk && boardsAt(st)) pushDep(stopDepsByRushMember, rushKey, stopId, mins);
            if (roKey && grp.inGroup && pooledOk && boardsAt(st)) pushDep(stopDepsByReadOnlyMember, roKey, stopId, mins);
            // Night-service-only shift (#297) -- see stopDepsByGroupNight declaration above.
            if (night) {
              if (grp.inGroup && pooledOk) pushDep(stopDepsByGroupNight, gKey, stopId, mins + MINUTES_PER_DAY);
              if (hsKey && grp.inHeadsign && headsignOk) pushDep(stopDepsByHeadsignGroupNight, hsKey, stopId, mins + MINUTES_PER_DAY);
            }
          };
          // CIV-1071: the departure twins take each (trip, stop)'s first BOARDING visit only (boardsAt), under
          // the same list rules; a loop whose first visit only drops off still departs on the other.
          const pushTwins = (stopId: string) => {
            const pooledOk = chainedEnd === undefined;
            const headsignOk = chainedEnd !== true;
            if (grp.inGroup && pooledOk) pushTwin(departureTwin(stopDepsByGroup, gKey), stopId, mins);
            if (hsKey && grp.inHeadsign && headsignOk) pushTwin(departureTwin(stopDepsByHeadsignGroup, hsKey), stopId, mins);
            if (shKey && grp.inShape) pushTwin(departureTwin(stopDepsByShapeGroup, shKey), stopId, mins);
          };
          // Every visit marks the stop boardable, not only the first counted one: a loop
          // terminal whose first-listed visit is drop-off only still boards on the other.
          if (shKey && grp.inShape && boardsAt(st)) {
            markBoardable(shKey, st.stop_id);
            if (parentId) markBoardable(shKey, parentId);
          }
          // Only count first visit per (trip, stop) — loop routes visit the terminus
          // at both the start and end of each trip, which would otherwise interleave
          // outbound and inbound times to produce a falsely short headway (AI-121).
          let visitSet = stopFirstVisit.get(st.trip_id);
          if (!visitSet) { visitSet = new Set(); stopFirstVisit.set(st.trip_id, visitSet); }
          const visitKey = `${grp.dayType}:${st.stop_id}`;
          if (!visitSet.has(visitKey)) {
            visitSet.add(visitKey);
            pushAll(st.stop_id);
            // Every visit shapes the pattern; a chained trip's end is not a departure the
            // direction map counts (TTC 63 runs as two trips joined at Ossington, so dropping
            // that stop from the pattern left the two halves sharing no stop).
            if (grp.inGroup) {
              addStretchVisit(gKey, st.trip_id, { stopId: st.stop_id, minutes: mins, seq: Number(st.stop_sequence), overnightOnly: night || undefined, counted: chainedEnd === undefined ? undefined : false, final: isTripFinalStop(st.trip_id, st.stop_sequence) || undefined });
            }
            // Propagate to parent station so it also gets headways (only count first visit to parent per trip)
            const parentVisitKey = parentId ? `${grp.dayType}:${parentId}` : null;
            if (parentId && parentVisitKey && !visitSet.has(parentVisitKey)) {
              visitSet.add(parentVisitKey);
              pushAll(parentId);
            }
          }
          const boardKey = `board:${visitKey}`;
          if (boardsAt(st) && !visitSet.has(boardKey)) {
            visitSet.add(boardKey);
            pushTwins(st.stop_id);
            const parentBoardKey = parentId ? `board:${grp.dayType}:${parentId}` : null;
            if (parentId && parentBoardKey && !visitSet.has(parentBoardKey)) {
              visitSet.add(parentBoardKey);
              pushTwins(parentId);
            }
          }
        }
      }
    }
  }

  // CIV-2229 (#1772, Ryan "1"): when each trip of a route direction's day leaves its first stop, over the same trips the
  // reference stops' lists count (inGroup: the direction's representative weekday; a headsign's or shape's own day can be
  // another weekday), so the route's first time is its first boarding. Times are read as the day lists read them.
  // Frequency templates add their generated starts below.
  const tripStartsByGroup = new Map<string, number[]>();
  // #1791: the same starts for the last boarding, with a night-only service's trip before the day window read as the
  // night it ends (CIV-1812's service-day rule, as the night lists read it: CTA writes its after-midnight trips 0:xx under
  // night services, so 0:45 is that day's 12:45 AM, not the morning's).
  const lastStartsByGroup = new Map<string, number[]>();
  const addTripStart = (grp: StopTripGroup, mins: number) => {
    if (!grp.inGroup) return;
    const gKey = `${grp.shortName}::${grp.dirId}::${grp.dayType}`;
    const list = tripStartsByGroup.get(gKey);
    if (list) list.push(mins); else tripStartsByGroup.set(gKey, [mins]);
    const night = mins < SPARKLINE_START_HOUR * 60 && mins < SERVICE_DAY_CUTOFF_MIN && (serviceIdMaxMinute.get(grp.serviceId) ?? Infinity) < SERVICE_DAY_CUTOFF_MIN;
    const late = night ? mins + MINUTES_PER_DAY : mins;
    const lastList = lastStartsByGroup.get(gKey);
    if (lastList) lastList.push(late); else lastStartsByGroup.set(gKey, [late]);
  };
  for (const [tripId, groups] of tripGroupByTripId) {
    const first = frequencyTemplateTripIds.has(tripId) ? undefined : firstDepartureByTripId.get(tripId);
    if (first === undefined) continue;
    for (const grp of groups) addTripStart(grp, first);
  }

  // A thin-shape feature's scoped headline (scopedTerminalHeadline) reads only its own branch:
  // the headsign's trips that serve at least two thirds of the drawn shape's stops, at the
  // shape's last stop. Every trip of a headsign at a shared last stop over-claims a branch that
  // converges there: ttc 94 to Castle Frank runs from Ossington (26 stops) and from Wellesley
  // Station (11 of them), every 19-20 each and every 10 together. A share rather than the first
  // stop, so an early shape that starts at a carhouse still reads its main trips. Built lazily:
  // it fires on few features.
  const branchPoolCache = new Map<string, Map<string, Map<string, number>>>();
  // Built once on first use (#728 reads the pool for every line): stop_times by trip and the
  // trips of each headsign group, so a pool read touches only its own trips.
  let stopTimeIdxByTrip: Map<string, number[]> | null = null;
  let tripsByHsKey: Map<string, string[]> | null = null;
  // Weekday headsign groups over every weekday's trips (not only the representative weekday's),
  // with each trip's service_id, so a pool can be graded on the other weekdays too.
  let weekdayTripsByHsKey: Map<string, Array<[string, string]>> | null = null;
  const buildBranchIndex = () => {
    stopTimeIdxByTrip = new Map();
    const sts = gtfs.stopTimes ?? [];
    for (let i = 0; i < sts.length; i++) {
      const tid = sts[i].trip_id;
      if (frequencyTemplateTripIds.has(tid)) continue;
      let arr = stopTimeIdxByTrip.get(tid);
      if (!arr) { arr = []; stopTimeIdxByTrip.set(tid, arr); }
      arr.push(i);
    }
    const sets = new Map<string, Set<string>>();
    weekdayTripsByHsKey = new Map();
    for (const [tid, grps] of tripGroupByTripId) {
      for (const g of grps) {
        if (!g.headsign) continue;
        const k = `${g.shortName}::${g.dirId}::${g.dayType}::${g.headsign}`;
        if (g.dayType === 'Weekday' && !frequencyTemplateTripIds.has(tid)) {
          let list = weekdayTripsByHsKey.get(k);
          if (!list) { list = []; weekdayTripsByHsKey.set(k, list); }
          list.push([tid, g.serviceId]);
        }
        if (!g.inHeadsign) continue;
        let set = sets.get(k);
        if (!set) { set = new Set(); sets.set(k, set); }
        set.add(tid);
      }
    }
    tripsByHsKey = new Map([...sets].map(([k, set]) => [k, [...set]]));
  };
  /**
   * The other weekdays a Weekday pool must also be graded on (#728): each weekday whose active
   * trips under this headsign differ from the representative weekday's, once per distinct trip
   * set. Phase 1 reads one weekday (the busiest, the earliest on a tie), so a service that runs
   * Tuesday to Friday only is invisible to it (septa T2 and T3: Monday ties Tuesday-Friday at
   * 125 trips, and the Tuesday-Friday service adds a 21-minute gap at 21:38).
   */
  const otherWeekdayPools = (hsKey: string): Array<{ name: DayName; tripIds: Set<string> }> => {
    if (!stopTimeIdxByTrip || !tripsByHsKey) buildBranchIndex();
    const representative = new Set(tripsByHsKey!.get(hsKey) ?? []);
    const all = weekdayTripsByHsKey!.get(hsKey) ?? [];
    const out: Array<{ name: DayName; tripIds: Set<string> }> = [];
    const seen: Set<string>[] = [representative];
    const same = (a: Set<string>, b: Set<string>) => a.size === b.size && [...a].every(id => b.has(id));
    for (const name of WEEKDAYS) {
      const active = activeServiceIdsByCalendarDay.get(name);
      if (!active) continue;
      const tripIds = new Set(all.filter(([, serviceId]) => active.has(serviceId)).map(([tid]) => tid));
      if (tripIds.size === 0 || seen.some(set => same(set, tripIds))) continue;
      seen.push(tripIds);
      out.push({ name, tripIds });
    }
    return out;
  };
  // The destination pool's trips for a drawn line: the headsign's trips serving at least two
  // thirds of the drawn stops, each with its first-visit time at every drawn stop it serves.
  // With fullOuterThird (#728) a trip must also serve every stop of the drawn line's last third,
  // so a variant that reaches the terminal by another road never lifts the tier for riders on
  // the outer stops it skips (camtran 13: 4 of 11 pooled trips skipped outer stops, outer third
  // 180 minutes between buses).
  // #771: with skippable, a trip may also miss one stop of the last third when that stop is in
  // the set (Pace 530 to Galena/Constitution: 8 of 15 weekday trips skip only Constitution
  // House). The caller passes only stops the skipped-stop floor reads, so the skipped stop's
  // own service still bounds the line.
  const branchPoolTrips = (hsKey: string, shapeStopIds: readonly string[], fullOuterThird = false, weekday?: { name: DayName; tripIds: Set<string> }, skippable?: ReadonlySet<string>): Map<string, Map<string, number>> => {
    const cacheKey = `${hsKey}|${weekday ? `${weekday.name}|` : ''}${fullOuterThird ? 'outer|' : ''}${skippable?.size ? `skip:${[...skippable].sort().join(',')}|` : ''}${shapeStopIds.join(',')}`;
    const hit = branchPoolCache.get(cacheKey);
    if (hit) return hit;
    if (!stopTimeIdxByTrip || !tripsByHsKey) buildBranchIndex();
    const shapeStops = new Set(shapeStopIds);
    const served = new Map<string, Map<string, { seq: number; mins: number }>>();
    const sts = gtfs.stopTimes ?? [];
    for (const tid of weekday?.tripIds ?? tripsByHsKey!.get(hsKey) ?? []) {
      for (const i of stopTimeIdxByTrip!.get(tid) ?? []) {
        const st = sts[i];
        const parentId = childToParent.get(st.stop_id);
        const timeStr = st.departure_time || st.arrival_time;
        const mins = timeStr ? t2m(timeStr) : null;
        if (mins == null) continue;
        const seq = Number(st.stop_sequence);
        for (const id of [st.stop_id, parentId]) {
          if (id == null || !shapeStops.has(id)) continue;
          let byStop = served.get(tid);
          if (!byStop) { byStop = new Map(); served.set(tid, byStop); }
          const prev = byStop.get(id);
          if (!prev || seq < prev.seq) byStop.set(id, { seq, mins });
        }
      }
    }
    const outerThird = shapeStopIds.slice(Math.floor(shapeStopIds.length * 2 / 3));
    const trips = new Map<string, Map<string, number>>();
    for (const [tid, byStop] of served) {
      if (!servesMostOfLine(byStop.size, shapeStops.size)) continue;
      if (fullOuterThird) {
        const missed = outerThird.filter(id => !byStop.has(id));
        if (missed.length > 1 || (missed.length === 1 && !skippable?.has(missed[0]))) continue;
      }
      trips.set(tid, new Map([...byStop].map(([id, v]) => [id, v.mins])));
    }
    branchPoolCache.set(cacheKey, trips);
    return trips;
  };
  /** The pool's departure times at one drawn stop (one per trip that serves it). */
  const branchPoolTimesAt = (hsKey: string, shapeStopIds: readonly string[], stopId: string, fullOuterThird = false, weekday?: { name: DayName; tripIds: Set<string> }, skippable?: ReadonlySet<string>): number[] => {
    const times: number[] = [];
    for (const byStop of branchPoolTrips(hsKey, shapeStopIds, fullOuterThird, weekday, skippable).values()) {
      const mins = byStop.get(stopId);
      if (mins != null) times.push(mins);
    }
    return times;
  };
  const branchTerminalTimes = (hsKey: string, shapeStopIds: readonly string[], terminalId: string, fullOuterThird = false, skippable?: ReadonlySet<string>): number[] =>
    branchPoolTimesAt(hsKey, shapeStopIds, terminalId, fullOuterThird, undefined, skippable);

  /**
   * CIV-2233 (#1776): each row's whole-day trip count (departuresInDay, the count the MCP gives as a branch's trips) also
   * counts its trips that end without reaching its end stop (offEndTripsPerRow). Only the count: the hour counts, span
   * and every frequency value keep reading the end stop. A route-direction-day with a counted row that has no stop list
   * is skipped, since its trips can't be told apart.
   */
  const addOffEndTripsToDayCounts = () => {
    const rowsByGroup = new Map<string, GeoJsonFeature[]>();
    for (const [feature, { shortName, dirId, day }] of featureStopHeadwaySlots) {
      if (typeof feature.properties.departuresInDay !== 'number') continue;
      const k = `${shortName}::${dirId}::${day}`;
      const list = rowsByGroup.get(k) ?? rowsByGroup.set(k, []).get(k)!;
      list.push(feature);
    }
    const tripsByGroup = new Map<string, Set<string>>();
    // CIV-3154: each grouped trip's headsign, when its departures go into the headsign maps (the lone-row count below).
    const headsignByGroupTrip = new Map<string, string | null>();
    for (const [tid, grps] of tripGroupByTripId) {
      for (const g of grps) {
        if (!g.inGroup) continue;
        const k = `${g.shortName}::${g.dirId}::${g.dayType}`;
        if (!rowsByGroup.has(k)) continue;
        (tripsByGroup.get(k) ?? tripsByGroup.set(k, new Set()).get(k)!).add(tid);
        if (g.inHeadsign) headsignByGroupTrip.set(`${k}::${tid}`, g.displayHeadsign ?? g.headsign);
      }
    }
    if (tripsByGroup.size === 0) return;
    if (!stopTimeIdxByTrip) buildBranchIndex();
    const sts = gtfs.stopTimes ?? [];
    for (const [k, rows] of rowsByGroup) {
      const rowStops = rows.map(f => (f.properties.stopOrder as string[] | undefined) ?? []);
      if (rowStops.some(order => order.length === 0)) continue;
      const tripStops = [...(tripsByGroup.get(k) ?? [])].map(tid => {
        const headsign = headsignByGroupTrip.has(`${k}::${tid}`) ? headsignByGroupTrip.get(`${k}::${tid}`) : undefined;
        const served = new Set<string>();
        let start = Infinity;
        for (const i of stopTimeIdxByTrip!.get(tid) ?? []) {
          const id = sts[i].stop_id;
          served.add(id);
          const parent = childToParent.get(id);
          if (parent) served.add(parent);
          const timeStr = sts[i].departure_time || sts[i].arrival_time;
          const mins = timeStr ? t2m(timeStr) : null;
          if (mins != null && mins < start) start = mins;
        }
        return { served, start, headsign };
      }).filter(t => t.served.size > 0);
      offEndTripsPerRow(rowStops, tripStops.map(t => t.served)).forEach((n, i) => {
        if (n > 0) rows[i].properties.departuresInDay = (rows[i].properties.departuresInDay as number) + n;
      });
      // CIV-3154: a lone row counts every trip of its group with its own headsign that runs most of its line.
      if (rows.length === 1) {
        const rowHeadsign = (rows[0].properties.headsign as string | null | undefined) ?? null;
        const own = tripStops.filter(t => Number.isFinite(t.start) && t.headsign !== undefined && t.headsign === rowHeadsign);
        const lone = loneRowTripCount(rowStops[0], own);
        if (lone > (rows[0].properties.departuresInDay as number)) rows[0].properties.departuresInDay = lone;
      }
    }
  };

  const pushUnique = (map: Map<string, Map<string, number[]>>, key: string, stopId: string, mins: number) => {
    let stopMap = map.get(key);
    if (!stopMap) { stopMap = new Map(); map.set(key, stopMap); }
    const arr = stopMap.get(stopId) ?? [];
    if (!arr.includes(mins)) arr.push(mins);
    stopMap.set(stopId, arr);
  };
  const pushUniqueTwin = (twin: Map<string, number[]>, stopId: string, mins: number) => {
    const arr = twin.get(stopId) ?? [];
    if (!arr.includes(mins)) arr.push(mins);
    twin.set(stopId, arr);
  };
  const addFrequencyDeparture = (grp: StopTripGroup, stopId: string, mins: number, pickupAllowed = true) => {
    const groupKey = `${grp.shortName}::${grp.dirId}::${grp.dayType}`;
    if (grp.inGroup) pushUnique(stopDepsByGroup, groupKey, stopId, mins);
    if (grp.dayType === 'Weekday' && mins < MONDAY_MORNING_END_MIN && mondayServiceIds.has(grp.serviceId)) pushUnique(mondayMorningByGroup, groupKey, stopId, mins);
    if (grp.headsign && grp.inHeadsign) pushUnique(stopDepsByHeadsignGroup, `${grp.shortName}::${grp.dirId}::${grp.dayType}::${grp.headsign}`, stopId, mins);
    if (grp.shapeId && grp.inShape) pushUnique(stopDepsByShapeGroup, `${grp.shapeId}::${grp.dayType}`, stopId, mins);
    // CIV-1071: a drop-off-only frequency visit is no departure in the twins.
    if (grp.inGroup && pickupAllowed) pushUniqueTwin(departureTwin(stopDepsByGroup, groupKey), stopId, mins);
    if (grp.headsign && grp.inHeadsign && pickupAllowed) pushUniqueTwin(departureTwin(stopDepsByHeadsignGroup, `${grp.shortName}::${grp.dirId}::${grp.dayType}::${grp.headsign}`), stopId, mins);
    if (grp.shapeId && grp.inShape && pickupAllowed) pushUniqueTwin(departureTwin(stopDepsByShapeGroup, `${grp.shapeId}::${grp.dayType}`), stopId, mins);
    if (grp.shapeId && grp.inShape && pickupAllowed) markBoardable(`${grp.shapeId}::${grp.dayType}`, stopId);
    const smKey = sharedMemberKey(grp);
    if (smKey && grp.inGroup && pickupAllowed) pushUnique(stopDepsBySharedMember, smKey, stopId, mins);
    const rushKey = rushMemberKey(grp);
    if (rushKey && grp.inGroup && pickupAllowed) pushUnique(stopDepsByRushMember, rushKey, stopId, mins);
    const roKey = readOnlyMemberKey(grp);
    if (roKey && grp.inGroup && pickupAllowed) pushUnique(stopDepsByReadOnlyMember, roKey, stopId, mins);
    if (mins < SERVICE_DAY_CUTOFF_MIN && (serviceIdMaxMinute.get(grp.serviceId) ?? Infinity) < SERVICE_DAY_CUTOFF_MIN) {
      const shifted = mins + MINUTES_PER_DAY;
      if (grp.inGroup) pushUnique(stopDepsByGroupNight, groupKey, stopId, shifted);
      if (grp.headsign && grp.inHeadsign) pushUnique(stopDepsByHeadsignGroupNight, `${grp.shortName}::${grp.dirId}::${grp.dayType}::${grp.headsign}`, stopId, shifted);
    }
  };
  // Group rows by trip (file order) so overlapping windows on one trip can be
  // deduplicated, then group templates by route/service/direction/stop pattern
  // so windows that repeat the feed's own timetable are skipped (#711).
  const frequencyRowsByTripId = new Map<string, FrequencyWindow[]>();
  for (const frequency of gtfs.frequencies ?? []) {
    // Same row validity as route level (transit-phase1), so both agree on
    // each trip's row count for the single-row rule (#706).
    const window = parseFrequencyWindow(frequency);
    if (!window) continue;
    const rows = frequencyRowsByTripId.get(frequency.trip_id) ?? [];
    rows.push(window);
    frequencyRowsByTripId.set(frequency.trip_id, rows);
  }
  // Templates and timetable trips are matched on route, service, direction and
  // the exact stop pattern, so short turns and other variants never vouch for
  // a template they do not repeat.
  const stopPatternByTripId = (tripId: string) =>
    (stopTimesByTripId.get(tripId) ?? [])
      .slice()
      .sort((a, b) => Number(a.stop_sequence) - Number(b.stop_sequence))
      .map(st => st.stop_id)
      .join('>');
  const scheduleKey = (trip: { trip_id: string; route_id: string; service_id: string; direction_id?: string | number | null }) =>
    `${trip.route_id}::${trip.service_id}::${String(trip.direction_id ?? '')}::${stopPatternByTripId(trip.trip_id)}`;
  type FrequencyTemplate = { tripId: string; first: number; tripSpan: number | undefined; windows: FrequencyWindow[]; offsets: number[]; departures: number };
  const templatesByKey = new Map<string, FrequencyTemplate[]>();
  for (const [tripId, windows] of frequencyRowsByTripId) {
    const first = firstDepartureByTripId.get(tripId);
    const trip = tripById.get(tripId);
    if (first === undefined || !trip) continue;
    const last = lastDepartureByTripId.get(tripId);
    const tripSpan = last === undefined ? undefined : last - first;
    const offsets = expandTripFrequencyOffsets(first, windows, tripSpan);
    const key = scheduleKey(trip);
    const list = templatesByKey.get(key) ?? [];
    list.push({ tripId, first, tripSpan, windows, offsets, departures: offsets.length });
    templatesByKey.set(key, list);
  }
  const scheduledStartsByKey = new Map<string, number[]>();
  if (templatesByKey.size > 0) {
    const templateRoutes = new Set([...frequencyRowsByTripId.keys()].map(tripId => tripById.get(tripId)?.route_id));
    for (const trip of gtfs.trips ?? []) {
      if (frequencyRowsByTripId.has(trip.trip_id) || !templateRoutes.has(trip.route_id)) continue;
      const key = scheduleKey(trip);
      if (!templatesByKey.has(key)) continue;
      const first = firstDepartureByTripId.get(trip.trip_id);
      if (first === undefined) continue;
      const starts = scheduledStartsByKey.get(key) ?? [];
      starts.push(first);
      scheduledStartsByKey.set(key, starts);
    }
  }
  for (const [key, templates] of templatesByKey) {
    // A single-trip row (#702) is a trip, not a template, so it never repeats
    // the timetable: cue-bus TL-2's 05:50-06:21 row holds the 06:00 timetable
    // start but is its own 05:50 departure. Its literal stop_times no longer
    // stand in for it (#721), so dropping it would lose a real trip.
    const repeated = windowsRepeatedByTimetable(
      templates.map(template => ({ ...template, windows: template.windows.filter(window => !isSingleTripWindow(window, template.tripSpan, template.windows.length)) })),
      scheduledStartsByKey.get(key) ?? [],
    );
    const distinctOffsets = dropCoincidentTemplateDepartures(templates);
    for (const [index, { tripId, first, windows }] of templates.entries()) {
      const allOffsets = distinctOffsets[index];
      const tripStops = stopTimesByTripId.get(tripId);
      const groups = tripGroupByTripId.get(tripId);
      const droppedWindows = windows.filter(window => repeated.has(window));
      // Departures inside a window the timetable already lists are counted by
      // the stop_times pass; every other window keeps its generated service.
      const offsets = droppedWindows.length === 0
        ? allOffsets
        : allOffsets.filter(offset => !droppedWindows.some(window => first + offset >= window.start && first + offset < window.end));
      if (!tripStops || !groups || offsets.length === 0) continue;
      // Every visit marks the stop boardable, not only the first counted one, as the stop_times pass does
      // (CIV-224): a loop terminal whose first-listed visit is drop-off only still boards on the other.
      for (const st of tripStops) {
        if (!boardsAt(st)) continue;
        const parentId = childToParent.get(st.stop_id);
        for (const grp of groups) {
          if (!grp.shapeId || !grp.inShape) continue;
          markBoardable(`${grp.shapeId}::${grp.dayType}`, st.stop_id);
          if (parentId) markBoardable(`${grp.shapeId}::${grp.dayType}`, parentId);
        }
      }
      const visits = firstVisitStopTimes(tripStops);
      const stretched = isStretchedBlockTrip(tripStops, windows);
      for (const offset of offsets) {
        // Count each station once per trip as well: a trip that serves two
        // platforms of one parent station adds one departure to the station.
        const seenParents = new Set<string>();
        for (const st of visits) {
          const literal = t2m(st.departure_time || st.arrival_time);
          if (literal === null) continue;
          // A stretched block's literal times are not run-time offsets: every
          // timed stop gets the generated start itself (run time unknown).
          const base = stretched ? first : literal;
          const mins = base + offset;
          const parentId = childToParent.get(st.stop_id);
          const countParent = parentId !== undefined && !seenParents.has(parentId);
          if (parentId) seenParents.add(parentId);
          for (const grp of groups) {
            const pickupAllowed = boardsAt(st);
            addFrequencyDeparture(grp, st.stop_id, mins, pickupAllowed);
            if (st === visits[0]) addTripStart(grp, mins);
            if (grp.inGroup) {
              const night = mins < SERVICE_DAY_CUTOFF_MIN && (serviceIdMaxMinute.get(grp.serviceId) ?? Infinity) < SERVICE_DAY_CUTOFF_MIN;
              addStretchVisit(`${grp.shortName}::${grp.dirId}::${grp.dayType}`, `${tripId}@${offset}`, { stopId: st.stop_id, minutes: mins, seq: Number(st.stop_sequence), overnightOnly: night || undefined, final: isTripFinalStop(tripId, st.stop_sequence) || undefined });
            }
            if (countParent) addFrequencyDeparture(grp, parentId!, mins, pickupAllowed);
            else if (parentId && pickupAllowed && grp.shapeId && grp.inShape) markBoardable(`${grp.shapeId}::${grp.dayType}`, parentId);
          }
        }
      }
    }
  }

  // CIV-2229: every row of a route direction's day carries that slot's first boarding (none when a trip leaves before the
  // day window, as the hours bar reads it).
  for (const [feature, slot] of featureStopHeadwaySlots) {
    const starts = tripStartsByGroup.get(`${slot.shortName}::${slot.dirId}::${slot.day}`);
    if (!starts?.length) continue;
    const first = computeTripStartFirst(starts);
    feature.properties.tripStartFirst = first ?? null;
    // #1791: and its last boarding where trips start, over the same trips.
    const lastStarts = lastStartsByGroup.get(`${slot.shortName}::${slot.dirId}::${slot.day}`) ?? starts;
    feature.properties.tripStartLast = computeTripStartLast(lastStarts) ?? null;
  }

  // Unique route short names per stop — more accurate hub detection than raw route_id count,
  // which inflates when agencies use separate IDs per direction or schedule period.
  const uniqueShortsByStop = new Map<string, number>();
  for (const [stopId, rids] of routesByStop) {
    const shorts = new Set<string>();
    for (const rid of rids) {
      shorts.add(routeGroupName(routeById.get(rid), rid));
    }
    uniqueShortsByStop.set(stopId, shorts.size);
  }

  const servedStopIds = new Set((gtfs.stopTimes ?? []).map(st => st.stop_id));
  // CIV-1052: the periods each route visits each stop in, per day type, so the stop card can say a route
  // has no trips there in a period only where the schedule proves it.
  const stopRoutePeriodBits = buildStopRoutePeriodBits({
    trips: gtfs.trips ?? [],
    stopTimesByTripId,
    serviceIdToDayTypes,
    childToParent,
    frequencyRowsByTripId,
    firstDepartureByTripId,
    lastDepartureByTripId,
  });
  // CIV-1305: each stop's GTFS parent_station and that parent's name, so stop cards can keep a
  // station's platforms together. Left out for a stop with no parent and for a parent itself.
  const stopNameByIdForParents = new Map((gtfs.stops ?? []).map(s => [s.stop_id, s.stop_name]));
  for (const stop of gtfs.stops ?? []) {
    // Include child stops referenced in stop_times, AND parent stations whose children
    // gave them routes via the propagation above (AI-117).
    const isServedParent = stop.location_type === '1' && routesByStop.has(stop.stop_id);
    if (!servedStopIds.has(stop.stop_id) && !isServedParent) continue;

    const routeIds = Array.from(routesByStop.get(stop.stop_id) ?? []);
    // Hub: a named station/terminal (location_type=1) or served by 3+ distinct routes.
    // Used to show interchange markers at regional zoom levels (zoom 11–12).
    const uniqueRoutes = uniqueShortsByStop.get(stop.stop_id) ?? 0;
    const isHub = stop.location_type === '1' || uniqueRoutes >= 3;

    stopFeatures.push({
      type: 'Feature',
      geometry: {
        type: 'Point' as any,
        coordinates: [
          Math.round(parseFloat(stop.stop_lon) * 100000) / 100000,
          Math.round(parseFloat(stop.stop_lat) * 100000) / 100000,
        ],
      },
      properties: {
        stopId: stop.stop_id,
        stopName: stop.stop_name,
        stopCode: stop.stop_code || null,
        routeIds,
        routePeriodBits: routeIds.map(rid => stopRoutePeriodBits.get(stop.stop_id)?.get(rid) ?? 0),
        isHub,
        direction: stopDirections.get(stop.stop_id) ?? null,
        ...parentStationProps(stop, stopNameByIdForParents),
      },
    } as any);
  }

  // Resolve per-stop headways + stopOrder onto route features.
  // Use headsign-scoped departures for a feature whenever available. The route-level map is
  // still the fallback for feeds without usable headsigns, but combining branches at shared
  // stops can make a 30-minute route appear to run every 10–15 minutes (NRT 306/318).
  // We project stops onto the specific feature shape and filter by proximity to exclude stops that
  // belong to a different headsign's extension (e.g. Newmarket stops projected onto Bernard Terminal
  // shape would land far off — ~1 km — and get filtered out).
  //
  // MAX_STOP_DEV_DEG: ~500 m tolerance. Covers legitimate stop offsets from simplified shapes
  // (especially GO rail) while excluding stops on a different branch entirely.
  const MAX_STOP_DEV = 0.0045; // degrees; approx 500 m
  const MAX_STOP_DEV2 = MAX_STOP_DEV * MAX_STOP_DEV;

  // CIV-82: pooled values at stops a route direction's patterns really share. Adds new keys
  // only; every value above is unchanged. Each pattern's stop sequence comes from its
  // longest trip that runs on the group's day (first visit per stop).
  const sharedPatternTrip = new Map<string, { poolKey: string; routeId: string; headsigns: Set<string>; tripId: string; stops: number }>();
  for (const trip of gtfs.trips ?? []) {
    const stops = stopTimesByTripId.get(trip.trip_id)?.length ?? 0;
    if (stops < 2) continue;
    for (const grp of tripGroupByTripId.get(trip.trip_id) ?? []) {
      // Same trips as the pooled departures: eligible headsigns on the group's day.
      if (!grp.inGroup || !sharedMemberKey(grp)) continue;
      const member = sharedPatternKey(grp.routeId, grp.headsign, grp.shapeId);
      if (!member) continue;
      const poolKey = `${grp.shortName}::${grp.dirId}::${grp.dayType}`;
      const key = `${poolKey}::${member}`;
      const prev = sharedPatternTrip.get(key);
      // The display headsign: a rail origin's member is told apart by its route variant, as on a bus (CIV-1152).
      if (!prev) sharedPatternTrip.set(key, { poolKey, routeId: grp.routeId, headsigns: new Set([grp.displayHeadsign ?? '']), tripId: trip.trip_id, stops });
      else {
        prev.headsigns.add(grp.displayHeadsign ?? '');
        if (stops > prev.stops) { prev.tripId = trip.trip_id; prev.stops = stops; }
      }
    }
  }
  const sharedPatternsByPool = new Map<string, Array<{ memberKey: string; routeId: string; headsigns: string[]; tripId: string }>>();
  for (const [key, entry] of sharedPatternTrip) {
    const list = sharedPatternsByPool.get(entry.poolKey) ?? [];
    list.push({ memberKey: key.slice(entry.poolKey.length + 2), routeId: entry.routeId, headsigns: [...entry.headsigns].sort(), tripId: entry.tripId });
    sharedPatternsByPool.set(entry.poolKey, list);
  }

  // Patterns of each route group, direction and day, with each pattern's stop sequence: read by
  // the per-stop pools below (#690) and by annotateSharedStretches after the loop.
  const sharedPatternsOf = (poolKey: string): SharedStretchPattern[] => (sharedPatternsByPool.get(poolKey) ?? []).map(pattern => ({
    memberKey: pattern.memberKey,
    routeId: pattern.routeId,
    headsigns: pattern.headsigns,
    stopOrder: firstVisitStopTimes(stopTimesByTripId.get(pattern.tripId) ?? []).map(st => st.stop_id),
  }));
  // #690: which patterns pool with a feature's own pattern at each station, per route group.
  const stopSharersByPool = new Map<string, ReadonlyMap<string, StopSharers>>();
  const stopSharersFor = (poolKey: string): ReadonlyMap<string, StopSharers> => {
    let hit = stopSharersByPool.get(poolKey);
    if (!hit) { hit = patternPools(sharedPatternsOf(poolKey), stopsById, childToParent); stopSharersByPool.set(poolKey, hit); }
    return hit;
  };
  // CIV-850: each rush-hour-only bus pattern's stop sequence (its longest trip on the day, as
  // sharedPatternTrip), and the pool members it reads at each station: only inside a run that
  // serves every stop of the member between its ends (contiguousSharedRuns), so a skip-stop
  // express never reads its local. The shared pool and its sharers are not changed.
  const rushPatternTrip = new Map<string, { tripId: string; stops: number }>();
  for (const trip of gtfs.trips ?? []) {
    const stops = stopTimesByTripId.get(trip.trip_id)?.length ?? 0;
    if (stops < 2) continue;
    for (const grp of tripGroupByTripId.get(trip.trip_id) ?? []) {
      if (!grp.inGroup) continue;
      const key = rushMemberKey(grp);
      if (!key) continue;
      const prev = rushPatternTrip.get(key);
      if (!prev || stops > prev.stops) rushPatternTrip.set(key, { tripId: trip.trip_id, stops });
    }
  }
  const rushSharersFor = (poolKey: string, rushMember: string): StopSharers | undefined => {
    const own = rushPatternTrip.get(`${poolKey}::${rushMember}`);
    if (!own) return undefined;
    const station = (stopId: string) => childToParent.get(stopId) ?? stopId;
    const ownStops = firstVisitStopTimes(stopTimesByTripId.get(own.tripId) ?? []).map(st => st.stop_id);
    const ownStations = ownStops.map(station);
    const out = new Map<string, Set<string>>();
    for (const pattern of sharedPatternsOf(poolKey)) {
      const otherStations = pattern.stopOrder.map(station);
      for (const [from, to] of contiguousSharedRuns(ownStations, otherStations, stopsById, ownStops)) {
        for (let i = from; i <= to; i++) {
          const set = out.get(ownStations[i]) ?? new Set<string>();
          set.add(pattern.memberKey);
          out.set(ownStations[i], set);
        }
      }
    }
    return out.size > 0 ? out : undefined;
  };
  // CIV-3928: each read-only pattern's stop sequence (its longest trip on the day, as sharedPatternTrip), and who pools
  // into it at each station: the shared pool's patterns and the other read-only patterns of the route direction, by the
  // same rule (computeStopSharers). Read-only members are prefixed so they never collide with a shared member's key, and
  // only the read-only owner's own entry is read: no shared pattern ever reads a read-only one.
  const READ_ONLY = 'ro|';
  const readOnlyPatternTrip = new Map<string, { poolKey: string; routeId: string; headsigns: Set<string>; tripId: string; stops: number }>();
  for (const trip of gtfs.trips ?? []) {
    const stops = stopTimesByTripId.get(trip.trip_id)?.length ?? 0;
    if (stops < 2) continue;
    for (const grp of tripGroupByTripId.get(trip.trip_id) ?? []) {
      if (!grp.inGroup || !readOnlyMemberKey(grp)) continue;
      const member = sharedPatternKey(grp.routeId, grp.headsign, grp.shapeId);
      if (!member) continue;
      const poolKey = `${grp.shortName}::${grp.dirId}::${grp.dayType}`;
      const key = `${poolKey}::${member}`;
      const prev = readOnlyPatternTrip.get(key);
      if (!prev) readOnlyPatternTrip.set(key, { poolKey, routeId: grp.routeId, headsigns: new Set([grp.displayHeadsign ?? '']), tripId: trip.trip_id, stops });
      else {
        prev.headsigns.add(grp.displayHeadsign ?? '');
        if (stops > prev.stops) { prev.tripId = trip.trip_id; prev.stops = stops; }
      }
    }
  }
  const readOnlySharersByPool = new Map<string, ReadonlyMap<string, StopSharers>>();
  const readOnlySharersFor = (poolKey: string, member: string): StopSharers | undefined => {
    let hit = readOnlySharersByPool.get(poolKey);
    if (!hit) {
      const readOnlyPatterns: SharedStretchPattern[] = [];
      for (const [key, entry] of readOnlyPatternTrip) {
        if (entry.poolKey !== poolKey) continue;
        readOnlyPatterns.push({
          memberKey: READ_ONLY + key.slice(poolKey.length + 2), routeId: entry.routeId, headsigns: [...entry.headsigns].sort(),
          stopOrder: firstVisitStopTimes(stopTimesByTripId.get(entry.tripId) ?? []).map(st => st.stop_id),
        });
      }
      const patterns = [...sharedPatternsOf(poolKey), ...readOnlyPatterns];
      const pools = readOnlyPatterns.length > 0 ? patternPools(patterns, stopsById, childToParent) : new Map<string, StopSharers>();
      // CIV-918's rule for a destination row: it reads only its own destination's buses. A read-only row keeps, at each
      // stop, only the sharers that run under one of its own destinations (NJT 1 to Jersey City Journal Square read every
      // 22 at Eastbound Market St Under Bridge from the route's buses to Penn Station and Kearny; its own are every 40).
      const headsignsOf = new Map(patterns.map(pattern => [pattern.memberKey, new Set(pattern.headsigns)]));
      hit = new Map([...pools].filter(([key]) => key.startsWith(READ_ONLY)).map(([key, sharers]) => {
        const own = headsignsOf.get(key) ?? new Set<string>();
        const kept = new Map<string, ReadonlySet<string>>();
        for (const [stopId, others] of sharers) {
          const same = new Set([...others].filter(other => [...(headsignsOf.get(other) ?? [])].some(h => own.has(h))));
          if (same.size > 0) kept.set(stopId, same);
        }
        return [key, kept as StopSharers];
      }));
      readOnlySharersByPool.set(poolKey, hit);
    }
    return hit.get(READ_ONLY + member);
  };
  const readOnlyDepsOf = (poolKey: string) => (key: string) => key.startsWith(READ_ONLY)
    ? stopDepsByReadOnlyMember.get(`${poolKey}::${key.slice(READ_ONLY.length)}`)
    : stopDepsBySharedMember.get(`${poolKey}::${key}`);

  // #896: each trip's first departure, per route direction, day and headsign (frequency templates
  // excluded), built once when a night route needs it.
  let headsignTripStartsByKey: Map<string, number[]> | null = null;
  const headsignTripStarts = (key: string): number[] | undefined => {
    if (!headsignTripStartsByKey) {
      headsignTripStartsByKey = new Map();
      const seen = new Set<string>();
      // A chained continuation (#341) starts where the same bus just ended a trip under the same
      // headsign: one bus, not a second departure. Its start is left out.
      const chainedEndsAt = new Map<string, number[]>();
      for (const [key, sameHeadsign] of chainedTripEnds) {
        if (!sameHeadsign) continue;
        const [endingTrip, stopId] = key.split('|');
        const route = tripById.get(endingTrip)?.route_id;
        const end = stopTimesByTripId.get(endingTrip)?.find(st => st.stop_id === stopId);
        const arrive = end ? t2m(end.arrival_time || end.departure_time || '') : null;
        if (route == null || arrive == null) continue;
        const k = `${route}|${stopId}`;
        chainedEndsAt.set(k, [...(chainedEndsAt.get(k) ?? []), arrive]);
      }
      const isContinuation = (tripId: string, start: number): boolean => {
        const trip = tripById.get(tripId);
        const first = [...(stopTimesByTripId.get(tripId) ?? [])].sort((a, b) => Number(a.stop_sequence) - Number(b.stop_sequence))[0];
        if (!trip || !first) return false;
        return (chainedEndsAt.get(`${trip.route_id}|${first.stop_id}`) ?? [])
          .some(arrive => start >= arrive && start - arrive <= CHAINED_TRIP_MAX_LAYOVER_MIN);
      };
      for (const [tripId, groups] of tripGroupByTripId) {
        const start = firstDepartureByTripId.get(tripId);
        if (start === undefined || frequencyTemplateTripIds.has(tripId) || isContinuation(tripId, start)) continue;
        for (const grp of groups) {
          if (!grp.headsign || !grp.inHeadsign) continue;
          const k = `${grp.shortName}::${grp.dirId}::${grp.dayType}::${grp.headsign}`;
          // A trip counts once per key (keyed by trip, not time: two trips can leave together).
          if (seen.has(`${k}|${tripId}`)) continue;
          seen.add(`${k}|${tripId}`);
          const list = headsignTripStartsByKey.get(k) ?? [];
          list.push(start);
          headsignTripStartsByKey.set(k, list);
        }
      }
    }
    return headsignTripStartsByKey.get(key);
  };

  // #899: each route direction's midday wait (the longest wait in 09:00-15:00) at its best-served
  // stop, from every trip the direction runs that day (stopDepsByGroup), so a timetable split over
  // shapes (TTC 191 changes shape at noon), a thin drawn pattern (SEPTA 98 to Norristown) or a
  // synthesized loop direction (North Bay 4) still reads as all-day service, while a direction
  // whose trips leave every stop with a long midday wait (an AM run ending at 09:10, one stray
  // midday trip) does not. Read by the all-day filter cap in shared/worstDirection.ts.
  const directionMiddayWaitByKey = new Map<string, number | null>();
  const directionMiddayWait = (key: string): number | null => {
    if (directionMiddayWaitByKey.has(key)) return directionMiddayWaitByKey.get(key)!;
    let best: number | null = null;
    for (const times of stopDepsByGroup.get(key)?.values() ?? []) {
      const wait = computePeriodCoverageHeadways(times).midday ?? null;
      if (wait != null && (best == null || wait < best)) best = wait;
    }
    directionMiddayWaitByKey.set(key, best);
    return best;
  };
  // #899's inputs for the stretch selector's limited decision and midday cap (step 6), as main
  // reads them: that wait, and whether the direction has a midday reading (a typical midday gap)
  // at any of its stops, as main takes it from any drawn line. Not only at the best-served stop:
  // TransLink 748's least-wait stop has two midday trips, and no reading, while its route stops
  // read every 122.
  const directionMidday899 = (key: string): { wait: number | null; hasReading: boolean } => {
    const wait = directionMiddayWait(key);
    if (wait == null) return { wait, hasReading: false };
    const hasReading = [...(stopDepsByGroup.get(key)?.values() ?? [])].some(times => computePeriodHeadways(times).midday != null);
    return { wait, hasReading };
  };

  // CIV-1332 (Ryan, 2026-11-03): a night-only route that ends around 4 AM still runs through the night "if daytime
  // buses start within 90 minutes of their last trip. Riders are covered all night, just by a different route after
  // 4 AM." nightHandoverAt(day, stop, route) answers that for one stop: the departures of other daytime routes at the
  // stop or within NIGHT_HANDOVER_RADIUS_M of it, any in (last, last + NIGHT_HANDOVER_MAX_WAIT_MIN]. tripSets
  // nightServicePasses asks it only for a night-only stretch.
  // CIV-1331 review: the morning after a night is the next calendar day's service, so the night of `day` reads that
  // day's own after-midnight trips (24:00 and later) and the next day's trips moved forward 24 hours: Saturday night
  // hands over to Sunday morning, Sunday night to Monday (Weekday), and a Weekday night to both the Weekday morning
  // (Monday to Thursday nights) and the Saturday morning (Friday night), whichever starts later deciding. Only daytime
  // routes count (routeIsDaytime): another night route's bus is not the daytime service taking over.
  // Friday night (CIV-1331 review): the Weekday row stands for Monday to Friday nights, and Friday's morning after is
  // Saturday's service, so a Weekday night must be taken over on both the Weekday and the Saturday morning (the
  // stricter of the two: the later start decides).
  const DAYTIME_TAKEOVER_START_MIN = 5 * 60;
  const DAYTIME_TAKEOVER_END_MIN = 7 * 60 + 30;
  const NEXT_SERVICE_DAYS: Record<string, readonly string[]> = { Weekday: ['Weekday', 'Saturday'], Saturday: ['Sunday'], Sunday: ['Weekday'] };
  /**
   * CIV-1331: a route takes over from a night route when, at some stop that day, it runs regular daytime service (more
   * than NIGHT_ONLY_MAX_DAY_DEPARTURES departures 9 AM to 10 PM, nightOnlyStretch's hours) or its morning service starts
   * there between 5:00 and 7:30 with no bus from 2:00 to 5:00 (early-morning and peak routes, which are the ones that take
   * over; a night route's own tail after 5:00 has night buses before it and does not count).
   */
  const isDaytimeTakeover = (times: readonly number[]): boolean =>
    times.filter(t => t >= NIGHT_ONLY_DAY_START_MIN && t < NIGHT_ONLY_DAY_END_MIN).length > NIGHT_ONLY_MAX_DAY_DEPARTURES
    || (times.some(t => t >= DAYTIME_TAKEOVER_START_MIN && t < DAYTIME_TAKEOVER_END_MIN) && !times.some(t => t >= 2 * 60 && t < DAYTIME_TAKEOVER_START_MIN));
  const routeIsDaytime = (() => {
    const cache = new Map<string, boolean>();
    return (route: string, day: string): boolean => {
      const key = `${route}::${day}`;
      let v = cache.get(key);
      if (v === undefined) {
        v = false;
        for (const [gKey, stops] of stopDepsByGroup) {
          if (!gKey.startsWith(`${route}::`) || gKey.slice(gKey.lastIndexOf('::') + 2) !== day) continue;
          for (const times of stops.values()) if (isDaytimeTakeover(times)) { v = true; break; }
          if (v) break;
        }
        cache.set(key, v);
      }
      return v;
    };
  })();
  const handoverTimesByDay = new Map<string, Map<string, Map<string, number[]>>>();
  /**
   * night of `day` followed by the morning of `next` → stop → daytime route → its departures there after midnight, in
   * GTFS minutes of `day`. `next` null: the night is written on the morning's own service day (plain 00:00-05:59
   * times, moved 24 hours by #297), so the morning is `day`'s own and only its trips before 24:00 count.
   */
  const handoverTimes = (day: string, next: string | null): Map<string, Map<string, number[]>> => {
    const cacheKey = `${day}>${next ?? 'same'}`;
    let byStop = handoverTimesByDay.get(cacheKey);
    if (byStop) return byStop;
    byStop = new Map();
    const add = (fromDay: string, pick: (t: number) => number | null) => {
      for (const [key, stops] of stopDepsByGroup) {
        if (key.slice(key.lastIndexOf('::') + 2) !== fromDay) continue;
        const route = key.slice(0, key.indexOf('::'));
        if (!routeIsDaytime(route, fromDay)) continue;
        for (const [stopId, times] of stops) {
          const picked = times.map(pick).filter((t): t is number => t != null);
          if (picked.length === 0) continue;
          let byRoute = byStop!.get(stopId);
          if (!byRoute) { byRoute = new Map(); byStop!.set(stopId, byRoute); }
          byRoute.set(route, [...(byRoute.get(route) ?? []), ...picked]);
        }
      }
    };
    if (next == null) add(day, t => (t < MINUTES_PER_DAY ? t + MINUTES_PER_DAY : null));
    else {
      add(day, t => (t >= MINUTES_PER_DAY ? t : null));
      add(next, t => (t < MINUTES_PER_DAY ? t + MINUTES_PER_DAY : null));
    }
    handoverTimesByDay.set(cacheKey, byStop);
    return byStop;
  };
  const handoverCache = new Map<string, NightHandover | undefined>();
  /** `route`: the night route itself, left out, so its own bus a few stops on is never the handover. */
  const nightHandoverAt = (day: string, stopId: string, route: string): NightHandover | undefined => {
    const cacheKey = `${day}::${route}::${stopId}`;
    if (handoverCache.has(cacheKey)) return handoverCache.get(cacheKey);
    const here = stopsById.get(stopId);
    let result: NightHandover | undefined;
    if (here) {
      // Gathered on first use only: the check runs just for a night-only stretch whose last bus is early.
      // CIV-1331 final review: the morning after depends on how the night is written. Past 24:00 on the evening's
      // service day: the next calendar day's service (Weekday nights: both the Weekday and the Saturday morning, the
      // later start deciding, for Friday). Plain 00:00-05:59 on the morning's own service day: that day's own morning.
      const lists = new Map<string, number[][]>();
      const nearbyFor = (writtenOnMorningDay: boolean): number[][] => {
        const key = writtenOnMorningDay ? 'morning' : 'evening';
        let got = lists.get(key);
        if (got) return got;
        const nexts: (string | null)[] = writtenOnMorningDay ? [null] : [...(NEXT_SERVICE_DAYS[day] ?? [day])];
        got = nexts.map(next => {
          const found: number[] = [];
          for (const [otherId, byRoute] of handoverTimes(day, next)) {
            const there = otherId === stopId ? here : stopsById.get(otherId);
            if (!there || (otherId !== stopId && haversineDistance(here.lat, here.lon, there.lat, there.lon) > NIGHT_HANDOVER_RADIUS_M)) continue;
            for (const [other, times] of byRoute) if (other !== route) found.push(...times);
          }
          return found;
        });
        lists.set(key, got);
        return got;
      };
      result = (last, writtenOnMorningDay) => nearbyFor(writtenOnMorningDay).every(list => list.some(t => t > last && t <= last + NIGHT_HANDOVER_MAX_WAIT_MIN));
    }
    handoverCache.set(cacheKey, result);
    return result;
  };
  // CIV-1384 (Ryan, 2026-11-10): a night belongs to the service day it starts on, so each day's night is its own evening
  // with each morning after it (NEXT_SERVICE_DAYS): a Weekday's with a Weekday's own morning and, on Friday,
  // Saturday's; Saturday's with Sunday's; Sunday's with a Weekday's (Monday). A next day of another type is read from its
  // raw departures at the stop, with its own morning handover; a route-direction that does not run that day leaves this
  // evening's night on its own. A day type the feed has no service on at all (a one-date cut) is not known, so the
  // day's own morning stands in for it, as before.
  let feedDayTypes: Set<string> | null = null;
  const nextDaysAt = (route: string, dirId: string | number, day: string, stopId: string): NextMorning[] => {
    feedDayTypes ??= new Set([...stopDepsByGroup.keys()].map(key => key.slice(key.lastIndexOf('::') + 2)));
    const known = (NEXT_SERVICE_DAYS[day] ?? [day]).filter(next => next !== day && feedDayTypes!.has(next));
    const own = known.length < (NEXT_SERVICE_DAYS[day] ?? [day]).length ? ['own' as const] : [];
    return [...own, ...known.map(next => ({
      // Sunday's evening runs into Monday's morning, not the representative weekday's (mondayMorningByGroup).
      times: (day === 'Sunday' && next === 'Weekday' ? mondayMorningByGroup : stopDepsByGroup).get(`${route}::${dirId}::${next}`)?.get(stopId) ?? [],
      handover: nightHandoverAt(next, stopId, route),
    }))];
  };
  /**
   * CIV-3934 (#2147): the morning after this day's evening at a stop, for the hour bars and the last trip
   * (withNextMorning): the first of NEXT_SERVICE_DAYS, so a Weekday's own morning (the row's own list, `own`),
   * Saturday's Sunday and Sunday's Monday. A next day the feed has no service on stands in with the day's own morning.
   * Another day's morning is read only for a row that runs at night itself (a trip of its own before 3:30, CIV-1764's
   * test), and, for a row read by headsign, only that headsign's trips on the next day: a weekend short-turn or day
   * variant (MTA B82 Saturday to 25 Av, Q54 Saturday; CTA's weekend variants) would otherwise be handed the main route's
   * night trips through their shared end stop. Monday's morning has no headsign list of its own, so a Sunday row keeps
   * Monday's times its headsign also runs on a weekday.
   */
  const nextMorningAt = (route: string, dirId: string | number, day: string, stopId: string, own: readonly number[], headsign?: string | null): readonly number[] => {
    feedDayTypes ??= new Set([...stopDepsByGroup.keys()].map(key => key.slice(key.lastIndexOf('::') + 2)));
    const next = (NEXT_SERVICE_DAYS[day] ?? [day])[0];
    if (next === day || !feedDayTypes.has(next)) return own;
    if (!runsBeforeNightMidpoint(own)) return [];
    const nextAtStop = (day === 'Sunday' && next === 'Weekday' ? mondayMorningByGroup : stopDepsByGroup).get(`${route}::${dirId}::${next}`)?.get(stopId) ?? [];
    if (!headsign) return nextAtStop;
    const ownPattern = new Set(stopDepsByHeadsignGroup.get(`${route}::${dirId}::${next}::${headsign}`)?.get(stopId) ?? []);
    return nextAtStop.filter(t => ownPattern.has(t));
  };

  const rowRunsAtNight = new Map<GeoJsonFeature, boolean>();
  const rowNightStops = new Map<GeoJsonFeature, string[]>();
  // CIV-3928: one row's stop values and row figures. readOnlyPool lets an irregular or span row read the per-stop pool at
  // its own stops (the driver below keeps only that pass's stop values).
  const processStopRow = (feature: GeoJsonFeature, shortName: string, dirId: string, day: string, readOnlyPool: boolean): void => {
    feature.properties.researchFrequentService = { daytime15: false, daytime30: false, extended15: false, extended30: false };
    feature.properties.nightService30 = false;
    feature.properties.nightService60 = false;
    feature.properties.nightService90 = false;
    const gKey = `${shortName}::${dirId}::${day}`;
    // No value, so no cap, without stop data for the direction or when the feed gave the route no
    // direction_id: a synthesized "direction" can be an early and late variant of a one-way loop
    // (Kingston 32: every 30 all day one way, the 04:29-06:17 and 20:15-22:15 trips the other).
    if (stopDepsByGroup.has(gKey) && !gtfs.synthesizedDirectionRouteIds?.has(feature.properties.routeId as string)) {
      feature.properties.directionMiddayWait = directionMiddayWait(gKey);
    }
    const stopMap = stopDepsByGroup.get(gKey);
    if (!stopMap || partialWeekdayFeatures.has(feature)) {
      feature.properties.nightService = false;
      return;
    }
    const featureHeadsign = featureMetricHeadsign(feature);
    const featureRoute = routeById.get(feature.properties.routeId as string);
    // The train destination reading (CIV-2025, #1712): a train line reads its headsign's map first.
    const railFeature = railRouteIds.has(feature.properties.routeId as string);
    const headsignMap = featureHeadsign
      ? stopDepsByHeadsignGroup.get(`${shortName}::${dirId}::${day}::${featureHeadsign}`)
      : undefined;
    // Shape-scoped is the most specific: prefer it whenever this feature's shape has its
    // own departure history, since headsign text can be reused across genuinely different
    // physical patterns (NRT 301/401 reuse one generic headsign for unrelated shapes).
    const featureShape = featureShapeId.get(feature);
    // Weekday: a shape map describes its own served weekday (#710). When the shape does not
    // run on the route direction's representative weekday, the feature's stop and terminal
    // values come from a different day than the rest of the route (capmetro 550: a
    // Friday-only shape won the Weekday headline and its 3-5 Friday trips set it to 240/336
    // instead of the Mon-Thu timetable). Such a feature reads the headsign map instead (on
    // the headsign's own typical weekday), then the group map, as before the weekday union
    // (#595). The skip needs all of:
    // - the shape has fewer than two departures on the group's representative weekday, so a
    //   shape that runs every weekday keeps its own map even when its tie-break picked
    //   another day (TTC: shape Monday, group Tuesday);
    // - it runs on at most two weekdays, or on none of the route's typical weekdays (those
    //   with the representative day's count), so a Mon/Wed/Fri branch keeps its own data
    //   and is never replaced by a shared trunk headsign pool;
    // - it is a fragment of its own day's service (under half the direction's departures
    //   that day). A shape that carries its day, such as cata-state-college VE's Friday
    //   pattern (31 of 32 trips) or LANTA's one shape per weekday, still describes the
    //   route and keeps its own data (#710).
    const groupKey = `${shortName}::${dirId}`;
    const groupWeekday = day === 'Weekday' ? representativeWeekday.group.get(groupKey) : undefined;
    const shapeCountsByWeekday = groupWeekday != null && featureShape ? weekdayCounts.shape.get(featureShape) : undefined;
    const shapeOwnWeekday = featureShape ? representativeWeekday.shape.get(featureShape) : undefined;
    const groupCountsByWeekday = weekdayCounts.group.get(groupKey);
    const typicalWeekdayCount = groupWeekday != null && groupCountsByWeekday != null ? groupCountsByWeekday[WEEKDAYS.indexOf(groupWeekday)] : 0;
    const shapeServedWeekdays = shapeCountsByWeekday ? shapeCountsByWeekday.filter(count => count >= 2).length : 0;
    const shapeOnTypicalWeekday = shapeCountsByWeekday != null && groupCountsByWeekday != null
      && WEEKDAYS.some((_, index) => groupCountsByWeekday[index] === typicalWeekdayCount && shapeCountsByWeekday[index] >= 2);
    const shapeOffRepresentativeDay = groupWeekday != null && shapeCountsByWeekday != null
      && shapeCountsByWeekday[WEEKDAYS.indexOf(groupWeekday)] < 2
      && (shapeServedWeekdays <= 2 || !shapeOnTypicalWeekday)
      && shapeOwnWeekday != null && groupCountsByWeekday != null
      && shapeCountsByWeekday[WEEKDAYS.indexOf(shapeOwnWeekday)] * 2 < groupCountsByWeekday[WEEKDAYS.indexOf(shapeOwnWeekday)];
    // A Weekday feature whose shape is a minor fragment of its own headsign (under half the
    // headsign's departures on the shape's day) and too thin to give any stop a headway would
    // keep the fragment's phase-2 value as its headline, since Step 4 never runs (capmetro
    // 550 SB, fresh feed: CapMetro gives nearly every trip its own shape, and shape 4610,
    // 5 of 16 Mon-Thu Downtown trips, set 222 against a timetable every 45-50). Such a
    // feature reads its own headsign's pool, which is the same displayed destination. Only
    // when the headsign's trips run exactly the shape's stops (the pool has no stop the shape
    // lacks, and every shape stop is served by at least half of the pool's busiest stop), so
    // the shapes are one pattern under different IDs. Branches sharing a headsign (TTC 35A/B
    // to Mount Dennis), short turns and night-route pieces (TTC 354/395) fail this and keep
    // their own data, as does a shape that carries its headsign.
    const ownShapeMap = featureShape ? stopDepsByShapeGroup.get(`${featureShape}::${day}`) : undefined;
    const headsignCountsByWeekday = featureHeadsign ? weekdayCounts.headsign.get(`${shortName}::${dirId}::${featureHeadsign}`) : undefined;
    const ownDayIndex = shapeOwnWeekday != null ? WEEKDAYS.indexOf(shapeOwnWeekday) : -1;
    const shapeIsThinHeadsignFragment = day === 'Weekday' && !shapeOffRepresentativeDay
      && ownShapeMap != null && headsignMap != null && ownDayIndex >= 0
      && shapeCountsByWeekday != null && headsignCountsByWeekday != null
      && shapeCountsByWeekday[ownDayIndex] * 2 < headsignCountsByWeekday[ownDayIndex]
      && (() => {
        const busiest = Math.max(0, ...[...headsignMap.values()].map(times => times.length));
        return busiest > 0
          && [...ownShapeMap.keys()].every(stopId => (headsignMap.get(stopId)?.length ?? 0) * 2 >= busiest)
          && [...headsignMap.keys()].every(stopId => ownShapeMap.has(stopId))
          // The pool must have daytime service of its own (midday or PM peak), so a night
          // route's pre-dawn pieces never become a daytime headline (TTC 354: 30 -> 10).
          && [...headsignMap.values()].some(times => {
            const sorted = [...times].sort((a, b) => a - b);
            return headlineWindowValue(sorted, { allDay: false }) != null;
          });
      })()
      && ![...ownShapeMap.values()].some(times => {
        const sorted = [...times].sort((a, b) => a - b);
        return headlineWindowValue(sorted) != null;
      });
    const shapeMap = !shapeOffRepresentativeDay && !shapeIsThinHeadsignFragment ? ownShapeMap : undefined;
    // A shape-scoped map prevents unrelated branches from being combined. A train line reads its destination first (the
    // train destination reading, CIV-2025 #1712): rail feeds publish several shapes for one line and destination (short
    // turns, stopping patterns, timetable variants), and the same-destination pool keeps service that would otherwise
    // disappear when one shape wins feature deduplication (NYC 1 from 238 St, MARC, TTC Lines 1 and 2 evening).
    const ownMetricStopMap = railFeature
      ? (headsignMap ?? shapeMap ?? stopMap)
      : (shapeMap ?? headsignMap ?? stopMap);
    // CIV-226: remapped below (platformsAsStation) once the stop values say which platforms are drawn.
    let metricStopMap: Map<string, number[]> = ownMetricStopMap;
    // #690: the stop values below read what serves each stop, not only the drawn pattern. At
    // every stop where another pattern of this route direction pools with the feature's own
    // (computeStopSharers: an aligned shared run, or a same-destination variant), the stop's
    // departures are the merged lists. Only when the feature reads its own pattern's map (its
    // shape, or its headsign for a train line): a feature that fell back to the headsign or group
    // map already pools, and would double-count. Night service, the headline and the tier keep
    // reading the own map or the branch-scoped destination pool (pooledHeadlineTimes).
    const poolKey = `${shortName}::${dirId}::${day}`;
    const ownMember = readsSharedPool(feature)
      ? sharedPatternKey(feature.properties.routeId as string, featureHeadsign, featureShape)
      : null;
    const ownIsPattern = railFeature ? (headsignMap != null && ownMetricStopMap === headsignMap) : (shapeMap != null && ownMetricStopMap === shapeMap);
    // CIV-3928: an irregular or span row whose headsign is in no shared pool reads the pool read-only at its own stops.
    const readOnlyMember = readOnlyPool && !ownMember && ownIsPattern && !partialWeekdayFeatures.has(feature) && !rushHourOnlyFeatures.has(feature) && readsPoolReadOnly(feature)
      ? sharedPatternKey(feature.properties.routeId as string, featureHeadsign, featureShape)
      : null;
    const readOnlyOwnDeps = readOnlyMember ? stopDepsByReadOnlyMember.get(`${poolKey}::${readOnlyMember}`) : undefined;
    const readOnlySharers = readOnlyMember && readOnlyOwnDeps ? readOnlySharersFor(poolKey, readOnlyMember) : undefined;
    const poolFor = (map: Map<string, number[]>) => ownMember && ownIsPattern && stopDepsBySharedMember.has(`${poolKey}::${ownMember}`)
      ? buildPooledStopMap(map, stopSharersFor(poolKey).get(ownMember), key => stopDepsBySharedMember.get(`${poolKey}::${key}`), childToParent,
        stopDepsBySharedMember.get(`${poolKey}::${ownMember}`))
      : readOnlySharers
        ? buildPooledStopMap(map, readOnlySharers, readOnlyDepsOf(poolKey), childToParent, readOnlyOwnDeps)
        : null;
    let pooled = poolFor(metricStopMap);
    let stopMetricMap: Map<string, number[]> = pooled?.map ?? metricStopMap;
    // Drop-off-only stops of the drawn shape (#879): own stop times all pickup_type 1. Only
    // when the feature reads its own shape map; a headsign or group fallback already pools.
    const dropOffOnlyStops: ReadonlySet<string> = !railFeature && featureShape && shapeMap != null && ownMetricStopMap === shapeMap
      ? new Set([...shapeMap.keys()].filter(stopId => !(boardableStopsByShape.get(`${featureShape}::${day}`)?.has(stopId))))
      : new Set();
    // CIV-209: a drawn stop's per-stop answers (boards, has a reading, grades) come from stopReading (drawnStops.ts). It reads
    // stopMetricMap live, so a stop's reading follows the list the line reads once pooling settles.
    const readStop = (stopId: string) => stopReading(stopId, { times: stopMetricMap.get(stopId), dropOffOnly: dropOffOnlyStops });
    // A drawn stop's map grade (stopTiers), one function: riders can board there (stopReading's gradeable) and its
    // departures pass the every-gap grade. The worst-stop floors read stopReading's countsInFloor (floorStop below), the
    // same boarding and burst tests. Memoised per stop list: it reads stopMetricMap and allStopHw live, which pooling
    // replaces once.
    let stopGradeMemo: { list: Map<string, number[]>; hw: Record<string, number>; grades: Map<string, string | null> } | null = null;
    const stopGrade = (stopId: string): string | null => {
      if (!stopGradeMemo || stopGradeMemo.list !== stopMetricMap || stopGradeMemo.hw !== allStopHw) stopGradeMemo = { list: stopMetricMap, hw: allStopHw, grades: new Map() };
      const memo = stopGradeMemo.grades;
      if (!memo.has(stopId)) memo.set(stopId, gradeStop(stopId));
      return memo.get(stopId)!;
    };
    function gradeStop(stopId: string): string | null {
      // A drop-off-only stop has arrivals, not departures: its value stays on the stop
      // card, but it is not graded (#879: RFTA L's terminal read the drawn shape's hourly
      // arrivals while all 37 trips of the destination end there every 30).
      if (!readStop(stopId).gradeable) return null;
      const times = stopMetricMap.get(stopId);
      if (!times || times.length === 0) return null;
      const headway = allStopHw[stopId];
      if (headway == null) return null;
      const graded = scopedTerminalHeadline(times, day as DayType, featureRoute?.route_type ?? '');
      // More service never lowers a grade: the own pattern's list is graded too and the
      // better grade stands. Own every 15 from 07:00 to 19:00 plus a sibling every 15 from
      // 20:00 to 22:00 merged to a list with a 19:00-20:00 hole and graded 60; that hole is
      // the edge of the own service, not a gap in it.
      const ownTimes = metricStopMap.get(stopId);
      const ownGraded = ownTimes && ownTimes !== times ? scopedTerminalHeadline(ownTimes, day as DayType, featureRoute?.route_type ?? '') : null;
      const best = [graded?.tier, ownGraded?.tier].filter((t): t is string => t != null)
        .sort((a, b) => (TIER_RANK[a] ?? 99) - (TIER_RANK[b] ?? 99))[0];
      // No every-gap grade (a hole breaks the sustained sample): no stop grade. The
      // headway's own tier never stands in for it, so a stop with a 100-minute hole is not
      // graded 20 on its usual wait.
      if (best == null) return null;
      // The headway cap reads the grading scale, 5 and 8 included: a 4-minute people mover
      // graded 5 at every stop was capped to the public scale's 10 and the worst-stop rule
      // took the line from 5 to 10.
      const byHeadway = headwayToTierOn(headway, TIER_MAXES);
      return (TIER_RANK[best] ?? 99) > (TIER_RANK[byHeadway] ?? 99) ? best : byHeadway;
    }

    // Night Service must be evaluated before the daytime stop-headway bail-outs below: a
    // genuinely overnight-only route has no 9am–7pm data, so allStopHw would otherwise be empty
    // and the feature would exit before ever receiving a true flag. Use the same shape/headsign-
    // scoped map selected for the feature's other metrics. Using the route-level map here can
    // pool departures from a different branch/pattern and make a route appear to cover the
    // whole 2am–6am window when this rendered pattern does not (#518).
    const isMapless = feature.geometry.type !== 'LineString';
    // Mapless: order stops by the representative trip's stop_sequence. Stops that trip does not
    // serve (other patterns pooled into the same metric map) follow in first-seen order.
    const representativeSequence = isMapless ? (maplessStopSequence.get(feature) ?? []) : [];
    const representativeStopIds = new Set(representativeSequence);
    const metricStopIdSet = new Set([...metricStopMap.keys()].filter(stopId => stopsById.has(stopId)));
    const metricStopIds = isMapless
      ? [
          ...representativeSequence.filter(stopId => metricStopIdSet.has(stopId)),
          ...[...metricStopIdSet].filter(stopId => !representativeStopIds.has(stopId)),
        ]
      : [];
    const maplessStopProjection = metricStopIds.map((stopId, index) => ({
      stopId,
      t: metricStopIds.length <= 1 ? 0 : index / (metricStopIds.length - 1),
      dev2: 0,
    }));
    const shapePts: [number, number][] = feature.geometry.type === 'LineString'
      ? feature.geometry.coordinates.map(([lon, lat]) => [lat, lon])
      : [];
    // The row's own end stops: stops with departures in its own metric map, projected onto its
    // shape. Projecting every stop the direction serves picked stops of other patterns that have
    // no times in this map, so the check failed automatically (TTC 301 westbound to Long Branch
    // ended on stop 13944, never on its own 6523).
    const nightShapeStops = isMapless
      ? maplessStopProjection
      : projectStopsOntoShape([...metricStopMap.keys()], stopsById, shapePts).filter(p => p.dev2 <= MAX_STOP_DEV2);
    const nightEndpointStopIds = [...new Set([
      nightShapeStops[0]?.stopId,
      nightShapeStops.at(-1)?.stopId,
    ].filter((id): id is string => id != null))];
    const handoverAt = (stopId: string) => nightHandoverAt(day, stopId, shortName);
    const nextAt = (stopId: string) => nextDaysAt(shortName, dirId, day, stopId);
    feature.properties.nightService30 = hasNightServiceAtShapeEndpoints(
      nightEndpointStopIds,
      metricStopMap,
      stopDepsByGroupNight.get(gKey),
      30,
      handoverAt,
      nextAt,
    );
    feature.properties.nightService60 = hasNightServiceAtShapeEndpoints(
      nightEndpointStopIds,
      metricStopMap,
      stopDepsByGroupNight.get(gKey),
      60,
      handoverAt,
      nextAt,
    );
    // CIV-1329: the 90 tier from the same call as 30 and 60, never a separate count.
    feature.properties.nightService90 = hasNightServiceAtShapeEndpoints(
      nightEndpointStopIds,
      metricStopMap,
      stopDepsByGroupNight.get(gKey),
      NIGHT_GRADES[NIGHT_GRADES.length - 1],
      handoverAt,
      nextAt,
    );
    feature.properties.nightService = feature.properties.nightService60;
    // Frequency focus step 4: whether this row itself runs at night: more than half of its own
    // stops get departures across the 2-5am window's midpoint, from any trip of the direction
    // (CTA 77's westbound owl runs on a pattern that is not drawn and turns short of the rows' end
    // stops). The route verdict comes from the stretches after the loop; only rows that run at
    // night are lit, so a row that is mostly a branch whose owl ends at 2:17 is not drawn as
    // all-night service.
    {
      const own = nightShapeStops.map(({ stopId }) => stopId);
      const atNight = own.filter(stopId => runsAcrossNightMidpoint(
        nightServiceDepartureTimes(stopMap.get(stopId) ?? [], stopDepsByGroupNight.get(gKey)?.get(stopId) ?? []),
      ));
      rowRunsAtNight.set(feature, own.length > 0 && atNight.length * 2 > own.length);
      rowNightStops.set(feature, atNight);
    }

    // Step 1: compute all-day, per-period, and per-hour headways for every stop in the route+dir group.
    // CIV-1071: run once on the served lists (every value and structure below) and once on their
    // departure twins (only the stop values the feature publishes).
    const computeStopValues = (stopMetricMap: Map<string, number[]>, metricStopMap: Map<string, number[]>, pooled: ReturnType<typeof buildPooledStopMap> | null) => {
      const allStopHw: Record<string, number> = {};
      // The same all-day and midday values on the plain median. Step 4's branch decision reads
      // these, so the alternating-gap reading only ever raises a headline (#772).
      const allStopHwPlain: Record<string, number> = {};
      const allStopMiddayHwPlain: Record<string, number> = {};
      const allStopPeriodHw: Record<string, Partial<Record<PeriodKey, number>>> = {};
      // #897: a stop's overnight value withheld as a sparse window, by stop.
      const sparseOvernightStopHw: Record<string, number> = {};
      const allStopPeriodCoverageHw: Record<string, HeadwayByPeriod> = {};
      const allStopPeriodMaxGaps: Record<string, HeadwayByPeriodMaxGap> = {};
      const allStopPeriodSustained: Record<string, HeadwayByPeriodSustained> = {};
      const allStopHourHw: Record<string, HeadwayByHour> = {};
      // #771: pooled stops whose pooled reading published nothing and fell back to the drawn
      // pattern's own trips (all-day value, and per period). Other trips serve these stops, so the
      // fallback is not the stop's service and the worst-drawn-stop rule leaves it out.
      const ownFallbackHw = new Set<string>();
      const ownFallbackPeriodHw = new Map<string, Set<PeriodKey>>();
      // The fallback periods where the other patterns add under three departures in the window:
      // the pool adds nothing the pooled rule could read there, so the stop's service is the
      // merged list's plain wait and the worst-drawn-stop rule keeps it (TTC 29's Dufferin Gate
      // Loop pools one departure from a one-trip shape; the pooled rule refused the evening on
      // the own list's 26-minute gap, and the row's evening showed the trunk's 8 over a stop that
      // runs every 16, CIV-221). The floor reads the merged list, not the own list alone, so the
      // one or two pooled departures still count (TriMet 72 Saturday morning at N Anchor &
      // Channel: 3 own and 2 from a same-stop-list shape are every 33, not every 51). The stop's
      // published value and companions still follow the own list, as for any fallback.
      const thinPoolFallbackPeriodHw = new Map<string, Map<PeriodKey, PeriodValue>>();
      // CIV-1072 (Ryan, 2026-11-10): a pooled period the evenness guard refused, with no own
      // value to fall back on, shows its worst wait (the merged list's longest gap) instead of
      // nothing. Published in stopPeriodHeadways only: the route-level steps, stop order, grades
      // and the filter fields never read it, as #690 keeps every pooled value off the route.
      const worstWaitPeriodHw: Record<string, Partial<Record<PeriodKey, number>>> = {};
      // #1667 (Ryan, 2026-11-21, "1"): a pooled period the evenness guard refused that fell back to
      // the own pattern's value (MBTA 16 at Columbia Rd @ Seaver St, PM peak: every 27 from the minor
      // shape alone) shows a range instead: the merged list's typical wait to its longest gap (11-21).
      // Published as the stop's value (the longest gap) and a sparse low end; route values never read it.
      const rangePeriodHw: Record<string, Partial<Record<PeriodKey, [number, number]>>> = {};
      for (const [stopId, times] of stopMetricMap) {
        times.sort((a, b) => a - b);
        // Prefer midday (9–15h) then PM peak (15–19h) rather than a raw all-day window.
        // An all-day median is skewed by peak clusters: Halifax 330 inbound has 9 AM trips
        // in a 105-min window → all-day median gap = 10 min despite no off-peak service.
        // Midday ?? PM peak correctly returns null for AM-peak-only routes, preventing them
        // from appearing with a misleading green dot in the stop card.
        //
        // Falls back further to a raw all-day (6–22h) window only when NEITHER midday nor PM
        // peak found enough departures, rather than nulling the stop out entirely (issue #279).
        // That window uses sustainedMedianHeadwayInWindow, not the plain median, specifically so
        // it doesn't reintroduce the original Halifax 330 bug: a plain all-day median is still
        // robust to a single outlier trip, so a route with a tight AM-peak cluster plus one stray
        // afternoon trip (330 is a rush-hour-only commuter express, not real all-day service)
        // would median right back down to the misleading peak-cluster gap. Rejecting a
        // disproportionate single gap catches that case while still rescuing routes with real,
        // consistent service that simply falls outside 9h–19h (e.g. TTC 32, 5–15min gaps all day).
        // A pooled stop (#690) reads the merged list with the pooled rule (pooledHeadwayInWindow:
        // never better than the mean gap, even gaps only); where that publishes nothing the stop
        // keeps its own pattern's value, as before.
        const isPooled = pooled?.pooledStops.has(stopId) === true;
        const own = isPooled ? [...(metricStopMap.get(stopId) ?? [])].sort((a, b) => a - b) : times;
        let usedOwnFallback = false;
        const windowHw = (start: number, end: number, allDay = false): number | null => {
          usedOwnFallback = false;
          if (isPooled) {
            const v = pooledHeadwayInWindow(times, start, end, MIN_SCHEDULE_DEPARTURES, allDay, own);
            if (v != null) return v;
          }
          const v = allDay
            ? sustainedMedianHeadwayInWindow(own, start, end, MIN_SCHEDULE_DEPARTURES, undefined, true)
            : medianHeadwayInWindow(own, start, end, MIN_SCHEDULE_DEPARTURES, true);
          // The flag describes the window that produced the value: a later window read from the
          // pool clears it, and a window with no value from either list leaves no fallback.
          if (isPooled && v != null) usedOwnFallback = true;
          return v;
        };
        const hw = windowHw(HEADLINE_WINDOWS.midday.start, HEADLINE_WINDOWS.midday.end)   // midday 9–15h
                ?? windowHw(HEADLINE_WINDOWS.pmPeak.start, HEADLINE_WINDOWS.pmPeak.end)   // PM peak 15–19h
                ?? windowHw(HEADLINE_WINDOWS.allDay.start, HEADLINE_WINDOWS.allDay.end, true);   // last resort: raw all-day 6–22h
        if (hw != null) allStopHw[stopId] = hw;

        // The plain values feed the #772 branch decision, which compares the own pattern's stops
        // with a shared terminal: they read the own list at a pooled stop too (ttc 38 weekday: the
        // pooled terminal's plain 7 would have beaten the branch's 15).
        const hwPlain = headlineWindowValue(own);
        if (hwPlain != null) allStopHwPlain[stopId] = hwPlain;
        const middayPlain = periodMedianHeadway(own, 'midday', false);
        if (middayPlain != null) allStopMiddayHwPlain[stopId] = middayPlain;
        if (hw != null && usedOwnFallback) ownFallbackHw.add(stopId);
        const byPeriod: Partial<Record<PeriodKey, number>> = {};
        for (const [pk, { start, end }] of Object.entries(PERIODS) as [PeriodKey, { start: number; end: number }][]) {
          const pooledReading = isPooled ? pooledReadingInWindow(times, start, end, MIN_SCHEDULE_DEPARTURES, false, own) : null;
          const pooledPh = pooledReading?.value ?? null;
          const ph = isPooled
            ? (pooledPh ?? periodMedianHeadway(own, pk))
            : periodMedianHeadway(times, pk);
          if (isPooled && pooledPh == null && ph != null) {
            const set = ownFallbackPeriodHw.get(stopId) ?? new Set<PeriodKey>();
            set.add(pk);
            ownFallbackPeriodHw.set(stopId, set);
            if (isThinPool(forCrossMidnightWindow(times, end), forCrossMidnightWindow(own, end), start, end)) {
              const merged = periodMedianHeadway(times, pk);
              if (merged != null) {
                const thin = thinPoolFallbackPeriodHw.get(stopId) ?? new Map<PeriodKey, PeriodValue>();
                const sparse = pk === 'overnight' && isSparseOvernightWindow(times);
                thin.set(pk, { headway: merged, coverage: computePeriodCoverageHeadways(times)[pk] ?? null, maxGap: computePeriodMaxGaps(times)[pk] ?? null, sustained: computePeriodSustained(times)[pk], ...(sparse ? { sparse } : {}) });
                thinPoolFallbackPeriodHw.set(stopId, thin);
              }
            }
          }
          // #897: the value reads null when the list it came from is a sparse overnight window; the
          // fallback choice, coverage and max gap stay as they were. Step 5 still weighs it.
          if (ph != null && pk === 'overnight' && isSparseOvernightWindow(isPooled && pooledPh == null ? own : times)) {
            sparseOvernightStopHw[stopId] = ph;
            continue;
          }
          if (ph != null) byPeriod[pk] = ph;
          // The range reads under worstWait's own conditions below: the merged list runs through the
          // period, and never overnight.
          // Only where the merged list's typical wait differs from the own value the stop falls back to: where they
          // match, the stop already reads the merged list's wait and keeps it (the scope Ryan approved).
          if (ph != null && isPooled && pooledPh == null && pooledReading?.worstWait != null && pooledReading.typical != null
            && pooledReading.typical !== ph && pk !== 'overnight' && runsThroughPeriod(times, start, end, computePeriodSustained(times)[pk])) {
            (rangePeriodHw[stopId] ??= {})[pk] = [pooledReading.typical, pooledReading.worstWait];
          }
          // Only where the merged list runs through the period (settled rule 5: departures on both
          // sides of its midpoint and no hole over BOUNDARY_DOMINANT_RATIO times its typical gap), so
          // a straggler and the next service's first trips never read "every 150". Never overnight:
          // the night check decides that period, and a failed one never falls back to a per-stop
          // overnight value (CIV-1349).
          else if (pooledReading?.worstWait != null && pk !== 'overnight'
            && runsThroughPeriod(times, start, end, computePeriodSustained(times)[pk])) {
            (worstWaitPeriodHw[stopId] ??= {})[pk] = pooledReading.worstWait;
          }
        }
        // The max gap, coverage and sustained flag describe the list the shown value came from:
        // the merged list where the pool published, the own pattern where it fell back.
        const fellBack = ownFallbackPeriodHw.get(stopId);
        const pickByPeriod = <T extends Partial<Record<PeriodKey, unknown>>>(merged: T, ownOnly: T): T => {
          if (!fellBack?.size) return merged;
          const out = { ...merged };
          for (const pk of fellBack) (out as Record<string, unknown>)[pk] = (ownOnly as Record<string, unknown>)[pk];
          return out;
        };
        allStopPeriodMaxGaps[stopId] = isPooled ? pickByPeriod(computePeriodMaxGaps(times), computePeriodMaxGaps(own)) : computePeriodMaxGaps(times);
        allStopPeriodCoverageHw[stopId] = isPooled ? pickByPeriod(computePeriodCoverageHeadways(times), computePeriodCoverageHeadways(own)) : computePeriodCoverageHeadways(times);
        if (Object.keys(byPeriod).length > 0) {
          allStopPeriodHw[stopId] = byPeriod;
          allStopPeriodSustained[stopId] = isPooled ? pickByPeriod(computePeriodSustained(times), computePeriodSustained(own)) : computePeriodSustained(times);
        }
        // Hourly: widen past a strict hour only when it doesn't already have >=3 departures on its
        // own, up to a 90-min window [h*60, h*60+90] so 30-min routes still show up (issue #282).
        allStopHourHw[stopId] = computeHourHeadways(times, SPARKLINE_HOURS);
      }
      return { allStopHw, allStopHwPlain, allStopMiddayHwPlain, allStopPeriodHw, sparseOvernightStopHw, allStopPeriodCoverageHw, allStopPeriodMaxGaps, allStopPeriodSustained, allStopHourHw, ownFallbackHw, ownFallbackPeriodHw, thinPoolFallbackPeriodHw, worstWaitPeriodHw, rangePeriodHw };
    };
    let { allStopHw, allStopHwPlain, allStopMiddayHwPlain, allStopPeriodHw, sparseOvernightStopHw, allStopPeriodCoverageHw, allStopPeriodMaxGaps, allStopPeriodSustained, allStopHourHw, ownFallbackHw, ownFallbackPeriodHw, thinPoolFallbackPeriodHw, worstWaitPeriodHw, rangePeriodHw } = computeStopValues(stopMetricMap, metricStopMap, pooled);
    // CIV-226: a drawn child platform whose station the row also lists reads the station's list (Sound
    // Transit's alternating Link platforms held half the trips each, graded 60 and read every 20 on a line
    // every 10), unless another pattern of the route stops at that station (platformsAsStation). Only a
    // platform already drawn with a boardable value of its own: the drawn stop list never changes, and an
    // arrival-only platform (MBTA 120's Maverick bay) keeps its missing value. The row's own reading (its
    // stretches, tripSets) is untouched; the stop values, grades and floors below read the station.
    const ownDepartureTwin = departuresOf.get(ownMetricStopMap);
    const ownPatternKey = ownMetricStopMap === stopMap ? gKey
      : (featureHeadsign && ownMetricStopMap === headsignMap ? `${shortName}::${dirId}::${day}::${featureHeadsign}` : null);
    const platformStations = platformsAsStation(ownMetricStopMap, stopMap, childToParent,
      stopId => allStopHw[stopId] != null && (ownDepartureTwin == null || (ownDepartureTwin.get(stopId)?.length ?? 0) > 0),
      ownPatternKey ? stopId => stopPatternsByKey.get(ownPatternKey)?.get(stopId) : undefined);
    if (platformStations.remapped.size > 0) {
      metricStopMap = platformStations.map;
      pooled = poolFor(metricStopMap);
      stopMetricMap = pooled?.map ?? metricStopMap;
      ({ allStopHw, allStopHwPlain, allStopMiddayHwPlain, allStopPeriodHw, sparseOvernightStopHw, allStopPeriodCoverageHw, allStopPeriodMaxGaps, allStopPeriodSustained, allStopHourHw, ownFallbackHw, ownFallbackPeriodHw, thinPoolFallbackPeriodHw, worstWaitPeriodHw, rangePeriodHw } = computeStopValues(stopMetricMap, metricStopMap, pooled));
    }
    // The departure twins of the same lists (CIV-1071), pooled with the same sharers.
    const departureMetricMap = ownDepartureTwin ? remapWith(ownDepartureTwin, platformStations.remapped) : metricStopMap;
    // CIV-226: the row's own terminal reading (headline times, period fallbacks, hour chart) stays on the
    // own map, except where the terminal itself is a remapped platform: there the station is what riders
    // at the terminal get (the 2 Line toward Downtown Redmond alternates E31-T1 and E31-T2, every 10 together).
    const terminalReadTimes = (stopId: string | undefined | null): number[] | undefined =>
      stopId ? (platformStations.remapped.has(stopId) ? metricStopMap : ownMetricStopMap).get(stopId) : undefined;
    const pieceReading = pieceReadingFromEnv();
    const departurePooled = pooled && ownMember
      ? buildPooledStopMap(departureMetricMap, stopSharersFor(poolKey).get(ownMember), key => stopDepsBySharedMember.get(`${poolKey}::${key}`), childToParent,
        stopDepsBySharedMember.get(`${poolKey}::${ownMember}`))
      : pooled && readOnlySharers
        ? buildPooledStopMap(departureMetricMap, readOnlySharers, readOnlyDepsOf(poolKey), childToParent, readOnlyOwnDeps)
        : null;
    const departureValues = departureMetricMap === metricStopMap
      ? { allStopHw, allStopPeriodHw, allStopPeriodCoverageHw, worstWaitPeriodHw, rangePeriodHw }
      : computeStopValues(departurePooled?.map ?? departureMetricMap, departureMetricMap, departurePooled);
    // #690: the route-level fallbacks (all-stop median, branch detection, the minimum stop
    // headways the filter reads) keep reading the own pattern, so pooled stop values never
    // reach a route-level value by a side door. Only the pooled stops differ.
    const ownStopHw: Record<string, number> = { ...allStopHw };
    const ownStopPeriodHw: Record<string, Partial<Record<PeriodKey, number>>> = { ...allStopPeriodHw };
    for (const stopId of pooled?.pooledStops ?? []) {
      const own = [...(metricStopMap.get(stopId) ?? [])].sort((a, b) => a - b);
      const hw = headlineWindowValue(own, { typical: true });
      if (hw != null) ownStopHw[stopId] = hw; else delete ownStopHw[stopId];
      const byPeriod: Partial<Record<PeriodKey, number>> = {};
      for (const pk of Object.keys(PERIODS) as PeriodKey[]) {
        const ph = periodHeadwayInWindow(own, pk);
        if (ph != null) byPeriod[pk] = ph;
      }
      if (Object.keys(byPeriod).length > 0) ownStopPeriodHw[stopId] = byPeriod; else delete ownStopPeriodHw[stopId];
    }
    // CIV-850: a rush-hour-only bus pattern's published stop values in the rush periods it runs read
    // what serves the stop, as #690 gives every other pattern: at a stop of a run it shares stop for
    // stop with a pool member, in AM or PM peak, when its own boarding departures there number at
    // least 3 in the window and give the stop a value, the merged list's pooled value
    // (pooledHeadwayInWindow: even gaps only, never worse than its own). lacmta 40 to Patsaouras
    // Transit Plaza: every 18-21 on its own, every 10-11 with the Division 13 trips between stops
    // 45 and 87. Only stopPeriodHeadways reads this. Its trips stay out of the pool, and its
    // headline, tier, all-day stop values, row periods and every route field keep its own trips (#720).
    const rushPeriodOverlay = new Map<string, Partial<Record<PeriodKey, number>>>();
    const rushMember = !pooled && readsRushPool(feature) && ownIsPattern
      ? sharedPatternKey(feature.properties.routeId as string, featureHeadsign, featureShape)
      : null;
    const rushOwnDeps = rushMember ? stopDepsByRushMember.get(`${poolKey}::${rushMember}`) : undefined;
    const rushSharers = rushMember && rushOwnDeps ? rushSharersFor(poolKey, rushMember) : undefined;
    if (rushMember && rushOwnDeps && rushSharers) {
      const rushPool = buildPooledStopMap(metricStopMap, rushSharers, key => stopDepsBySharedMember.get(`${poolKey}::${key}`), childToParent, rushOwnDeps);
      for (const stopId of rushPool.pooledStops) {
        const merged = rushPool.map.get(stopId) ?? [];
        const own = [...(metricStopMap.get(stopId) ?? [])].sort((a, b) => a - b);
        const boarding = rushOwnDeps.get(stopId) ?? [];
        for (const pk of ['amPeak', 'pmPeak'] as const) {
          const { start, end } = PERIODS[pk];
          if (allStopPeriodHw[stopId]?.[pk] == null) continue;
          if (boarding.filter(t => t >= start && t <= end).length < MIN_SCHEDULE_DEPARTURES) continue;
          const value = pooledHeadwayInWindow(merged, start, end, MIN_SCHEDULE_DEPARTURES, false, own);
          if (value == null || value === allStopPeriodHw[stopId]?.[pk]) continue;
          rushPeriodOverlay.set(stopId, { ...(rushPeriodOverlay.get(stopId) ?? {}), [pk]: value });
        }
      }
    }
    // CIV-1389 (#1088, Ryan's decision): the other way round. A pooled bus pattern's AM and PM peak stop
    // values also count the boarding departures of the route's rush-hour-only patterns at the stops they
    // share with it stop for stop (rushSharersFor, the CIV-850 run), in a peak only where the rush
    // pattern's own departures at that stop run through it (3 in the window, settled rule 5). TTC 102 to
    // Warden at 4220 PM left out the 102C trips via Dynamic Dr and read its longest wait as 22, for a
    // bus at least every 15. The merged list is read as the pool is (pooledReadingInWindow on the
    // departure lists the row publishes): its pooled value, or where that is refused and the slot has
    // no value of its own, its worst wait (CIV-1072); either only when more frequent than what the stop
    // shows now, and only where the merged list holds every boarding departure of the route direction
    // at the stop in that period. Only stopPeriodHeadways reads this. The rush pattern never joins the shared pool
    // (#720): its trips stay in stopDepsByRushMember (stop_times and frequency expansion alike), so no
    // headline, tier, all-day or row value, shared-stretch label or route field reads them, and the
    // rush row keeps its own values. A rush pattern whose headsign already pools is in the pool once.
    const siblingRushOverlay = new Map<string, Partial<Record<PeriodKey, number>>>();
    if (pooled && ownMember && !rushHourOnlyFeatures.has(feature)) {
      const RUSH = 'rush::';
      const sharersWithRush = new Map<string, Set<string>>();
      const rushPrefix = `${poolKey}::`;
      for (const key of rushPatternTrip.keys()) {
        if (!key.startsWith(rushPrefix) || stopDepsBySharedMember.has(key)) continue;
        const member = key.slice(rushPrefix.length);
        for (const [stationKey, members] of rushSharersFor(poolKey, member) ?? []) {
          if (!members.has(ownMember)) continue;
          const set = sharersWithRush.get(stationKey) ?? new Set<string>();
          set.add(`${RUSH}${member}`);
          sharersWithRush.set(stationKey, set);
        }
      }
      if (sharersWithRush.size > 0) {
        const ownSharers = stopSharersFor(poolKey).get(ownMember);
        for (const [stationKey, members] of ownSharers ?? []) {
          const set = sharersWithRush.get(stationKey);
          if (set) members.forEach(m => set.add(m));
        }
        const depsOf = (key: string) => key.startsWith(RUSH)
          ? stopDepsByRushMember.get(`${poolKey}::${key.slice(RUSH.length)}`)
          : stopDepsBySharedMember.get(`${poolKey}::${key}`);
        const groupMap = stopDepsByGroup.get(gKey);
        const groupDepartures = groupMap ? departuresOf.get(groupMap) : undefined;
        const withRush = buildPooledStopMap(departureMetricMap, sharersWithRush, depsOf, childToParent, stopDepsBySharedMember.get(`${poolKey}::${ownMember}`));
        for (const stopId of withRush.pooledStops) {
          const rushMembers = [...(sharersWithRush.get(childToParent.get(stopId) ?? stopId) ?? [])].filter(key => key.startsWith(RUSH));
          const rushTimes = rushMembers.flatMap(key => depsOf(key)?.get(stopId) ?? []).sort((a, b) => a - b);
          if (rushTimes.length === 0) continue;
          const merged = withRush.map.get(stopId) ?? [];
          const own = [...(departureMetricMap.get(stopId) ?? [])].sort((a, b) => a - b);
          if (!groupDepartures) continue;
          // Every boarding departure of the route direction at this stop (a station: its platforms).
          const routeTimes = groupDepartures.get(stopId)
            ?? [...groupDepartures].flatMap(([id, times]) => (childToParent.get(id) === stopId ? times : []));
          const mergedSet = new Set(merged);
          for (const pk of ['amPeak', 'pmPeak'] as const) {
            const { start, end } = PERIODS[pk];
            if (rushTimes.filter(t => t >= start && t <= end).length < MIN_SCHEDULE_DEPARTURES) continue;
            if (!runsThroughPeriod(rushTimes, start, end, computePeriodSustained(rushTimes)[pk])) continue;
            // Never add the rush trips while a trip of the route that boards here in the period is
            // left out of the list (a pattern outside the pool): the gap it fills or shows must count.
            // TransLink 4 to UBC Saturday AM: the 06:23 To Blanca trip, outside the pool, hid a
            // 35-minute gap and the stops read every 20 for a bus every 22-23.
            if (routeTimes.some(t => t >= start && t <= end && !mergedSet.has(t))) continue;
            const ownValue = departureValues.allStopPeriodHw[stopId]?.[pk];
            const current = ownValue ?? departureValues.worstWaitPeriodHw[stopId]?.[pk];
            const reading = pooledReadingInWindow(merged, start, end, MIN_SCHEDULE_DEPARTURES, false, own);
            const value = reading.value
              ?? (ownValue == null && reading.worstWait != null && runsThroughPeriod(merged, start, end, computePeriodSustained(merged)[pk]) ? reading.worstWait : null);
            if (value == null || (current != null && value >= current)) continue;
            siblingRushOverlay.set(stopId, { ...(siblingRushOverlay.get(stopId) ?? {}), [pk]: value });
          }
        }
      }
    }
    // Coverage needs only one departure, so publish it before the legacy median bail-outs.
    // Project separately to keep historical stopOrder and geometry completely unchanged.
    const coverageStops = isMapless
      ? maplessStopProjection
      : projectStopsOntoShape([...metricStopMap.keys()], stopsById, shapePts).filter(p => p.dev2 <= MAX_STOP_DEV2);
    feature.properties.stopPeriodCoverageHeadways = Object.fromEntries(
      coverageStops.map(({ stopId }) => [stopId, departureValues.allStopPeriodCoverageHw[stopId]]),
    );
    // #690: the line's destination pool at its terminal, the same branch-scoped sample #728
    // grades the tier on (the headsign's trips serving at least two thirds of the drawn stops
    // and every stop of the last third). When it has at least MIN_POOLED_TIER_DEPARTURES
    // departures and more than the own pattern, the headline and the period values read it,
    // so a same-destination service split over several shapes reads the whole service (RFTA L:
    // five hourly shapes, every 30 combined). A pool that adds nothing leaves the own pattern,
    // and a different branch joining for the last stops never qualifies (it misses the drawn
    // stops), so the headline never reads a shared terminal's combined frequency.
    const pooledHeadlineTimes = (terminalId: string | undefined): number[] | null => {
      if (!featureHeadsign || !terminalId || coverageStops.length < 2) return null;
      if (feature.properties.serviceClass === 'irregular' || feature.properties.tier === 'span') return null;
      const own = new Set(metricStopMap.get(terminalId) ?? []).size;
      const hsKey = `${shortName}::${dirId}::${day}::${featureHeadsign}`;
      const coverageIds = coverageStops.map(p => p.stopId);
      // #771: a trip that skips one last-third stop also counts when the skipped-stop floor
      // (worstDrawnStopHw and the period floor) reads that stop: a drawn stop before the
      // terminal and its drop-off-only tail, with an all-day reading of its own service. The
      // line then never reads better than the skipped stop. Used only when every stop a pool
      // trip skips is one the floor counts (served by fewer departures than the pool).
      const allDayReadable = (id: string) => !ownFallbackHw.has(id) && allStopHw[id] != null;
      const floorStops = new Set(drawnStopsBeforeTerminal(drawnPatternStops().map(p => p.stopId), dropOffOnlyStops)
        .filter(id => id !== terminalId && floorStop(id, allDayReadable) != null && allDayReadable(id)));
      const strictPool = branchTerminalTimes(hsKey, coverageIds, terminalId, true);
      let pool = strictPool;
      if (floorStops.size > 0) {
        const loose = branchPoolTrips(hsKey, coverageIds, true, undefined, floorStops);
        const strict = branchPoolTrips(hsKey, coverageIds, true);
        if (loose.size > strict.size) {
          const loosePool = branchTerminalTimes(hsKey, coverageIds, terminalId, true, floorStops);
          const outerThird = coverageIds.slice(Math.floor(coverageIds.length * 2 / 3));
          const skipped = new Set<string>();
          for (const [tid, byStop] of loose) {
            if (strict.has(tid)) continue;
            for (const id of outerThird) if (!byStop.has(id)) skipped.add(id);
          }
          const floored = new Set(servedByFewerTrips(loosePool));
          // The period floor must read each skipped stop in every period the pool reads, or the
          // pool's value would stand alone there (pace 241 to Cumberland, AM peak: the pool runs
          // every 40 while Dee/Talcott, which two of its trips skip, waits 118 with no AM value).
          const poolPeriods = computePeriodHeadways([...loosePool].sort((a, b) => a - b));
          const periodCovered = (id: string, pk: PeriodKey) => thinPoolFallbackPeriodHw.get(id)?.get(pk) != null
            || (!ownFallbackPeriodHw.get(id)?.has(pk) && allStopPeriodHw[id]?.[pk] != null);
          const covered = (id: string) => floored.has(id)
            && (Object.keys(PERIODS) as PeriodKey[]).every(pk => poolPeriods[pk] == null || periodCovered(id, pk));
          if ([...skipped].every(covered)) pool = loosePool;
        }
      }
      const n = new Set(pool).size;
      if (n < MIN_POOLED_TIER_DEPARTURES || n <= own) return null;
      const sorted = [...pool].sort((a, b) => a - b);
      const ownTimes = [...(metricStopMap.get(terminalId) ?? [])];
      // #1534: a pool qualifies with an even midday or PM-peak reading of its own, the same window
      // order a single shape gets, so a midday hole no longer hands the headline to the drawn
      // shape's thin two-gap mean (fairfax 334: 180 for a pool every 30 at PM peak). The pool must
      // run through that window by the settled period checks (#567-#571), so a few trips at one
      // end of it (ttc 504 to Broadview and Queen: five trips 09:08-11:29, then 19:56) or a
      // night route's pre-dawn pieces never pool into a headline.
      const runsThrough = (pk: 'midday' | 'pmPeak') => runsThroughPeriod(sorted, PERIODS[pk].start, PERIODS[pk].end, computePeriodSustained(sorted)[pk]);
      const daytimeWindow = pooledDaytimeWindow(sorted, ownTimes);
      if (daytimeWindow && runsThrough(daytimeWindow)) return sorted;
      // So does an uneven midday run through by the pool whose longest wait beats the own midday
      // (lacmta 108: the pool alternates 10, 10, 20 against the drawn shape's own 40;
      // terminalReading reads that wait).
      if (pooledMiddayWorstWait(sorted, terminalReadTimes(terminalId) ?? []) != null && runsThrough('midday')) return sorted;
      // Otherwise the pool must be all-day service with daytime departures of its own (the same
      // guard as the thin-shape rescue), and even enough to read as one service
      // (pooledHeadwayInWindow's guard): two branches bunched 3 minutes apart keep the own
      // pattern's headline.
      if (!scopedTerminalHeadline(sorted, day as DayType, featureRoute?.route_type ?? '')) return null;
      return pooledStepOneHeadway(sorted, ownTimes) != null ? sorted : null;
    };
    // #771: the drawn non-terminal stops served by fewer distinct departures than the destination
    // pool: stops some variants skip (MTA Silver's Morgan State stops, a branch's own tail). A
    // stop every pooled trip serves reads the same trips in a shifted clock window (basin 1
    // Saturday: 60/120 alternation reads 120 at the first stops and 80 further on), so it adds
    // nothing and is left out. Every stop of the drawn pattern counts, with or without an all-day
    // value (Step 2 keeps only valued stops): a peak-only outer tail is the worst of the line.
    let drawnPatternStopsMemo: Array<{ stopId: string; t: number }> | null = null;
    const drawnPatternStops = (): Array<{ stopId: string; t: number }> => drawnPatternStopsMemo ??= isMapless
      ? maplessStopProjection
      : projectStopsOntoShape([...stopMetricMap.keys()], stopsById, shapePts).filter(p => p.dev2 <= MAX_STOP_DEV2);
    // #865: the drawn terminal is the one drawn stop that does not pool, while a sibling pattern
    // under the same headsign ends at another terminal within SIBLING_TERMINAL_MAX_METERS
    // (Brantford 3073 to Lynden Park Mall: Sinclair Blvd 203 m from Brantford Medical Centre,
    // every other stop pooled every 30 all day, the Sinclair terminal alone with no midday).
    // The line then reads its period values at the last pooled stop, and the terminal's missing
    // grade does not refuse the tier lift. The terminal's own geometry and service stay drawn.
    let terminalReadsSiblingMemo: { reads: boolean; terminal: string | null; lastPooled: string | null } | null = null;
    const terminalReadsSibling = () => terminalReadsSiblingMemo ??= (() => {
      const none = { reads: false, terminal: null, lastPooled: null };
      if (isMapless || !pooled || !featureHeadsign) return none;
      const drawn = drawnPatternStops();
      if (drawn.length < SIBLING_TERMINAL_MIN_STOPS) return none;
      const terminal = drawn[drawn.length - 1].stopId;
      if (pooled.pooledStops.has(terminal)) return none;
      // A terminal with a grade of its own speaks for the line: the route tier stays the worst drawn
      // stop's (King County Metro 107's Renton bays grade 60 and 30 on their own trips). Only an
      // ungraded terminal (Brantford 9's Sinclair stop: no midday reading) defers to the sibling.
      if (publishedStopTiers ? publishedStopTiers[terminal] != null : readStop(terminal).hasReading) return none;
      const before = drawn.slice(0, -1);
      if (!before.some(p => pooled.pooledStops.has(p.stopId))) return none;
      if (!before.every(p => pooled.pooledStops.has(p.stopId) || !readStop(p.stopId).hasReading)) return none;
      const lastPooled = [...before].reverse().find(p => pooled.pooledStops.has(p.stopId))?.stopId ?? null;
      if (!lastPooled) return none;
      if (!stopTimeIdxByTrip || !tripsByHsKey) buildBranchIndex();
      const here = stopsById.get(terminal);
      if (!here) return none;
      const sts = gtfs.stopTimes ?? [];
      const station = (stopId: string) => childToParent.get(stopId) ?? stopId;
      const drawnStations = new Set(drawn.map(p => station(p.stopId)));
      const beforeStations = before.map(p => station(p.stopId));
      const hsTrips = tripsByHsKey!.get(`${shortName}::${dirId}::${day}::${featureHeadsign}`) ?? [];
      // A drop-off-only terminal never pools by design (#879's class), so it is not this case.
      let terminalBoards = false;
      // The sibling is another terminal, not a short turn: its last stop is not a drawn stop, it
      // serves every drawn stop but the terminal (Brantford 3073: 33 of 34), and it ends within
      // SIBLING_TERMINAL_MAX_METERS of the drawn terminal.
      let nearSibling = false;
      for (const tid of hsTrips) {
        const idx = stopTimeIdxByTrip!.get(tid);
        if (!idx || idx.length === 0) continue;
        let last = idx[0];
        for (const i of idx) if (Number(sts[i].stop_sequence) > Number(sts[last].stop_sequence)) last = i;
        const lastStop = sts[last].stop_id;
        if (station(lastStop) === station(terminal)) {
          if (boardsAt(sts[last])) terminalBoards = true;
          continue;
        }
        if (nearSibling || drawnStations.has(station(lastStop))) continue;
        const served = new Set(idx.map(i => station(sts[i].stop_id)));
        if (!beforeStations.every(s => served.has(s))) continue;
        const there = stopsById.get(lastStop);
        if (there && haversineDistance(here.lat, here.lon, there.lat, there.lon) <= SIBLING_TERMINAL_MAX_METERS) nearSibling = true;
      }
      return nearSibling && terminalBoards ? { reads: true, terminal, lastPooled } : none;
    })();
    const settleStopIds = (ids: readonly string[]): string[] => terminalReadsSibling().reads ? ids.filter(id => id !== terminalReadsSibling().terminal) : [...ids];
    // A variant of a line with midday service elsewhere (a short turn, a peak branch, a
    // peak-only rail pattern) is limited and has no headline: its own terminal has no midday
    // reading while another pattern of the same route, direction and day has one (manager's
    // narrowed decision, 2026-10-14: njt-rail Montclair-Boonton M to Hoboken beside the all-day
    // line, pace 807, mbta 134, septa 1, go 18J). A line with no midday sibling keeps today's
    // reading: a route every two hours all day, or a peak-only line on its own (actransit W),
    // is real service, not "limited". Night patterns (under half their own departures 6-22h)
    // keep their overnight headline.
    const middayVariant = (terminalId: string | undefined): boolean => {
      if (!terminalId || isMapless || feature.properties.serviceClass === 'irregular' || feature.properties.tier === 'span') return false;
      // The own list, or the destination's: a thin shape that won dedupe for an all-day
      // destination (ttc 96B, 9 early trips of a headsign served all day) is that line, not a
      // variant of it.
      if (hasMiddayReading(metricStopMap.get(terminalId)) || hasMiddayReading(headsignMap?.get(terminalId))) return false;
      let deps = 0; let daytime = 0;
      for (const times of metricStopMap.values()) {
        // Judged like the siblings (middayMembers: a reading at any stop): a pattern with a
        // midday reading at its origin but three arrivals at its last stop is not a variant
        // (dayton 06 Saturday via Pentagon, every two hours, both directions went dark).
        if (hasMiddayReading(times)) return false;
        deps += times.length; daytime += times.filter(t => t >= HEADLINE_WINDOWS.allDay.start && t <= HEADLINE_WINDOWS.allDay.end).length;
      }
      if (deps === 0 || daytime * 2 < deps) return false;
      const siblings = middayMembers(poolKey);
      const drawn = drawnMembers(poolKey);
      // Siblings are keyed by short name; only members of this route id count (two routes can
      // share a short name).
      const ownRouteId = feature.properties.routeId as string;
      if ([...siblings].some(member => member !== ownMember && drawn.has(member) && member.startsWith(`${ownRouteId}|`))) return true;
      // A drawn sibling under another headsign whose headsign group has a midday reading, judged
      // the same way on the own side: the own headsign's group with a reading at any stop is the
      // line itself (capmetro 550 NB: per-trip shapes, every 34 as a group).
      const ownGroup = featureHeadsign ? stopDepsByHeadsignGroup.get(`${poolKey}::${featureHeadsign}`) : undefined;
      if (ownGroup && [...ownGroup.values()].some(times => hasMiddayReading(times))) return false;
      return [...drawnHeadsigns(poolKey)].some(key => {
        const [routeId, headsign] = [key.slice(0, key.indexOf('|')), key.slice(key.indexOf('|') + 1)];
        if (routeId !== ownRouteId || headsign === featureHeadsign) return false;
        const group = stopDepsByHeadsignGroup.get(`${poolKey}::${headsign}`);
        return !!group && [...group.values()].some(times => hasMiddayReading(times));
      });
    };
    // A drawn stop has a real all-day reading when its list has at least
    // MIN_ALL_DAY_TERMINAL_DEPARTURES unique departures over 6-22h: the thin-shape rescue's
    // count, without its burst, window or sustained-median requirements, so a peak-only commuter
    // line (actransit W weekday, six AM trips in 90 minutes) and a peak-heavy line with a midday
    // hole (ttc 100 via Linkwood) still read. Without one the stop is drawn limited and
    // left out of the headline and the period floors (CIV-150: cta J14 Saturday read 455 from a
    // two-trip tail under segments every 10; nine lines lost their headline to one such stop).
    // Every headway-to-tier step on the route reads the one grading scale (TIER_MAXES, every mode,
    // CIV-1813), so a 4-minute people mover graded 5 is never degraded to the public scale's 10
    // (settleTier, the rescue, the worst reading stop and the stop grades' headway cap).
    // That count is stopReading's hasReading. The floors below count a stop only where riders board and its departures
    // are not bunched into one burst (countsInFloor, CIV-209), so a drop-off-only stop or a bunched handful never sets
    // the headline.
    // The line runs by day when at least half of its stop departures fall in 6-22h; a night
    // route (actransit 800 Sunday) keeps its overnight headline and is never "limited" here.
    const lineRunsByDay = (): boolean => {
      let deps = 0, daytime = 0;
      for (const times of stopMetricMap.values()) { deps += times.length; daytime += times.filter(t => t >= HEADLINE_WINDOWS.allDay.start && t <= HEADLINE_WINDOWS.allDay.end).length; }
      return daytime * 2 >= deps;
    };
    const servedByFewerTrips = (pool: readonly number[] | null): string[] => {
      if (!pool) return [];
      const poolCount = new Set(pool).size;
      // The terminal and the drop-off-only stops that run up to it are left out (#1116, CIV-994). Any other drop-off-only
      // stop (a layover first stop no rider boards) is read at the next stop riders can board, where its trips leave
      // (CIV-209 with CIV-224's stand-in): LA Metro 40's Division 13 layover reads as Patsaouras (every 30 in the evening,
      // not the far end's 15), LA Metro 105's Division 7 layover as the stop its trips and the others share.
      const drawn = drawnPatternStops().map(p => p.stopId);
      const floor = new Set<string>();
      for (const stopId of drawnStopsBeforeTerminal(drawn, dropOffOnlyStops)) {
        if (!readStop(stopId).boards) {
          const next = drawn.slice(drawn.indexOf(stopId) + 1, -1).find(s => readStop(s).boards);
          if (next) floor.add(next);
        } else if (new Set(stopMetricMap.get(stopId) ?? []).size < poolCount) floor.add(stopId);
      }
      return [...floor];
    };
    // CIV-209: the stop that stands for a drawn stop in a worst-stop floor (null: none). A stop with no all-day reading
    // (stopReading's count) is left out, as before. One that counts in the floor (stopReading's countsInFloor: riders
    // board there and its departures are not bunched into one burst) stands for itself. A bunched stop is read at the next
    // stop that counts, where the floor reads that stop's value; otherwise it stands for itself, as today. A line with no
    // stop that counts, and the overnight period, keep today's rule. (Drop-off-only stops before the terminal are already
    // read at the next boarding stop by servedByFewerTrips.) Sparse stops with holes still count: leaving out every stop
    // without a map grade overstated service at thin tails (ART 45 to Rosslyn 45 -> 15, TARTA 18).
    const countsInFloor = (stopId: string): boolean => readStop(stopId).countsInFloor;
    const floorStop = (stopId: string, readable: (stopId: string) => boolean, overnight = false): string | null => {
      if (!readStop(stopId).hasReading) return null;
      if (overnight || countsInFloor(stopId)) return stopId;
      const drawn = drawnPatternStops().map(p => p.stopId);
      if (!drawn.some(countsInFloor)) return stopId;
      const next = drawn.slice(drawn.indexOf(stopId) + 1, -1).find(countsInFloor);
      return next != null && readable(next) ? next : stopId;
    };
    const floorStopsOf = (stopIds: readonly string[], readable: (stopId: string) => boolean, overnight = false): string[] =>
      [...new Set(stopIds.map(stopId => floorStop(stopId, readable, overnight)).filter((id): id is string => id != null))];
    // Steps 2-3 and the line's segments (#690), shared by the thin-own-sample path below and
    // the full path: stop data is published from the pooled values whenever any stop has one.
    // CIV-152: the drawn stops' every-gap grades, filled by publishStopData.
    let publishedStopTiers: Record<string, string> | null = null;
    // The route tier is the worst stop grade along the drawn line, one method for the line and
    // its sections: phase 2 graded the shape's own trips at their origin only, so a line whose
    // evening gap widens downstream held 15 at the origin while 29 of its 34 stops graded 20
    // (cta J14 Saturday), and a four-trip shape every stop of which pools with the trunk stayed
    // infrequent. Stops without an all-day reading carry no grade, so a limited tail never
    // drags the line. Every mode (CIV-2025), only where the line has a headline: a limited line keeps its own tier.
    const settleTierOnStops = (drawnStopIds: readonly string[], lift?: { gradeOnWeekday: (stopId: string, weekday: { name: DayName; tripIds: Set<string> }) => string | null; otherWeekdays: () => Array<{ name: DayName; tripIds: Set<string> }> }): void => {
      if (!publishedStopTiers || feature.properties.headway == null
        || feature.properties.serviceClass === 'irregular' || feature.properties.tier === 'span') return;
      const stopTiers = publishedStopTiers;
      const current = feature.properties.tier as string;
      let worst: string | null = null;
      for (const tier of Object.values(stopTiers)) {
        if (worst == null || (TIER_RANK[tier] ?? 99) > (TIER_RANK[worst] ?? 99)) worst = tier;
      }
      if (worst == null) return;
      // Down: the worst graded stop decides (ungraded stops never drag).
      if ((TIER_RANK[worst] ?? 99) > (TIER_RANK[current] ?? 99)) { feature.properties.tier = worst; return; }
      // A Weekday lift needs the other weekdays' grades (#728); without a grader for them (the
      // thin-own-sample path, or no destination pool) there is no lift.
      if (day === 'Weekday' && !lift) return;
      // Up: only when every stop of the own pattern is graded (a drawn stop the pool serves too
      // thinly to grade refuses the lift, as #728 did) and, on Weekday, the other weekdays
      // agree, never past the headline.
      feature.properties.tier = liftTierOnDestinationPool({
        currentTier: current,
        headway: feature.properties.headway as number,
        day: day as DayType,
        drawnStopIds,
        gradeAt: (stopId, weekday) => (weekday ? (lift ? lift.gradeOnWeekday(stopId, weekday) : null) : stopTiers[stopId] ?? null),
        otherWeekdays: () => (lift ? lift.otherWeekdays() : []),
        tiers: TIER_MAXES,
      });
    };
    // CIV-3920 (#2138): a night-only line (no departure 9 AM to 11 PM, the overnight floor's test) has no all-day stop value,
    // so it published no stop list and no stop period values, and stop cards and the MCP left it out (TTC 305 at Broadview
    // Ave at Langley Ave). Its stops are the ones with a period value; its route-level values are unchanged. It must run at
    // night too (a departure from the Late period's start, or before the AM peak): a peak-only express also has none from
    // 9 AM to 11 PM (AC Transit NX3), and its stop data stays as it was.
    const nightOnlyLine = Object.keys(allStopHw).length === 0 && runsNightOnly(stopMap.values());
    const stopListHw: Record<string, unknown> = nightOnlyLine ? allStopPeriodHw : allStopHw;
    const publishStopData = (): { onShape: typeof coverageStops; stopHeadways: Record<string, number> } | null => {
      // Step 2: project all stops onto this feature's specific shape, then filter to stops
      // within MAX_STOP_DEV_DEG of the shape (excludes stops from other headsign branches).
      const allProjected = isMapless
        ? maplessStopProjection.filter(p => stopListHw[p.stopId] != null)
        : projectStopsOntoShape(Object.keys(stopListHw), stopsById, shapePts);
      const onShape = isMapless ? allProjected : allProjected.filter(p => p.dev2 <= MAX_STOP_DEV2);

      if (onShape.length > 1) {
        feature.properties.stopOrder = onShape.map(p => p.stopId);
        // #1719: an agency's hand-checked end where the stop list stops short (TTC 501 toward Long Branch); the drawn stops don't change.
        const ownEnd = branchEndOverride(options?.branchEnds, feature.properties, feature.properties.stopOrder as string[]);
        if (ownEnd) feature.properties.endStopId = ownEnd;
        feature.properties.stopPositions = onShape.map(p => Math.round(p.t * 10000) / 10000);
      }

      // Step 3: build stopHeadways from on-shape stops only.
      const stopHeadways: Record<string, number> = {};
      for (const { stopId } of onShape) {
        if (allStopHw[stopId] != null) stopHeadways[stopId] = allStopHw[stopId];
      }
      // A night-only line with fewer than two stops on its shape has no stop list, so it publishes nothing more (Long Beach
      // 174's two early trips got only drop-off marks).
      if (Object.keys(stopHeadways).length === 0 && !(nightOnlyLine && onShape.length > 1)) return null;
      // CIV-1071: the published stop values read the departure twins; stopHeadways above (returned to
      // the route-level steps) reads the served lists.
      const publishedStopHeadways: Record<string, number> = {};
      for (const { stopId } of onShape) {
        if (departureValues.allStopHw[stopId] != null) publishedStopHeadways[stopId] = departureValues.allStopHw[stopId];
      }
      if (!nightOnlyLine || Object.keys(publishedStopHeadways).length > 0) feature.properties.stopHeadways = publishedStopHeadways;

      // Per-stop period headways for on-shape stops — used by Corridors to show
      // frequency at the user's chosen TO stop, not just the route terminal.
      const stopPeriodHeadways: Record<string, Partial<Record<PeriodKey, number>>> = {};
      const stopPeriodRangeLows: Record<string, Partial<Record<PeriodKey, number>>> = {};
      for (const { stopId } of onShape) {
        const overlay = rushPeriodOverlay.get(stopId) ?? siblingRushOverlay.get(stopId);
        // CIV-1072: a refused pooled period with no value of its own shows its worst wait.
        const worstWait = departureValues.worstWaitPeriodHw[stopId];
        // #1667: a refused pooled period that fell back to the own value reads the merged list's longest
        // gap, with its typical wait as the low end, unless a rush overlay already gives it a value.
        const ranges = departureValues.rangePeriodHw[stopId];
        const rangeTop = ranges && Object.fromEntries(Object.entries(ranges).filter(([pk]) => overlay?.[pk as PeriodKey] == null).map(([pk, [, hi]]) => [pk, hi]));
        const periods = overlay || worstWait || rangeTop ? { ...worstWait, ...departureValues.allStopPeriodHw[stopId], ...rangeTop, ...overlay } : departureValues.allStopPeriodHw[stopId];
        if (periods && Object.keys(periods).length > 0) stopPeriodHeadways[stopId] = periods;
        for (const [pk, [lo]] of Object.entries(ranges ?? {}) as [PeriodKey, [number, number]][]) {
          if (overlay?.[pk] == null) (stopPeriodRangeLows[stopId] ??= {})[pk] = lo;
        }
      }
      if (Object.keys(stopPeriodHeadways).length > 0) {
        feature.properties.stopPeriodHeadways = stopPeriodHeadways;
      }
      if (Object.keys(stopPeriodRangeLows).length > 0) feature.properties.stopPeriodRangeLows = stopPeriodRangeLows;
      // CIV-1959 B2 (ATLAS_PIECE_READING=1, off by default): each piece's one reading, for the map's stretch colour. A parallel
      // field: no stop's own published value above changes. Stops that break off, or already read the piece value, have no entry.
      if (pieceReading && departurePooled && ownMember) {
        const pieceCells = readFeaturePieces({
          order: onShape.map(p => p.stopId), station: id => childToParent.get(id) ?? id,
          sharersAt: stopSharersFor(poolKey).get(ownMember), pooledMap: departurePooled.map, pooledStops: departurePooled.pooledStops,
          own: departureMetricMap, memberDeps: key => stopDepsBySharedMember.get(`${poolKey}::${key}`),
        });
        const overlay = pieceReadingOverlay(pieceCells, stopPeriodHeadways);
        if (Object.keys(overlay).length > 0) feature.properties.piecePeriodHeadways = overlay;
      }
      if (!isMapless && drawnPatternStops().length > 1) {
        // CIV-152: each drawn stop's every-gap grade, the method the route tier uses, on the
        // stop's own (pooled) list, never better than its headway's tier. The client colours the
        // line section by section from these and the route tier is their worst (settleTier
        // below); a stop with no all-day reading (stopGrade, CIV-209) is left out, so a limited
        // tail or a valueless stop never grades the line (ttc 17 weekday Steeles via
        // Wintermute: a tail its own trips reach once at midday graded 30 on that departure).
        const stopTiers: Record<string, string> = {};
        publishedStopTiers = stopTiers;
        for (const { stopId } of drawnPatternStops()) {
          const grade = stopGrade(stopId);
          if (grade != null) stopTiers[stopId] = grade;
        }
        if (Object.keys(stopTiers).length > 0) feature.properties.stopTiers = stopTiers;
        // The drawn stops with no boardable stop time (#879): the client colours them from
        // their neighbours instead of reading their missing grade as limited service.
        const dropOffOnlyDrawn = drawnPatternStops().map(p => p.stopId).filter(stopId => !readStop(stopId).boards);
        if (dropOffOnlyDrawn.length > 0) feature.properties.dropOffOnlyStops = dropOffOnlyDrawn;
      }
      return Object.keys(stopHeadways).length > 0 ? { onShape, stopHeadways } : null;
    };

    if (Object.keys(ownStopHw).length === 0) {
      // No stop gets a headway from this feature's own sample, so Step 4 below never runs and
      // the phase 2 value of the shape that won dedupe would stand. ttc 35A (Mount Dennis) is
      // drawn on shape 1122587, 4 trips 05:12-05:41: headline 12 and no period values for a
      // branch that runs about every 15 (79 trips at Mount Dennis, 6-22h median 15). Apply Step
      // 4's thin-terminal rule here: same guard, same scoped headline, tier only degrades.
      const terminalId = coverageStops.at(-1)?.stopId;
      let rescued = false;
      const limitedVariant = middayVariant(terminalId);
      if (!limitedVariant && feature.properties.serviceClass !== 'irregular' && feature.properties.tier !== 'span'
        && feature.properties.headway != null && terminalId != null
        && isThinAllDayTerminalSample(metricStopMap.get(terminalId) ?? [], featureBranchTripCount.get(feature) ?? 0)) {
        const scoped = terminalId
          ? scopedTerminalHeadline(
            featureHeadsign && coverageStops.length > 1
              ? branchTerminalTimes(`${shortName}::${dirId}::${day}::${featureHeadsign}`, coverageStops.map(p => p.stopId), terminalId)
              : selectTerminalDepartureTimes(shapeMap?.get(terminalId), headsignMap?.get(terminalId)),
            day as DayType,
            featureRoute?.route_type ?? '',
          )
          : null;
        if (scoped) {
          feature.properties.headway = scoped.headway;
          const newTier = headwayToTierOn(scoped.headway, TIER_MAXES);
          if ((TIER_RANK[newTier] ?? -1) > (TIER_RANK[feature.properties.tier as string] ?? -1)) {
            feature.properties.tier = newTier;
          }
          rescued = true;
        }
      }
      // #896: a night route drawn on a minor pattern read its overnight values from that pattern's
      // trips alone (ttc 337 to Steeles on Saturday: a short turn at 04:42, 05:05 and 05:28), so
      // service every 30 read as a 162-minute gap. Read the overnight period from every trip to the
      // destination, carried into the next day's early trips (below).
      // Night routes only: no stop of the route direction has a departure between 09:00 and 19:00
      // that day (ttc 337, actransit 801), and it runs at night (a departure from 23:00 or past
      // 24:00), so a morning-only route is not one. A daytime route's thin shape (an
      // evening variant, an early-morning short turn) keeps its own overnight values.
      const stopTimes = [...stopMap.values()];
      // An early departure counts only as the tail of the night: the direction also runs from 23:00
      // that day, or the departure is written past 24:00 (a 03:45 morning start is not a night).
      const nightRoute = isNightRouteDirection(stopTimes);
      const nextDay = nextServiceDay(day as DayType);
      const nextDayMap = nextDay && featureHeadsign ? stopDepsByHeadsignGroup.get(`${shortName}::${dirId}::${nextDay}::${featureHeadsign}`) : undefined;
      // Every trip to the destination at its own first stop (ttc 304 Saturday: patterns ending at
      // different terminal stops), never better than the best single stop of the drawn line except
      // its last (two branches' trips counted at different first stops, or one bus counted on both
      // trips of a chained run, would otherwise add up to service no stop gets).
      const tripStarts = featureHeadsign ? headsignTripStarts(`${shortName}::${dirId}::${day}::${featureHeadsign}`) : undefined;
      const readOvernight = (): ReturnType<typeof overnightPeriodValues> | null => {
        if (!(nightRoute && headsignMap && tripStarts && tripStarts.length > 0)) return null;
        const nextStarts = nextDay ? headsignTripStarts(`${shortName}::${dirId}::${nextDay}::${featureHeadsign}`) : undefined;
        const fromStarts = overnightPeriodValues(overnightWindowTimes(tripStarts, nextStarts));
        // #1121: when the night's trips leave before 26:00, a stop's later first bus is the ride there, not a gap.
        const startedUpstream = nightStartsBeforeWindow(tripStarts);
        let best: ReturnType<typeof overnightPeriodValues> | null = null;
        // The drawn line's last stop is where its trips arrive, not leave.
        for (const { stopId } of coverageStops.length > 1 ? coverageStops.slice(0, -1) : coverageStops) {
          const own = headsignMap.get(stopId);
          if (!own || own.length === 0) continue;
          const values = overnightPeriodValues(overnightWindowTimes(own, nextDayMap ? (nextDayMap.get(stopId) ?? []) : undefined), startedUpstream);
          if (values.coverage == null) continue;
          if (!best || best.coverage == null || values.coverage < best.coverage
            || (values.coverage === best.coverage && (values.headway ?? values.withheld ?? Infinity) < (best.headway ?? best.withheld ?? Infinity))) best = values;
        }
        // Never better than one stop gets: a value the best stop cannot read (fewer than three
        // overnight departures there) is not published from the trip starts either.
        const worse = (x: number | null, y: number | null | undefined) => (x == null || y == null ? null : Math.max(x, y));
        // #897: the worse of the two values, withheld when it is a sparse window's.
        const startsH = fromStarts.headway ?? fromStarts.withheld, bestH = best?.headway ?? best?.withheld ?? null;
        const worseH = worse(startsH, bestH);
        const worseSparse = worseH != null && (worseH === startsH ? fromStarts.headway == null : best?.headway == null);
        return best == null ? null : {
          headway: worseSparse ? null : worseH,
          withheld: worseSparse ? worseH : null,
          coverage: worse(fromStarts.coverage, best.coverage),
          maxGap: worse(fromStarts.maxGap, best.maxGap),
          sustained: fromStarts.sustained === false || best.sustained === false ? false : fromStarts.sustained,
        };
      };
      const overnight = readOvernight();
      // CIV-1764: the night-only headline floor below reads Overnight as before the start-up rule, so the rule never
      // makes a headline faster (TTC 320 Saturday to Eglinton: no Overnight figure now, and without the floor its
      // short turn's phase 2 value of 8 stood in place of the 12 it had).
      const overnightForFloor = keepingStartUpTrips(readOvernight);
      if (overnight) {
        feature.properties.headwayByPeriod = { ...(feature.properties.headwayByPeriod as HeadwayByPeriod), overnight: overnight.headway };
        // #961: the night-route path (#896) skips the period loop below, so mark a withheld row here.
        if (overnight.headway == null && overnight.withheld != null) withheldOvernightFeatures.add(feature);
        feature.properties.periodCoverageHeadway = { ...(feature.properties.periodCoverageHeadway as HeadwayByPeriod), overnight: overnight.coverage };
        feature.properties.maxGapByPeriod = { ...(feature.properties.maxGapByPeriod as HeadwayByPeriodMaxGap), overnight: overnight.maxGap };
        const sustained = { ...(feature.properties.headwayByPeriodSustained as HeadwayByPeriodSustained) };
        if ((overnight.headway ?? overnight.withheld) != null) sustained.overnight = overnight.sustained; else delete sustained.overnight;
        feature.properties.headwayByPeriodSustained = sustained;
      }
      if (overnightForFloor) {
        // The headline of a night-only line is never better than its overnight reading: phase 2
        // read 337 Saturday's three-trip short turn as every 23, against every 30 all night.
        // Only when the rescue above did not run; the tier only degrades.
        const headline = feature.properties.headway as number | null;
        // Only a line with no evening service either (no departure 09:00-23:00): Marin 30 on
        // Saturday runs every 30 from 20:30 to 02:00, and its overnight gap to the Sunday 05:30 trip
        // is not its headline.
        const overnightOnly = ![...stopMap.values()].some(times => times.some(t => t >= PERIODS.midday.start && t < PERIODS.late.start));
        // A withheld sparse value (#897) still floors it: the period shows no value, the headline
        // keeps the floor it had.
        const overnightFloor = overnightForFloor.headway ?? overnightForFloor.withheld;
        if (overnightOnly && !rescued && !limitedVariant && headline != null && overnightFloor != null && overnightFloor > headline) {
          feature.properties.headway = overnightFloor;
          const newTier = headwayToTierOn(overnightFloor, TIER_MAXES);
          if ((TIER_RANK[newTier] ?? -1) > (TIER_RANK[feature.properties.tier as string] ?? -1)) feature.properties.tier = newTier;
        }
      }
      // Pooled stop values can still describe the stops the thin shape serves (#690).
      publishStopData();
      // Without a rescue the phase 2 value of a two- or three-trip shape would stand as the
      // headline (cta J14 Saturday: a 32-stop shape run by two trips past a trunk every 10 read
      // 455). On a daytime line the headline is the worst pooled reading among the drawn stops
      // that have one, and a line with none is limited (CIV-150).
      if (limitedVariant) {
        feature.properties.headway = null;
      } else if (!rescued && !isMapless && lineRunsByDay()
        && feature.properties.serviceClass !== 'irregular' && feature.properties.tier !== 'span') {
        // Whether the line has a reading at all stays the count; which stops set its value is floorStop (CIV-209).
        const reading = drawnPatternStops().filter(p => readStop(p.stopId).hasReading);
        const vals = floorStopsOf(reading.map(p => p.stopId), id => allStopHw[id] != null).map(stopId => allStopHw[stopId]).filter((v): v is number => v != null);
        if (vals.length) {
          const headway = Math.max(...vals);
          feature.properties.headway = headway;
          const newTier = headwayToTierOn(headway, TIER_MAXES);
          if ((TIER_RANK[newTier] ?? -1) > (TIER_RANK[feature.properties.tier as string] ?? -1)) feature.properties.tier = newTier;
        } else if (!reading.length) {
          feature.properties.headway = null;
        }
        // Stops with a reading but no published value (saint-john 12: six trips whose all-day
        // sample rejects its 4-hour holes) keep phase 2's own headline.
      }
      settleTierOnStops(settleStopIds(boardableDrawnStops(coverageStops.map(p => p.stopId), dropOffOnlyStops)));
      // #1769/#1770 (CIV-2227 option 1): Step 4 never runs for this row, so its counts would stay those of its own list,
      // which a time-limited row keeps only inside the grading window (Kingston 22 "First Canada": 5 of its 8 weekday
      // trips; the 6:34, 23:02 and 23:38 were dropped). Count the whole day from its end-stop list, the one Step 4 reads.
      if (terminalId != null) {
        const endStopList = featureHeadsign && coverageStops.length > 1
          ? branchTerminalTimes(`${shortName}::${dirId}::${day}::${featureHeadsign}`, coverageStops.map(p => p.stopId), terminalId)
          : selectTerminalDepartureTimes(shapeMap?.get(terminalId), headsignMap?.get(terminalId));
        // Only where the list is this row's own trips: a headsign's end-stop list can also hold the trips of its other
        // patterns (SEPTA 98 weekday's 4-trip Norristown variant read the main pattern's 2 an hour, so it lost its
        // noOwnServiceByPeriod and showed "every 30" beside its own 6-hour gap, CIV-1069). More departures than the row's
        // own shape makes at its end stop are someone else's.
        const ownAtEnd = shapeMap?.get(terminalId)?.length;
        if (endStopList && endStopList.length > 0 && (ownAtEnd == null || endStopList.length <= ownAtEnd)) {
          // CIV-3934: the bars and the last trip run on into the next morning's night trips; the day total stays the day's own.
          const withNight = withNextMorning(endStopList, nextMorningAt(shortName, dirId, day, terminalId, endStopList, featureHeadsign));
          feature.properties.departuresByHour = computeHourDepartureCounts(withNight, SPARKLINE_HOURS);
          feature.properties.departuresInDay = countDayDepartures(endStopList);
          feature.properties.departureSpan = computeDepartureSpan(withNight, SPARKLINE_HOURS);
        }
      }
      return;
    }

    const published = publishStopData();
    if (!published) return;
    const { onShape, stopHeadways } = published;


    // Step 4: override feature headway + tier using the terminal stop's headway.
    // "to Niagara Falls GO every 15 min" is wrong — that's trunk frequency, not branch frequency.
    // Only trips that reach the terminal stop contribute to its headway, so it correctly reflects
    // how often service actually goes there. Falls back to all-stop median if terminal has no data.
    //
    // Headline period uses trip-dispatch midday when that's denser than times-at-terminus-in-window:
    // long trip runtimes drop late-midday departures from the terminal clock window (GO 94).
    if (feature.properties.serviceClass !== 'irregular' && feature.properties.tier !== 'span') {
      const terminalId = onShape[onShape.length - 1]?.stopId;
      // The headline reads the own pattern at the terminal (allStopHw may hold a pooled value
      // there, #690) or the qualifying destination pool.
      const ownTerminalTimes = terminalReadTimes(terminalId) ?? [];
      const headlinePool = pooledHeadlineTimes(terminalId);
      const hwVals = onShape.map(({ stopId }) => ownStopHw[stopId]).filter((v): v is number => v != null).sort((a, b) => a - b);
      // Step 4.1 (routeGrading.ts): the terminal's value, from the pool or the own pattern.
      const { ownTerminalMiddayHw, terminalHw, terminalMiddayHw, allStopMedian, poolUsed, terminalComputedHw } = terminalReading({ terminalId, ownTerminalTimes, pool: headlinePool, ownStopHwsSorted: hwVals });

      // If the terminal stop is shared, the combined terminal headway might be lower (better)
      // than the branch-specific headway. Do not override with the combined headway in that case.
      // Only override/degrade to the terminal headway if it is less frequent (higher) than branch
      // headway — unless branchHw itself is too thinly sampled to trust (issue #263: a sparse
      // branch's own median can be noisy/stale, wrongly blocking a real improvement), or unless
      // there's no genuine branch here to protect in the first place (issue #263 follow-up: a
      // flat route has no trunk/branch split, so branchHw vs. terminalComputedHw is just two
      // statistics of one uniform service, not a real protection scenario).
      const branchHw = feature.properties.headway as number | null;
      const branchTripCount = featureBranchTripCount.get(feature) ?? 0;
      // A terminal value from the all-day fallback window on fewer than four departures is a
      // two-gap mean, not a headway: keep the phase 2 branch value (metrolink Riverside, #733).
      const thinTerminalSample = branchHw != null
        && ownTerminalMiddayHw == null
        && terminalHw != null
        && isThinAllDayTerminalSample(metricStopMap.get(terminalId!) ?? [], branchTripCount);
      // That branch value can itself rest on a thin shape that won feature dedupe: ttc 35B
      // (Mount Dennis via Hullmar) is drawn on shape 1122586, 5 trips 05:03-05:44 whose own
      // median (10) over-claims a branch that runs about every 15 (6-22h at Mount Dennis, 77
      // trips). When the branch-scoped terminal sample Step 5 reads (the headsign's departures
      // at this terminal) has daytime service of its own (midday or PM peak), read the same
      // all-day window on it instead, and its tier (see scopedTerminalHeadline). Without
      // daytime service the branch value stands, so a night route's early-morning trips never
      // become its headline (ttc 329 and 334 Sunday would go from 30 to 20 and 23).
      const scoped = thinTerminalSample
        ? scopedTerminalHeadline(
          featureHeadsign && coverageStops.length > 1
            ? branchTerminalTimes(`${shortName}::${dirId}::${day}::${featureHeadsign}`, coverageStops.map(p => p.stopId), terminalId!)
            : selectTerminalDepartureTimes(shapeMap?.get(terminalId!), headsignMap?.get(terminalId!)),
          day as DayType,
          featureRoute?.route_type ?? '',
        )
        : null;
      // The branch decision runs on plain medians (resolveTerminalHeadline, #772).
      const plainStopHws = Object.keys(stopHeadways).map(id => allStopHwPlain[id]).filter((v): v is number => v != null).sort((a, b) => a - b);
      const plainMid = Math.floor(plainStopHws.length / 2);
      const plainAllStopMedian = plainStopHws.length === 0 ? allStopMedian
        : plainStopHws.length % 2 === 0 ? Math.round((plainStopHws[plainMid - 1] + plainStopHws[plainMid]) / 2) : plainStopHws[plainMid];
      const plainTerminalComputedHw = (terminalId ? allStopMiddayHwPlain[terminalId] ?? allStopHwPlain[terminalId] : undefined)
        ?? plainAllStopMedian;
      const plainNonTerminalStopHws = onShape.slice(0, -1)
        .map(({ stopId }) => allStopHwPlain[stopId])
        .filter((v): v is number => v != null);
      // #771: the drawn stops some pooled variants skip (MTA Silver to Curtis Bay: the Morgan
      // State stops before the Hopkins short trips join run every 40 in the evening against 20
      // combined), read where #690 pools them; the terminal itself is read from the pool already
      // (freedom M to Pittsburgh: the drawn variant's own terminal is a stop 3 of 10 trips end at).
      // A drawn stop has a real all-day reading when its list passes the same rule as the
      // segments and the thin-shape rescue (scopedTerminalHeadline: a daytime window of three
      // departures, four over 6-22h, spread past a burst). A stop without one is drawn limited
      // and left out of the headline (CIV-150: cta J14 Saturday read 455 from a two-trip tail
      // under segments every 10; nine lines read no headline at all for one such stop).
      const worstDrawnStopHw = (): number | undefined => {
        const readable = (id: string) => !ownFallbackHw.has(id) && allStopHw[id] != null;
        const vals = floorStopsOf(servedByFewerTrips(headlinePool), readable)
          .filter(stopId => !ownFallbackHw.has(stopId))
          .map(stopId => allStopHw[stopId])
          .filter((v): v is number => v != null);
        return vals.length ? Math.max(...vals) : undefined;
      };
      // No drawn stop with a real all-day reading, the terminal included: the line is limited and
      // has no all-day headline (translink 6727 weekday, pace 807 weekday read 227 and 321 from a
      // terminal's sparse all-day fallback while every segment was limited).
      const readingStops = isMapless ? [] : drawnPatternStops().filter(p => readStop(p.stopId).hasReading);
      const terminalHasReading = !terminalId || readStop(terminalId).hasReading;
      // The own pattern's terminal sample is sparse when it has fewer than
      // MIN_ALL_DAY_TERMINAL_DEPARTURES daytime departures, or fewer than
      // MIN_POOLED_TIER_DEPARTURES while the pooled list at that stop holds at least twice as
      // many (cta J14 Saturday to Madison & Jefferson: four trips on a 32-stop shape, terminal
      // pooled every 10, own departures read 455). A real branch (ttc 38 from Rouge Hill, 81
      // own departures against a terminal pooled every 7) is not sparse and keeps #772's rule.
      const ownTerminalDaytime = terminalId ? new Set([...(metricStopMap.get(terminalId) ?? [])].filter(t => t >= HEADLINE_WINDOWS.allDay.start && t <= HEADLINE_WINDOWS.allDay.end)).size : 0;
      const mergedTerminalDaytime = terminalId ? new Set([...(stopMetricMap.get(terminalId) ?? [])].filter(t => t >= HEADLINE_WINDOWS.allDay.start && t <= HEADLINE_WINDOWS.allDay.end)).size : 0;
      const ownTerminalHasReading = !terminalId || (ownTerminalDaytime >= MIN_ALL_DAY_TERMINAL_DEPARTURES
        && !(ownTerminalDaytime < MIN_POOLED_TIER_DEPARTURES && mergedTerminalDaytime >= 2 * ownTerminalDaytime));
      const lineHasReading = isMapless || !terminalId || !lineRunsByDay() || poolUsed || scoped != null
        || terminalHasReading || readingStops.length > 0;
      // A sparse own terminal on a line whose drawn stops have pooled readings: the headline is
      // the worst reading among those stops, never the sparse own value (455), unless the pool or
      // the thin-shape rescue already speaks for the terminal.
      const worstReadingStop = (): number | undefined => {
        // CIV-209: only stops that count (floorStop) set the worst reading; whether the line or its terminal has a
        // reading at all (readingStops, terminalHasReading) stays the count, so no line loses its headline here.
        const vals = floorStopsOf(readingStops.map(p => p.stopId), id => allStopHw[id] != null).map(stopId => allStopHw[stopId]).filter((v): v is number => v != null);
        return vals.length ? Math.max(...vals) : undefined;
      };
      // Step 4.2 and 4.3 (routeGrading.ts): the headline, then the tier it supports.
      // A midday value read off three uneven departures is a two-gap mean (wsf 131 Anacortes,
      // 205 and 100 read 153): keep the phase 2 branch value, as for a thin all-day sample (#745),
      // unless a gap is a midday hole that value would hide (#833).
      const unevenMiddayTerminal = !poolUsed
        && branchHw != null
        && terminalMiddayHw != null
        && isUnevenTwoGapMiddayTerminalSample(metricStopMap.get(terminalId!) ?? [], branchTripCount, branchHw);
      const headway = !lineHasReading || middayVariant(terminalId) ? null
        : ((!terminalHasReading || !ownTerminalHasReading) && !poolUsed && scoped == null && lineRunsByDay() && worstReadingStop() != null) ? worstReadingStop()!
        : decideHeadline({
        unevenMiddayTerminal,
        branchHw,
        branchTripCount,
        terminalComputedHw,
        hasPool: poolUsed,
        thinTerminalSample,
        scoped,
        worstDrawnStopHw: poolUsed ? worstDrawnStopHw() : undefined,
        plainTerminalComputedHw,
        plainNonTerminalStopHws,
        pooledPlainTerminalHw: pooledTerminalHeadway(terminalId ? headsignMap?.get(terminalId) : undefined),
      });
      feature.properties.headway = headway;
      feature.properties.tier = settleTier(feature.properties.tier as string, headway, scoped, TIER_MAXES);
      // #728: the tier is phase 2's every-gap grade of the one shape that won dedupe, while the
      // period values below read the whole destination at the terminal. A shape that covers part
      // of the day or has one hole is graded 60 or infrequent beside periods of 8-20 (Brampton 7
      // Kennedy South: the 7 shape has one 38-minute evening gap, the destination runs every 8). When the
      // destination's branch-scoped pool (the headsign's trips serving at least two thirds of
      // the drawn stops and every stop of the last third) has more unique departures at the
      // terminal than the shape and at least MIN_POOLED_TIER_DEPARTURES, grade that pool with
      // the same every-gap rule over the same window at every drawn stop (the same trips can
      // leave a longer gap at an earlier stop: guelph 19 Sunday, 31 minutes at one outer stop
      // against 25 at the terminal) and take the worst grade, never past what the headline
      // supports. A drawn stop at which the pool has no all-day grade (too few daytime departures,
      // or a daytime hole among the trips that serve it: the first stop of septa 2 Johnston, where
      // 50 of the 61 pool trips start and leave a 96-minute evening hole the other 11 fill further
      // in; rtcsnv 110 Eastern Northbound, a 121-minute hole at the first stop) refuses the lift:
      // the lifted tier would overstate that stop. Unique times only: phase 1 drops duplicate departures, and a
      // zero-minute gap would loosen the allowance (wsf 73: 161 trips, 23 distinct times).
      // Irregular lines are left alone; nothing here changes a headway.
      if (featureHeadsign && coverageStops.length > 1 && terminalId
        && feature.properties.serviceClass !== 'irregular' && feature.properties.tier !== 'span' && headway != null) {
        const hsKey = `${shortName}::${dirId}::${day}::${featureHeadsign}`;
        const drawnIds = coverageStops.map(p => p.stopId);
        const shapeTerminalDepartures = new Set(shapeMap?.get(terminalId) ?? []).size;
        const poolDepartures = new Set(branchPoolTimesAt(hsKey, drawnIds, terminalId, true)).size;
        if (poolDepartures >= MIN_POOLED_TIER_DEPARTURES && poolDepartures > shapeTerminalDepartures) {
          // Step 4.4 (routeGrading.ts): the pool's worst every-gap grade over the drawn stops and
          // the other weekdays, never past the headline.
          feature.properties.tier = liftTierOnDestinationPool({
            currentTier: feature.properties.tier as string,
            headway,
            day: day as DayType,
            drawnStopIds: drawnIds,
            gradeAt: (stopId, weekday) => scopedTerminalHeadline(branchPoolTimesAt(hsKey, drawnIds, stopId, true, weekday), day as DayType, featureRoute?.route_type ?? '')?.tier ?? null,
            otherWeekdays: () => otherWeekdayPools(hsKey),
            tiers: TIER_MAXES,
          });
        }
      }
      // An ungraded drawn stop refuses the lift, so drop-off-only stops (ungraded by design,
      // #879) are left out of the list the lift walks; the pool's stop scope keeps them.
      settleTierOnStops(settleStopIds(boardableDrawnStops(coverageStops.map(p => p.stopId), dropOffOnlyStops)), featureHeadsign && coverageStops.length > 1 ? (() => {
        const hsKey = `${shortName}::${dirId}::${day}::${featureHeadsign}`;
        const drawnIds = coverageStops.map(p => p.stopId);
        return {
          gradeOnWeekday: (stopId: string, weekday: { name: DayName; tripIds: Set<string> }) =>
            scopedTerminalHeadline(branchPoolTimesAt(hsKey, drawnIds, stopId, true, weekday), day as DayType, featureRoute?.route_type ?? '')?.tier ?? null,
          otherWeekdays: () => otherWeekdayPools(hsKey),
        };
      })() : undefined);
      // Minimum stop headway — the best frequency available anywhere on this route.
      // Used by passesRouteFilter so routes with high-frequency sections aren't excluded
      // even when the terminal headway doesn't meet the active threshold (pairs with AI-97 clipping).
      feature.properties.minStopHeadway = hwVals[0] ?? Object.values(stopHeadways).sort((a, b) => a - b)[0];
    }

    // Step 5: set headwayByPeriod from the terminal stop only.
    // "to Niagara Falls GO every 30 min AM Peak" means trains arrive at Niagara Falls every
    // 30 min — not at a station 75 km away. Using the full-shape median inflates the period
    // headway by borrowing from other headsigns that share the trunk but don't go to the
    // terminal. The terminal stop (highest t in onShape) is the authoritative source.
    //
    // minStopHeadwayByPeriod uses all on-shape stops so the filter correctly shows the route
    // when ANY part of it meets the active threshold (pairs with AI-97 shape clipping).
    // #865: the period values read the last pooled stop where the drawn terminal alone does not
    // pool and a sibling pattern ends at another terminal nearby (terminalReadsSibling).
    const terminalStopId = terminalReadsSibling().reads ? terminalReadsSibling().lastPooled ?? onShape[onShape.length - 1]?.stopId : onShape[onShape.length - 1]?.stopId;
    const terminalPeriodHw = terminalStopId ? allStopPeriodHw[terminalStopId] : undefined;
    const featHeadsign = featureMetricHeadsign(feature);
    const hsStopMap = featHeadsign
      ? stopDepsByHeadsignGroup.get(`${shortName}::${dirId}::${day}::${featHeadsign}`)
      : undefined;
    const headsignTerminalTimes = terminalStopId ? hsStopMap?.get(terminalStopId) : undefined;
    // Terminal-stop raw times are authoritative for the displayed period headway below, but
    // Night Service is a route-level departure test. The route endpoints are used so the window
    // edges are measured from dispatches, not arrivals that are shifted by the route's travel
    // time. Read directly from stop_times rather than result.times because feeds such as TTC
    // Line 1 can lose post-midnight departures during phase 1/2 analysis.
    const terminalRawTimes = (headsignTerminalTimes && headsignTerminalTimes.length > 0)
      ? headsignTerminalTimes
      : terminalReadTimes(terminalStopId);
    // Frequent Network (#294 follow-on): entirely within normal (non-extended-hour) GTFS notation,
    // so unlike Night Service this needs no service_id union across the midnight boundary --
    // terminalRawTimes alone is the right input. Weekday only, per Atlas-Editorial research/frequent-service-research-2026-09/CRITERIA.md.
    feature.properties.researchFrequentService = terminalRawTimes
      ? computeResearchFrequentService(terminalRawTimes)
      : { daytime15: false, daytime30: false, extended15: false, extended30: false };
    // #690: the period values read the same destination pool as the headline when it qualifies.
    const periodPoolTimes = pooledHeadlineTimes(terminalStopId);
    const periodsFromPool = periodPoolTimes != null;
    const scopedTerminalList = periodPoolTimes ?? selectTerminalDepartureTimes(
      terminalStopId ? shapeMap?.get(terminalStopId) : undefined,
      headsignTerminalTimes,
    );
    // The row has a terminal list only when it holds a departure: one definition for the period
    // values, the hour values, their gaps and the departure counts, so an empty list never reads
    // as "a list" to one of them and "no list" to another (CIV-1109 review note).
    const terminalScopedTimes = scopedTerminalList && scopedTerminalList.length > 0 ? scopedTerminalList : undefined;
    const headsignTerminalPeriodHw = terminalScopedTimes ? computePeriodHeadways(terminalScopedTimes) : undefined;
    const headsignTerminalMaxGaps = terminalScopedTimes ? computePeriodMaxGaps(terminalScopedTimes) : undefined;
    const headsignTerminalPeriodSustained = terminalScopedTimes ? computePeriodSustained(terminalScopedTimes) : undefined;
    const terminalPeriodSustained = terminalStopId ? allStopPeriodSustained[terminalStopId] : undefined;
    const terminalPeriodMaxGaps = terminalStopId ? allStopPeriodMaxGaps[terminalStopId] : undefined;
    const terminalPeriodIsBranchScoped = !!headsignTerminalPeriodHw;
    // Select the time array before looking up a period: a scoped null is real no-service,
    // not permission to borrow departures from another branch at the same stop.
    const terminalCoverage = computePeriodCoverageHeadways(
      terminalScopedTimes ?? terminalReadTimes(terminalStopId) ?? [],
    );
    const branchCoverage = feature.properties.periodCoverageHeadway as HeadwayByPeriod;
    // CIV-1959 follow-up (ATLAS_BRANCH_READINGS=1): the row's own late start or early end, read like a stretch's (periodEdge: CIV-1241,
    // CIV-1411, #934) on the same list its coverage wait reads, so a row that starts or stops inside a period can say when.
    const rowEdgeTimes = terminalScopedTimes ?? terminalReadTimes(terminalStopId) ?? [];
    const rowEdges: Partial<Record<PeriodKey, ReturnType<typeof periodEdge>>> = {};
    const rowGaps: Partial<Record<PeriodKey, ReturnType<typeof periodOneGap>>> = {};
    const periodCoverage: HeadwayByPeriod = {};
    const periodMedians: HeadwayByPeriod = {};
    const periodMaxGaps: HeadwayByPeriodMaxGap = {};
    const periodSustained: HeadwayByPeriodSustained = {};
    const periodMins: Partial<Record<PeriodKey, number>> = {};
    const branchPeriodHw = feature.properties.headwayByPeriod as HeadwayByPeriod | undefined;
    const branchPeriodMaxGaps = feature.properties.maxGapByPeriod as HeadwayByPeriodMaxGap | undefined;
    const branchPeriodSustained = feature.properties.headwayByPeriodSustained as HeadwayByPeriodSustained | undefined;
    // #897: the overnight value decidePeriod withheld; the headsign trunk minimum below still
    // compares against it, so only the period value itself changes.
    let sparseOvernightDecided: number | null = null;
    const noOwnService: PeriodKey[] = [];
    // #2103 (CIV-3800 B): the row's own arrivals at its reading stop, counted on its headsign-scoped list only; a row whose
    // list is the stop's all-headsign list (a loop with no direction or headsign in the feed, Yakima 2) has none of its own.
    const rowOwnArrivals: Partial<Record<PeriodKey, number>> = {};
    const rowHasOwnList = terminalScopedTimes != null;
    for (const pk of Object.keys(PERIODS) as PeriodKey[]) {
      // #897: a sparse overnight window's withheld value still picks the source (decidePeriod).
      const hsSparseH = pk === 'overnight' && headsignTerminalPeriodHw ? sparseOvernightHeadway(terminalScopedTimes ?? []) : null;
      const stopSparseH = pk === 'overnight' && terminalStopId ? sparseOvernightStopHw[terminalStopId] ?? null : null;
      const hsH = headsignTerminalPeriodHw?.[pk] ?? hsSparseH;
      const termH = hsH ?? terminalPeriodHw?.[pk] ?? stopSparseH ?? null;
      const termSparse = termH != null && (hsH == null ? terminalPeriodHw?.[pk] == null : hsSparseH != null);
      const branchSparseH = pk === 'overnight' ? sparseOvernightBranchHw.get(feature) ?? null : null;
      // #771: the drawn stops some pooled variants skip, read where #690 pools them (see
      // worstDrawnStopHw in Step 4): the one with the worst value this period, with its own
      // companions. A stop with no value this period is left out, as the headline leaves out a
      // stop with no all-day reading (cambus 41 weekday Loop: midday every 20 at 18 departures
      // read no midday at all for one such stop). Null when the periods do not come from the pool.
      let worstDrawnStop: PeriodValue | null = null;
      if (periodsFromPool) {
        const periodReadable = (id: string) => !(ownFallbackPeriodHw.get(id)?.has(pk) && !thinPoolFallbackPeriodHw.get(id)?.get(pk))
          && (allStopPeriodHw[id]?.[pk] != null || thinPoolFallbackPeriodHw.get(id)?.get(pk) != null);
        for (const stopId of floorStopsOf(servedByFewerTrips(periodPoolTimes), periodReadable, pk === 'overnight')) {
          const thin = thinPoolFallbackPeriodHw.get(stopId)?.get(pk);
          if (ownFallbackPeriodHw.get(stopId)?.has(pk) && !thin) continue;
          const stopH = allStopPeriodHw[stopId]?.[pk] ?? (pk === 'overnight' ? sparseOvernightStopHw[stopId] : undefined);
          const candidate: PeriodValue | null = thin ?? (stopH == null ? null : {
            ...(allStopPeriodHw[stopId]?.[pk] == null ? { sparse: true } : {}),
            headway: stopH,
            coverage: allStopPeriodCoverageHw[stopId]?.[pk] ?? null,
            maxGap: allStopPeriodMaxGaps[stopId]?.[pk] ?? null,
            sustained: allStopPeriodSustained[stopId]?.[pk],
          });
          if (candidate?.headway == null) continue;
          if (worstDrawnStop == null || candidate.headway > (worstDrawnStop.headway ?? -Infinity)) worstDrawnStop = candidate;
        }
      }
      // Step 5 (routeGrading.ts): the period's value and its companions.
      const period = decidePeriod({
        termH,
        branchH: branchPeriodHw?.[pk] ?? branchSparseH,
        terminalIsBranchScoped: terminalPeriodIsBranchScoped,
        worstDrawnStop,
        terminalCoverage: terminalCoverage[pk] ?? null,
        branchCoverage: branchCoverage[pk] ?? null,
        hasScopedTimes: terminalScopedTimes != null,
        termMaxGap: headsignTerminalMaxGaps?.[pk] ?? terminalPeriodMaxGaps?.[pk] ?? null,
        branchMaxGap: branchPeriodMaxGaps?.[pk] ?? null,
        termSustained: headsignTerminalPeriodSustained?.[pk] ?? terminalPeriodSustained?.[pk],
        branchSustained: branchPeriodSustained?.[pk],
        termSparse,
        branchSparse: branchSparseH != null,
      });
      // CIV-1069: a headsign with its own terminal list but under three of its own departures in the period
      // shows a value read from other headsigns' trips at the stop (CTA 77 Belmont & Octavia: "every 10" at
      // AM peak with no trip of its own). The value stays (the route filter reads it: a short variant's far
      // end may really be served that rarely); the card row reads Irregular for these periods.
      if (headsignTerminalPeriodHw && period.headway != null && hsSparseH == null) {
        const { start, end } = PERIODS[pk];
        const own = departuresInWindow(terminalScopedTimes ?? [], start, end, true).length;
        if (own < 3) noOwnService.push(pk);
      }
      if (rowHasOwnList) {
        const { start, end } = PERIODS[pk];
        const own = departuresInWindow(terminalScopedTimes!, start, end, true).length;
        if (own > 0) rowOwnArrivals[pk] = own;
      }
      if (period.withheld != null) sparseOvernightDecided = period.withheld;
      if (pk === 'overnight' && period.withheld != null && period.headway == null) withheldOvernightFeatures.add(feature);
      periodMedians[pk] = period.headway;
      periodCoverage[pk] = period.coverage;
      if (branchReadingsFromEnv() && pk !== 'overnight' && period.headway != null && period.coverage != null) {
        // The filter's own value for the row (stretchFilterValue): a steady period within PERIOD_COVERAGE_MAX_HEADWAY reads its spacing, never its wait,
        // so it has no edge; any other period reads its full-window wait, and an edge that sets it is worded.
        // #1715: the steadiness the card reads, after D8's midpoint test (headwayByPeriodSustainedMid, applied to the flag below):
        // a period D8 calls unsteady reads its wait on the card, so its edge is read here (TTC 510 weekday evening to Queens Quay:
        // "every 10 min until 10:03 PM", not a bare 57).
        const steady = period.sustained === true && (feature.properties.headwayByPeriodSustainedMid as HeadwayByPeriodSustained | undefined)?.[pk] !== false;
        const edgeValue = periodFilterValue({ headway: period.headway, coverage: period.coverage, sustained: steady }) as number;
        const edge = periodEdge(rowEdgeTimes, PERIODS[pk].start, PERIODS[pk].end, edgeValue);
        if (edge) rowEdges[pk] = edge;
        else {
          // D6 (settled): steady service with one gap in it reads "every N min, with one M min gap", the row's own wait being that gap.
          const gap = periodOneGap(rowEdgeTimes, PERIODS[pk].start, PERIODS[pk].end);
          if (gap && Math.ceil(gap.gap) === edgeValue) rowGaps[pk] = gap;
        }
      }
      periodMaxGaps[pk] = period.maxGap;
      if (period.headway != null || period.withheld != null) periodSustained[pk] = period.sustained;
      const allVals = onShape
        .map(({ stopId }) => ownStopPeriodHw[stopId]?.[pk])
        .filter((v): v is number => v != null);
      if (allVals.length > 0) periodMins[pk] = Math.min(...allVals);
    }
    feature.properties.headwayByPeriod = periodMedians;
    if (Object.keys(rowEdges).length > 0) feature.properties.rowPeriodEdge = rowEdges;
    if (Object.keys(rowGaps).length > 0) feature.properties.rowPeriodGap = rowGaps;
    feature.properties.periodCoverageHeadway = periodCoverage;
    feature.properties.maxGapByPeriod = periodMaxGaps;
    feature.properties.headwayByPeriodSustained = periodSustained;
    feature.properties.minStopHeadwayByPeriod = periodMins;
    if (noOwnService.length > 0) feature.properties.noOwnServiceByPeriod = noOwnService;
    if (Object.keys(rowOwnArrivals).length > 0 && terminalScopedTimes) {
      feature.properties.rowOwnArrivalsByPeriod = rowOwnArrivals;
      rowOwnLists.set(feature, `${feature.properties.routeId}|${day}|${terminalScopedTimes.join(',')}`);
    }


    // Headsign-scoped trunk minimums for route-card range display. minStopHeadwayByPeriod
    // stays route-wide (combined deps) so map filters still show routes when any section qualifies.
    if (hsStopMap) {
      const hsPeriodHw: Record<string, Partial<Record<PeriodKey, number>>> = {};
      for (const [stopId, times] of hsStopMap) {
        times.sort((a, b) => a - b);
        const byPeriod: Partial<Record<PeriodKey, number>> = {};
        for (const pk of Object.keys(PERIODS) as PeriodKey[]) {
          const ph = periodHeadwayInWindow(times, pk, false);
          if (ph != null) byPeriod[pk] = ph;
        }
        if (Object.keys(byPeriod).length > 0) hsPeriodHw[stopId] = byPeriod;
      }
      const headsignPeriodMins: Partial<Record<PeriodKey, number>> = {};
      for (const pk of Object.keys(PERIODS) as PeriodKey[]) {
        const vals = onShape
          .map(({ stopId }) => hsPeriodHw[stopId]?.[pk])
          .filter((v): v is number => v != null);
        const minHw = headsignOverlapMinHeadway(vals, periodMedians[pk] ?? (pk === 'overnight' ? sparseOvernightDecided : null));
        if (minHw != null) headsignPeriodMins[pk] = minHw;
      }
      if (Object.keys(headsignPeriodMins).length > 0) {
        feature.properties.headsignMinStopHeadwayByPeriod = headsignPeriodMins;
      }
    }

    // Hourly headways from terminal stop for the sparkline.
    const terminalHourHw = terminalStopId ? allStopHourHw[terminalStopId] : undefined;
    // The hourly series is floored like the period values (#771): an hour read from the
    // destination pool is never better than the worst drawn stop some pooled trips skip, so the
    // card's chart and its rows rate the same line. An hourly stop has no hour value (the hour
    // window needs three departures), so its period value stands in (TriMet 35's deviation
    // stops: every 60 under a trunk every 30).
    const hourFloorStops = periodsFromPool ? floorStopsOf(servedByFewerTrips(periodPoolTimes), id => allStopHw[id] != null) : [];
    const overnightHourFloorStops = periodsFromPool ? floorStopsOf(servedByFewerTrips(periodPoolTimes), () => true, true) : [];
    const hourFloor = (h: number): { headway: number; stopId: string; standIn: boolean } | null => {
      const pk = periodKeyForHour(h);
      let floor: { headway: number; stopId: string; standIn: boolean } | null = null;
      for (const stopId of pk === 'overnight' ? overnightHourFloorStops : hourFloorStops) {
        // A stop the period floor skips this period (its pooled reading published nothing and
        // the own pattern's value stood in) is skipped here too, hour value or stand-in, so the
        // chart never shows a floor the row beside it does not.
        if (pk != null && ownFallbackPeriodHw.get(stopId)?.has(pk)) continue;
        let v = allStopHourHw[stopId]?.[h] ?? null;
        let standIn = false;
        if (v == null && pk != null) {
          // The period value stands in only where the stop really has a departure this hour.
          const own = stopMetricMap.get(stopId) ?? [];
          // #897: a withheld sparse overnight value still stands in, so the hour chart keeps its floor.
          if (own.some(t => t >= h * 60 && t < h * 60 + 60)) { v = allStopPeriodHw[stopId]?.[pk] ?? (pk === 'overnight' ? sparseOvernightStopHw[stopId] ?? null : null); standIn = v != null; }
        }
        if (v != null && (floor == null || v > floor.headway)) floor = { headway: v, stopId, standIn };
      }
      return floor;
    };
    // The hours the floor raised, with the floor stop's longest gap in that hour, so
    // maxGapByHour follows the value; under a stand-in the clock hour alone can read a gap
    // shorter than the period value it stands in for, so the gap is the larger of the two.
    const flooredHourGap: Record<number, number | null> = {};
    const terminalHours = terminalScopedTimes ? computeHourHeadways(terminalScopedTimes, SPARKLINE_HOURS) : null;
    const headsignTerminalHourHw = terminalScopedTimes
      ? Object.fromEntries(
          SPARKLINE_HOURS.map(h => {
            const v = terminalHours![h] ?? null;
            const floor = hourFloor(h);
            if (v != null && floor != null && floor.headway > v) {
              const pk = periodKeyForHour(h);
              const hourGap = computeHourMaxGaps(stopMetricMap.get(floor.stopId) ?? [], [h])[h] ?? null;
              const periodGap = pk ? allStopPeriodMaxGaps[floor.stopId]?.[pk] ?? null : null;
              flooredHourGap[h] = floor.standIn
                ? (hourGap == null ? periodGap : periodGap == null ? hourGap : Math.max(hourGap, periodGap))
                : (hourGap ?? periodGap);
              return [h, floor.headway];
            }
            return [h, v];
          }),
        ) as HeadwayByHour
      : undefined;
    const terminalHourGaps = terminalStopId
      ? computeHourMaxGaps(terminalReadTimes(terminalStopId) ?? [], SPARKLINE_HOURS)
      : undefined;
    const headsignTerminalHourGaps = terminalScopedTimes
      ? computeHourMaxGaps(terminalScopedTimes, SPARKLINE_HOURS)
      : undefined;
    // CIV-1010: departures per hour from the same list as the hour's gap, so the two always agree on the source.
    // CIV-1611: the list the terminal counts read, so the span's ends come from the same departures as the counts.
    const terminalDepartureList = terminalScopedTimes ?? (terminalStopId ? terminalReadTimes(terminalStopId) ?? [] : undefined);
    // CIV-3934 (#2147): the counts and the span run on into the next morning's night trips (withNextMorning); the day
    // total (departuresInDay) stays the day's own list.
    const terminalNightList = terminalDepartureList && terminalStopId
      ? withNextMorning(terminalDepartureList, nextMorningAt(shortName, dirId, day, terminalStopId, terminalDepartureList, featureHeadsign))
      : terminalDepartureList;
    const terminalHourDepartures = terminalNightList ? computeHourDepartureCounts(terminalNightList, SPARKLINE_HOURS) : undefined;
    const terminalHourIsBranchScoped = !!headsignTerminalHourHw;
    const branchHourHw = feature.properties.headwayByHour as HeadwayByHour | undefined;
    if (branchHourHw) {
      const mergedHourHw: HeadwayByHour = {};
      const branchHourGaps = feature.properties.maxGapByHour as Record<number, number | null> | undefined;
      const mergedHourGaps: Record<number, number | null> = {};
      const branchHourDepartures = feature.properties.departuresByHour as Record<number, number> | undefined;
      const mergedHourDepartures: Record<number, number> = {};
      const hourFromTerminal: Record<number, boolean> = {};
      // CIV-1109 (#1214): an hour with no departure on the row's terminal list (the list the
      // departure counts above read) shows no value. The fallbacks, the stop's all-headsign list
      // and then the row's own list, only ever borrowed other service into it: Madison 80 via
      // Eagle Heights read the plain Memorial Union trips, every 4-5, at 2-4 PM.
      const terminalHourList = terminalScopedTimes?.length ? terminalScopedTimes : (terminalStopId ? metricStopMap.get(terminalStopId) : undefined);
      for (const h of SPARKLINE_HOURS) {
        const terminalEmpty = terminalHourList != null && terminalHourList.length > 0 && !hasDepartureInClockHour(terminalHourList, h * 60);
        const termH = terminalEmpty ? null : (headsignTerminalHourHw?.[h] ?? terminalHourHw?.[h] ?? null);
        const bH = branchHourHw[h] ?? null;
        const resolvedH = terminalEmpty ? null : resolveTerminalPeriodHeadway(termH, bH, terminalHourIsBranchScoped);
        mergedHourHw[h] = resolvedH;
        mergedHourGaps[h] = resolvedH === termH
          ? (h in flooredHourGap ? flooredHourGap[h] : (headsignTerminalHourGaps?.[h] ?? terminalHourGaps?.[h] ?? null))
          : (branchHourGaps?.[h] ?? null);
        const departures = resolvedH === termH ? terminalHourDepartures?.[h] : branchHourDepartures?.[h];
        if (departures) { mergedHourDepartures[h] = departures; hourFromTerminal[h] = resolvedH === termH; }
      }
      feature.properties.headwayByHour = mergedHourHw;
      feature.properties.maxGapByHour = mergedHourGaps;
      if (terminalHourDepartures && terminalDepartureList?.length) {
        // #1770 (CIV-2227 option 1): the counts and the span read one list for the whole day, the row's end-stop list.
        // Picking each hour from whichever list set its headway counted a trip near the hour line twice (Kingston 10: 34
        // trips each way against the feed's 33): the end-stop list and the row's own list read it about 30 min apart.
        feature.properties.departuresByHour = terminalHourDepartures;
        feature.properties.departuresInDay = countDayDepartures(terminalDepartureList);
        feature.properties.departureSpan = computeDepartureSpan(terminalNightList!, SPARKLINE_HOURS);
      } else {
        // #1873: the merged hours, plus the row's own trips outside them (a night trip written before 5 AM).
        const hourTotal = (byHour: Record<number, number> | undefined) => totalDepartures(Object.values(byHour ?? {}));
        const ownOutside = typeof feature.properties.departuresInDay === 'number' ? feature.properties.departuresInDay - hourTotal(branchHourDepartures) : 0;
        feature.properties.departuresInDay = hourTotal(mergedHourDepartures) + Math.max(0, ownOutside);
        feature.properties.departuresByHour = mergedHourDepartures;
        feature.properties.departureSpan = mergedDepartureSpan(mergedHourDepartures, hourFromTerminal, terminalDepartureList, feature.properties.departureSpan as DepartureSpan | undefined);
      }
    } else if (terminalHourHw) {
      feature.properties.headwayByHour = terminalHourHw;
      feature.properties.maxGapByHour = headsignTerminalHourGaps ?? terminalHourGaps;
      if (terminalHourDepartures) {
        feature.properties.departuresByHour = terminalHourDepartures;
        feature.properties.departuresInDay = terminalDepartureList ? countDayDepartures(terminalDepartureList) : undefined;
        feature.properties.departureSpan = terminalNightList ? computeDepartureSpan(terminalNightList, SPARKLINE_HOURS) : undefined;
      }
    }
  };
  // CIV-3928: an irregular or span row in no shared pool runs twice. The pass reading the pool keeps only its stop values
  // (READ_ONLY_POOL_STOP_FIELDS); every other figure (trip counts, row headways, coverage, night, filter values) and every
  // side table comes from the pass on the row's own trips, which runs last. Bee-Line 40 to WCC: 2 own weekday trips, not
  // the 12 its stops' merged lists hold.
  for (const [feature, { shortName, dirId, day }] of featureStopHeadwaySlots) {
    if (!readsPoolReadOnly(feature) || readsSharedPool(feature)) { processStopRow(feature, shortName, dirId, day, false); continue; }
    const props = feature.properties as Record<string, unknown>;
    const before = structuredClone(props);
    processStopRow(feature, shortName, dirId, day, true);
    const pooledStopValues = Object.fromEntries(READ_ONLY_POOL_STOP_FIELDS.filter(k => k in props).map(k => [k, props[k]]));
    for (const k of Object.keys(props)) delete props[k];
    Object.assign(props, before);
    processStopRow(feature, shortName, dirId, day, false);
    for (const k of READ_ONLY_POOL_STOP_FIELDS) {
      if (k in pooledStopValues) props[k] = pooledStopValues[k];
    }
  }

  // A day where one origin of a slot is drawn alone gets its plain row back (CIV-221).
  clearLoneOriginRows(features as Array<{ properties: Record<string, unknown> }>);
  stampOriginRowOwnTrips(features as Array<{ properties: Record<string, unknown> }>, convergingOriginKeys(options?.convergingOriginRows));
  annotateShortTurnVariants(features, shapes);
  addOffEndTripsToDayCounts();
  stampWorstDirectionHeadways(features);
  // CIV-1331 review: rows without stretch data are graded one by one above; a route runs through the night only when
  // every direction does (the settled rule: never one direction alone), so combine them here, before any surface reads
  // the row flags (the map overlay, the Night Service index and list, nightRoutesInView). A row keeps a grade only when
  // every direction of its route that day has a row passing it. Stretch rows are graded again below from the
  // route's own every-direction verdict. Routes whose directions the feed did not give (synthesized) are left as rows.
  combineRowNightDirections([...featureStopHeadwaySlots]
    .filter(([feature]) => !gtfs.synthesizedDirectionRouteIds?.has(feature.properties.routeId as string))
    .map(([feature, { shortName, dirId, day }]) => ({ routeDay: `${shortName}::${day}`, dirId, props: feature.properties as Record<string, unknown> })));
  stampRouteIrregularDirection(features);

  // CIV-1204: the headline each row had before the rider wait replaced it. Feed quality's stop-versus-route check
  // measures the feed, so it keeps reading this value (a longer rider wait is not a feed problem).
  const headlineBeforeRiderWait = new Map<GeoJsonFeature, number>();
  // Frequency focus step 3, shadow only: the stretch selector's values beside today's, for the
  // report. Nothing reads them, and tiles leave them out. Routes with no direction_id in the feed
  // get no stretch data, as the midday cap does, unless their directions were read from stop order
  // (CIV-1500: those are not marked synthesized).
  {
    const synthesizedGroups = new Set<string>();
    for (const [feature, { shortName }] of featureStopHeadwaySlots) {
      if (gtfs.synthesizedDirectionRouteIds?.has(feature.properties.routeId as string)) synthesizedGroups.add(shortName);
    }
    const stretchesByKey = new Map<string, DirectionStretches>();
    // CIV-1959 B1: ATLAS_HEADLINE_FROM_TRUNK=1, off by default (pipeline/pieces.ts).
    const headlineFromTrunk = headlineFromTrunkFromEnv();
    const branchReadRollups = new Map<string, ReturnType<typeof rollupDirection>>();
    for (const [gKey, trips] of stretchVisitsByGroup) {
      const day = gKey.slice(gKey.lastIndexOf('::') + 2);
      const groupRoute = gKey.slice(0, gKey.indexOf('::'));
      const groupDir = gKey.split('::')[1];
      if (synthesizedGroups.has(gKey.slice(0, gKey.indexOf('::')))) continue;
      const directionTrips = [...trips].map(([tripId, visits]) => ({
        tripId,
        visits: [...visits].sort((a, b) => a.seq - b.seq).map(({ stopId, minutes, overnightOnly, counted, final }) => ({ stopId, minutes, overnightOnly, counted, final })),
      }));
      const coord = (stopId: string): [number, number] | undefined => {
        const stop = stopsById.get(stopId);
        return stop ? [stop.lat, stop.lon] : undefined;
      };
      // #1292: a configured reference stop (NYC J: the AM skip-stop pattern runs past Chauncey St).
      const [ovRoute, ovDir] = gKey.split('::');
      const mainRefStop = options?.refStopOverrides?.find(o => o.routeShortName === ovRoute && String(o.directionId) === ovDir)?.stopId;
      // CIV-3812: a named route-direction's main stretch is its regular pattern with the most stop visits.
      const mainBy = mainStretchRuleFor(options?.mainStretchByVisits, ovRoute, ovDir);
      const stretches = directionStretches(gKey, directionTrips, coord, directionTrips, mainBy, mainRefStop);
      // The night version (Ryan, 2026-10-15): the same direction from its 2-5am trips only.
      const nightTrips = nightOnlyTrips(directionTrips);
      if (nightTrips.length > 0) stretches.night = directionStretches(gKey, nightTrips, coord, directionTrips, 'mostVisits');
      stretches.midday899 = directionMidday899(gKey);
      if (headlineFromTrunk) stretches.headlineFromTrunk = true;
      // CIV-1332: whether other service picks riders up soon after a night-only route's last bus, at each stretch's stop.
      stretches.handoverAt = stopId => nightHandoverAt(day, stopId, groupRoute);
      stretches.nextDaysAt = stopId => nextDaysAt(groupRoute, groupDir, day, stopId);
      for (const st of [stretches.main, ...stretches.tails, stretches.night?.main, ...(stretches.night?.tails ?? [])]) {
        if (st) {
          (st as { handover?: NightHandover }).handover = nightHandoverAt(day, st.refStop, groupRoute);
          (st as { nextDays?: NextMorning[] }).nextDays = nextDaysAt(groupRoute, groupDir, day, st.refStop);
        }
      }
      stretchesByKey.set(gKey, stretches);
      // #1514: for a named route-direction-day only, the same direction read with branch pooling; only the named
      // periods' filter values are taken from it, after the stamp below.
      if (correctionsFor(options?.branchReadCorrections, gKey).length > 0) {
        const pooled = directionStretches(gKey, directionTrips, coord, directionTrips, 'shared', mainRefStop, true);
        pooled.midday899 = stretches.midday899;
        pooled.headlineFromTrunk = stretches.headlineFromTrunk;
        pooled.handoverAt = stretches.handoverAt;
        pooled.nextDaysAt = stretches.nextDaysAt;
        branchReadRollups.set(gKey, rollupDirection(pooled));
      }
    }
    options?.onStretches?.({ stretches: stretchesByKey, stopDepsByGroup });
    stampStretchShadow(features, stretchesByKey, feature => {
      const slot = featureStopHeadwaySlots.get(feature as GeoJsonFeature);
      return slot ? { group: slot.shortName, dirId: slot.dirId, day: slot.day } : null;
    }, feature => Object.keys((feature.properties.stopPeriodCoverageHeadways as Record<string, unknown> | undefined) ?? {}), feature => {
      // CIV-995 (b): the row's own trips, its headsign group's trip ids (the key the pool lift reads, tripsByHsKey).
      const slot = featureStopHeadwaySlots.get(feature as GeoJsonFeature);
      const headsign = featureMetricHeadsign(feature as GeoJsonFeature);
      if (!slot || !headsign) return null;
      if (!stopTimeIdxByTrip || !tripsByHsKey) buildBranchIndex();
      const key = `${slot.shortName}::${slot.dirId}::${slot.day}::${headsign}`;
      // A weekday row's trips are its headsign's trips on every weekday, not only the representative one, so a trip that runs
      // on another weekday and misses the stop still keeps the row on its own trips.
      const own = tripsByHsKey!.get(key);
      const ids = own && slot.day === 'Weekday' ? [...new Set([...own, ...(weekdayTripsByHsKey!.get(key) ?? []).map(([tid]) => tid)])] : own;
      const span = (id: string): [number, number] | undefined => {
        const a = firstDepartureByTripId.get(id), b = lastDepartureByTripId.get(id);
        return a == null || b == null ? undefined : [a, b];
      };
      return ids ? { ids, span, frequencyTrip: id => frequencyTemplateTripIds.has(id) } : null;
    }, stopId => (gtfs.stops ?? []).find(s => s.stop_id === stopId)?.stop_name, process.env.ATLAS_PIECE_NAMING_LOG === '1'
      ? info => console.log('PIECENAME\t' + JSON.stringify({ agency: options?.slug, ...info }))
      : undefined, endTailKeys(options?.endTailRows), endSectionKeys(options?.endSectionRows));
    // CIV-3745 (#2078): a main or tail row's own late start or early end read at its measuring stop (shared/measuringStop.ts),
    // by the same rule as rowPeriodEdge (which reads the row's last stop), for the stop card and the MCP's stop_frequency. KCM 7
    // toward Downtown, weekday PM peak: 9 of its 32 buses end before the last stop, which read "every 11 min until 5:51 PM, then
    // every 19 min" while every 8 pass the measuring stop. An empty object means read, no edge (older data has no field).
    if (branchReadingsFromEnv()) {
      for (const feature of features) {
        const p = feature.properties as Record<string, unknown>;
        delete p.rowMeasuringStopEdge;
        if (p.stretchRole !== 'main' && p.stretchRole !== 'tail') continue;
        const refStop = rowStretch<{ refStop: string }, { refStop: string }>(p as Parameters<typeof rowStretch<{ refStop: string }, { refStop: string }>>[0])?.refStop;
        const slot = featureStopHeadwaySlots.get(feature as GeoJsonFeature);
        const headsign = featureMetricHeadsign(feature as GeoJsonFeature);
        if (!refStop || !slot || !headsign) continue;
        const own = stopDepsByHeadsignGroup.get(`${slot.shortName}::${slot.dirId}::${slot.day}::${headsign}`)?.get(refStop);
        if (!own || own.length === 0) continue;
        p.rowMeasuringStopEdge = ownEdgesAtStop(own);
      }
    }
    // #1514: the named route-periods take the branch-read value, only ever longer (applyBranchReadCorrections' guard).
    for (const change of applyBranchReadCorrections(features, options?.branchReadCorrections, feature => {
      const slot = featureStopHeadwaySlots.get(feature as GeoJsonFeature);
      return slot ? { group: slot.shortName, dirId: slot.dirId, day: slot.day } : null;
    }, (key, period) => branchReadRollups.get(key)?.period[period]?.filterValue)) {
      console.log('BRANCHREAD\t' + JSON.stringify({ agency: options?.slug, ...change }));
    }
    // CIV-1161 step 1 with the CIV-1204 gate (Ryan, 2026-10-31): a headline that riders wait 10+ minutes longer than, at
    // the main stretch's reference stop (#1255), reads their wait instead (riderWait, never faster), and its tier can only
    // get worse, where the direction runs through the window that wait reads there (gatedRiderWait). Where it does not, the
    // headline and tier stay, and the row says the headline window has no regular cadence (headlineNoRegular), the
    // route card's verdict, so no fallback prints the headline as "every N". The filter values are untouched.
    {
      const rollups = new Map<string, ReturnType<typeof rollupDirection>>();
      for (const feature of features) {
        const slot = featureStopHeadwaySlots.get(feature as GeoJsonFeature);
        const p = feature.properties;
        const headline = p.headway as number | null | undefined;
        if (!slot || p.stopId != null || headline == null || p.tier === 'span') continue;
        const key = `${slot.shortName}::${slot.dirId}::${slot.day}`;
        const stretches = stretchesByKey.get(key);
        if (!stretches?.main || !stretches.timesAtStop) continue;
        if (!rollups.has(key)) rollups.set(key, rollupDirection(stretches));
        const rollup = rollups.get(key);
        if (!rollup) continue;
        const dropOff = new Set((p.dropOffOnlyStops as string[] | undefined) ?? []);
        // #1255 (Ryan's one-calculation rule): the wait is read at the main stretch's reference stop, the stop and
        // departures the filter and the card read (main.refStop, main.times), not as a median over every stop of the
        // main stretch: where the one regular pattern is a minor one (Pace 542: 6 of 28 trips; MATA 30 Saturday: 3 of 6),
        // most of those stops see only its few trips and read the all-day fallback (337, 240).
        const main = stretches.main;
        const board = gatedRiderWait([main.refStop], () => main.times, dropOff,
          { middayRuns: rollup.midday.runs, limited: rollup.limitedOnly, gradingWindow: (DEFAULT_CRITERIA.dayTypes[slot.day as DayType] ?? DEFAULT_CRITERIA.dayTypes.Weekday!).timeWindow });
        if (!board || board.wait < headline + OVERSTATED_HEADLINE_MARGIN) continue;
        const tierBefore = p.tier as string | undefined;
        if (board.passes) {
          const byWait = headwayToTierOn(board.wait, TIER_MAXES);
          headlineBeforeRiderWait.set(feature as GeoJsonFeature, headline);
          p.headway = board.wait;
          if ((TIER_RANK[byWait] ?? -1) > (TIER_RANK[tierBefore ?? ''] ?? -1)) p.tier = byWait;
        } else {
          p.headlineNoRegular = true;
        }
        console.log('CIV1204\t' + JSON.stringify({
          agency: options?.slug, route: slot.shortName, dir: slot.dirId, day: slot.day, headsign: p.headsign ?? null,
          routeType: p.routeType ?? null, headline, tier: tierBefore ?? null, wait: board.wait, boardStops: board.stops,
          allDayStops: board.allDayStops, passes: board.passes, headlineAfter: p.headway, tierAfter: p.tier ?? null,
        }));
      }
    }
    // #961: a row whose own overnight value #897 withheld carries no direction overnight value
    // either, so the card's fallback cannot print the window's wait as "every N". The stretch
    // check in tripSets reads the reference stop, where the window can look different from the
    // row's own (MBTA 23 Sunday to Ashmont: 86 trips through stop 412, own value withheld, the
    // direction value 196).
    // #2103 (CIV-3800 B): two directions of one route-day that read the very same list are reading the stop's list, not each their own
    // (Yakima 2: both directions carry the same 12 midday arrivals); neither has arrivals of its own, so neither keeps the field.
    const rowsBySignature = new Map<string, GeoJsonFeature[]>();
    for (const [feature, signature] of rowOwnLists) (rowsBySignature.get(signature) ?? rowsBySignature.set(signature, []).get(signature)!).push(feature);
    for (const sharing of rowsBySignature.values()) {
      if (new Set(sharing.map(f => f.properties.directionId)).size > 1) for (const feature of sharing) delete feature.properties.rowOwnArrivalsByPeriod;
    }
    for (const feature of withheldOvernightFeatures) {
      const byDirection = feature.properties.directionFilterHeadwayByPeriod as Partial<Record<PeriodKey, number | null>> | undefined;
      if (byDirection && byDirection.overnight != null) byDirection.overnight = null;
    }
    // CIV-1074: every period a row does not run itself (under three own departures), whatever supplies
    // its number (a borrowed stop list, a sparse window, the stretch a variant row reads). Display only.
    for (const feature of features) {
      const p = feature.properties as Parameters<typeof noOwnServicePeriods>[0] & { stopId?: unknown };
      if (p.stopId != null || !(feature.properties as { routeId?: unknown }).routeId) continue;
      const periods = noOwnServicePeriods(p);
      if (periods.length > 0) (feature.properties as Record<string, unknown>).noOwnServiceByPeriod = periods;
      else delete (feature.properties as Record<string, unknown>).noOwnServiceByPeriod;
    }
    // A partial-weekday route-day (#710) keeps today's filter: its stretch reads one weekday, while
    // its service runs on others and continues on the next day's service after midnight.
    const partialRouteDays = new Set([...partialWeekdayFeatures].map(f => {
      const slot = featureStopHeadwaySlots.get(f);
      return slot ? `${slot.shortName}::${slot.day}` : null;
    }).filter((k): k is string => k != null));
    for (const feature of features) {
      const slot = featureStopHeadwaySlots.get(feature);
      if (!slot || !partialRouteDays.has(`${slot.shortName}::${slot.day}`)) continue;
      // CIV-3748 (shadow, no reader): this route-day has no stretch figure because it runs on some weekdays only.
      feature.properties.routeNoFigureReason = 'partialWeekday';
      delete feature.properties.routeFilterHeadwayByPeriod;
      delete feature.properties.routeRunsByPeriod;
      delete feature.properties.directionFilterHeadwayByPeriod;
      delete feature.properties.routeAllDayHeadway;
      delete feature.properties.routeMiddayCap;
      delete feature.properties.routeTrunkHeadwayByPeriod;
      delete feature.properties.trunkStopMask;
      delete feature.properties.routeChartWindowHeadway;
      delete feature.properties.routeChartWindowTrunkHeadway;
      delete feature.properties.routeChartWindowEdgeWaitFail;
    }
    // D8: a period the route only covers part of (the feature's own first departure after the period's
    // midpoint, or its last before it) is not steady, so the card stops reading an "every N" there.
    // Only for route-days whose filter reads the stretch rollups (they apply the same midpoint test
    // and ignore this flag); a partial-weekday route-day keeps today's flag, which its filter reads.
    for (const feature of features) {
      const p = feature.properties;
      if (p.routeFilterHeadwayByPeriod === undefined) continue;
      const steady = p.headwayByPeriodSustained as HeadwayByPeriodSustained | undefined;
      const mid = p.headwayByPeriodSustainedMid as HeadwayByPeriodSustained | undefined;
      if (!steady || !mid) continue;
      for (const pk of Object.keys(steady) as PeriodKey[]) {
        if (steady[pk] === true && mid[pk] === false) steady[pk] = false;
      }
    }
    // Step 6: "limited service" (the hide-limited toggle, routeHasLimitedDirection) reads the
    // stretches, as the all-day value does: a route has a limited direction only when a direction's
    // main stretch does not run at midday. Phase 2's per-pattern class marked TTC 134 limited (a
    // part-day variant), which hid it at midday while it runs every 15.
    for (const feature of features) {
      const p = feature.properties;
      if (p.routeFilterHeadwayByPeriod === undefined) continue;
      if (p.stretchRouteLimited === true) p.routeHasLimitedDirection = true;
      else delete p.routeHasLimitedDirection;
    }
    // Step 6: Frequent Service reads the stretches: the route qualifies when every direction's main
    // stretch and each tail running 7-19 do; its rows with midday service are lit.
    for (const feature of features) {
      const p = feature.properties;
      if (p.routeFilterHeadwayByPeriod === undefined) continue;
      const runsMidday = (p.periodCoverageHeadway as HeadwayByPeriod | undefined)?.midday != null;
      p.frequentService = p.day === 'Weekday' && p.stretchFrequentService === true && runsMidday;
      const research = p.stretchResearchFrequentService as { daytime15: boolean; daytime30: boolean; extended15: boolean; extended30: boolean } | undefined;
      if (research) p.researchFrequentService = runsMidday ? research : { daytime15: false, daytime30: false, extended15: false, extended30: false };
    }
    // Step 4: Night reads the stretches. A route qualifies when every direction it runs by day
    // passes at the middle of its main stretch (and each tail that runs at night passes), 2-5am;
    // its rows that run at night are lit. A route with no stretch verdict does not qualify.
    for (const feature of features) {
      if (!featureStopHeadwaySlots.has(feature)) continue;
      const p = feature.properties;
      // A route that qualifies only on its night version (part of the route, or a night path)
      // lights every row its night service runs on, and lists the stops it runs at, so the map
      // draws and the card names only that part.
      const nightStops = rowNightStops.get(feature) ?? [];
      // CIV-1329: the loosest grade the route passes decides whether it runs on part of the route.
      const partial = p.stretchNight60 === true ? p.stretchNightPartial60 === true : p.stretchNightPartial90 === true;
      const runs = partial ? nightStops.length >= 2 : rowRunsAtNight.get(feature) === true;
      p.nightService30 = p.stretchNight30 === true && runs;
      p.nightService60 = p.stretchNight60 === true && runs;
      p.nightService90 = p.stretchNight90 === true && runs;
      p.nightService = p.nightService60;
      if (p.nightService90 && partial) {
        p.nightServicePartOfRoute = true;
        p.nightServiceStops = nightStops;
      } else {
        delete p.nightServicePartOfRoute;
        delete p.nightServiceStops;
      }
    }
  }

  annotateSharedStretches(features, {
    memberOf: feature => {
      const slot = featureStopHeadwaySlots.get(feature);
      if (!slot) return null;
      const member = sharedPatternKey(
        feature.properties.routeId as string,
        featureMetricHeadsign(feature),
        featureShapeId.get(feature),
      );
      return member ? { poolKey: `${slot.shortName}::${slot.dirId}::${slot.day}`, memberKey: member } : null;
    },
    patterns: sharedPatternsOf,
    departures: stopDepsBySharedMember,
    stopsById,
    parentOf: childToParent,
    excluded: partialWeekdayFeatures,
  });

  // Combined frequency corridors (AI-17): overlapping routes (2+ sharing consecutive stop links)
  // get aggregate headway from the *union* of their departures. Reuse a matching route shape
  // between each shared stop pair so the overlay follows the street instead of drawing a
  // misleading straight stop-to-stop chord.
  // Every feed, rail-only ones included (CIV-2025).

  onStatus?.('Calculating combined corridors...');
  const corridorFeatures: GeoJsonFeature[] = [];
  {
  const dayTypes: DayType[] = [...DAY_TYPES];
  for (const d of dayTypes) {
    const dayCfg = DEFAULT_CRITERIA.dayTypes[d];
    if (!dayCfg) continue;
    const corrs = calculateCorridors(gtfs, d, dayCfg.timeWindow.start, dayCfg.timeWindow.end, refDate);
    for (const c of corrs) {
      const from = stopsById.get(c.stopA);
      const to = stopsById.get(c.stopB);
      if (!from || !to) continue;

      const corridorGeometry = features
        .filter(feature =>
          feature.geometry.type === 'LineString' &&
          feature.properties.day === d &&
          c.routeIds.includes(String(feature.properties.routeId)),
        )
        // A route can have multiple branches/shapes close to the same stops. Only use a
        // shape whose serialized stop order contains this exact consecutive link; otherwise
        // projecting the two stops onto an unrelated branch can draw the corridor off-road.
        .filter(feature => {
          const stopOrder = feature.properties.stopOrder as string[] | undefined;
          if (!stopOrder) return false;
          return stopOrder.some((stopId, i) =>
            stopId === c.stopA && stopOrder[i + 1] === c.stopB,
          );
        })
        .map(feature => {
          const stopOrder = feature.properties.stopOrder as string[];
          const stopPositions = feature.properties.stopPositions as number[] | undefined;
          const pairIndex = stopOrder.findIndex((stopId, i) =>
            stopId === c.stopA && stopOrder[i + 1] === c.stopB,
          );
          if (pairIndex < 0) return null;
          if (stopPositions && stopPositions.length === stopOrder.length) {
            return clipLineBetweenPositions(
              feature.geometry.coordinates as number[][],
              stopPositions[pairIndex],
              stopPositions[pairIndex + 1],
            );
          }
          return clipLineBetweenStops(feature.geometry.coordinates as number[][], from, to);
        })
        .find((geometry): geometry is number[][] => geometry != null);
      // A corridor without a matching shaped route is safer to omit than to render as a
      // straight line through places where no vehicle travels.
      if (!corridorGeometry) continue;

      const h = Math.round(c.avgHeadway);
      const shortNames = c.routeIds
        .map((rid: string) => routeById.get(rid)?.route_short_name ?? rid)
        .filter(Boolean);
      corridorFeatures.push({
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates: corridorGeometry,
        },
        properties: {
          isCorridor: true,
          corridorId: c.linkId,
          headway: h,
          tier: headwayToTier(h),
          routeIds: c.routeIds,
          corridorShortNames: shortNames,
          day: d,
          reliabilityScore: c.reliabilityScore,
        },
      });
    }
  }
  } // end corridors

  let center: [number, number] | null = null;
  const allCoords = features.flatMap(f =>
    f.geometry.type === 'LineString' ? f.geometry.coordinates : [f.geometry.coordinates],
  );
  if (allCoords.length > 0) {
    const avgLat = allCoords.reduce((s, c) => s + c[1], 0) / allCoords.length;
    const avgLon = allCoords.reduce((s, c) => s + c[0], 0) / allCoords.length;
    center = [Math.round(avgLat * 10000) / 10000, Math.round(avgLon * 10000) / 10000];
  }

  // Build stops index: only stops that appear in at least one feature's stopOrder.
  // Keeps the index small and relevant — no ghost stops from routes we don't display.
  const referencedStopIds = new Set<string>();
  for (const f of features) {
    for (const id of (f.properties.stopOrder as string[] | undefined) ?? []) {
      referencedStopIds.add(id);
    }
    // #1719: a row's own end stop needs its name too, or the MCP prints its bare id.
    if (typeof f.properties.endStopId === 'string') referencedStopIds.add(f.properties.endStopId);
  }
  const allStopsById = new Map((gtfs.stops ?? []).map(s => [s.stop_id, s]));
  const stopsIndex: Record<string, StopEntry> = {};
  for (const stopId of referencedStopIds) {
    const s = allStopsById.get(stopId);
    if (!s?.stop_name) continue;
    stopsIndex[stopId] = {
      name: s.stop_name,
      lat: parseFloat(s.stop_lat as unknown as string),
      lon: parseFloat(s.stop_lon as unknown as string),
    };
  }

  // Simplify route LineString coordinates (Douglas-Peucker, ~11m tolerance).
  // Reduces file size for dense networks without visible change at typical zoom levels.
  for (const f of features) {
    if (f.geometry.type === 'LineString') {
      f.geometry.coordinates = simplifyLine(f.geometry.coordinates as number[][], 0.0001);
    }
  }

  const feedInfo = gtfs.feedInfo?.[0];
  // #1768: only services some trip runs on set the feed's end.
  const servedCalendar = calendarWithTrips(feedCalendar ?? [], feedCalendarDates ?? [], (gtfs.trips ?? []).map(trip => trip.service_id));
  const calendarExpiry = latestAdvertisedServiceDate({
    feedInfoEnd: feedInfo?.feed_end_date,
    calendarEnds: servedCalendar.calendar.map(calendar => calendar.end_date),
    calendarDates: servedCalendar.calendarDates,
  });
  const calendarOnlyEnd = latestAdvertisedServiceDate({
    calendarEnds: servedCalendar.calendar.map(calendar => calendar.end_date),
    calendarDates: servedCalendar.calendarDates,
  });
  const timezone = gtfs.agencies?.[0]?.agency_timezone?.trim() || null;
  // Scheduled running time (CIV-84): card data in its own top-level block of the agency JSON,
  // beside the features, so route features and map tiles are untouched.
  // CIV-3754: each direction's service patterns beside it (runningTimePatterns), for the route card's charts.
  const runningTimePatterns = new Map<string, RunningTimePatterns>();
  const runningTimes = computeRunningTimes(gtfs, routeById, activeServiceIdsByCalendarDay, shapeFilterForPhase1, runningTimePatterns);

  const mainFeatures = [...features, ...stopFeatures];
  const routeFeatures = features.filter(feature =>
    feature.properties.routeShortName != null,
  );
  const mismatchFeatures = routeFeatures.filter(feature => {
    const headway = Number(headlineBeforeRiderWait.get(feature) ?? feature.properties.headway);
    const minStopHeadway = Number(feature.properties.minStopHeadway);
    return Number.isFinite(headway) && Number.isFinite(minStopHeadway) && minStopHeadway > 0 && headway >= minStopHeadway * 1.8;
  });
  const routeHeadwayMismatches = mismatchFeatures.length;
  // CIV-533 share rules: the routes each problem touches. A shape counts only when Atlas could not
  // repair it (cut short at an implausible jump, or a detour the repair left in place), and a
  // mismatch only on a main-line row: a tail or variant row is split from the line by design.
  const routeIdsOf = (list: readonly GeoJsonFeature[]) => new Set(list.map(feature => String(feature.properties.routeId)));
  const problemShapeIds = new Set((gtfs.shapeAnomalies ?? [])
    .filter(anomaly => anomaly.truncated || (anomaly.clusteredJumps && !anomaly.repairedClusteredJumps))
    .map(anomaly => anomaly.shapeId));
  const resumeDates = Object.values(resumingRoutes).sort();
  const feedQuality = assessFeedQuality({
    validationErrors: validation.errors,
    validationWarnings: validation.warnings,
    shapeAnomalies: gtfs.shapeAnomalies?.length ?? 0,
    routeHeadwayMismatches,
    featureCount: routeFeatures.length,
    routeCount: routeIdsOf(routeFeatures).size,
    problemShapes: problemShapeIds.size,
    problemShapeRoutes: routeIdsOf(routeFeatures.filter(feature => problemShapeIds.has(featureShapeId.get(feature) ?? ''))).size,
    mismatchRoutes: routeIdsOf(mismatchFeatures.filter(feature => feature.properties.stretchRole !== 'tail' && feature.properties.stretchRole !== 'variant')).size,
    resumesOn: routeFeatures.length === 0 ? resumeDates[0] ?? null : null,
    // Same rule as the registry's lastFeedExpiry, so a stale feed_info end date
    // does not mark a feed whose calendar runs on as expired (#687).
    feedExpiry: recordedFeedExpiry(feedInfo?.feed_end_date ?? null, calendarExpiry, pipelineRunDateYmd(), calendarOnlyEnd), // #1537: the run's Toronto date, not UTC
  });

  let livePollingSidecar: Record<string, any> | undefined;
  if (options?.slug) {
    const slug = options.slug;
    const configs = LIVE_POLLING_ROUTES.filter(c => c.slug === slug);
    if (configs.length > 0) {
      livePollingSidecar = {};
      for (const cfg of configs) {
        let headway = cfg.scheduledHeadwayMin;
        let minHw = Infinity;
        for (const f of mainFeatures) {
          const p = f.properties;
          if (p.routeShortName === cfg.displayRouteShortName && p.day === 'Weekday' && p.headway != null) {
            const h = Number(p.headway);
            if (h < minHw) {
              minHw = h;
            }
          }
        }
        if (minHw !== Infinity) {
          headway = minHw;
        }

        const scheduleOffsetMin = computeLivePollingOffsets(gtfs, cfg);
        const tripStopTimes = computeLiveTripStopTimes(gtfs, cfg);

        livePollingSidecar[cfg.displayRouteShortName] = {
          scheduledHeadwayMin: headway,
          scheduleOffsetMin,
          tripStopTimes,
        };
      }
    }
  }

  // CIV-1006: routes riders must book ahead read as on-demand (shared/modes.ts) and get the card's booking notice.
  const bookedRouteIds = bookingRequiredRouteIds(gtfs, options?.bookingRequiredRoutes);
  if (bookedRouteIds.size > 0) {
    for (const f of mainFeatures) {
      if (f.properties.stopId == null && bookedRouteIds.has(String(f.properties.routeId))) f.properties.bookingRequired = true;
    }
    onStatus?.(`Booking required: ${bookedRouteIds.size} route(s)`);
  }

  // Build trips lookup for live vehicle enrichment (agencies whose GTFS-RT omits directionId/headsign). `e`: the trip's
  // last stop id (highest stop_sequence), so Live puts a vehicle under the destination its trip really ends at, whatever
  // its headsign says (#1877: TTC 505 "Broadview Ave" trips beside "Broadview").
  const tripsLookup: Record<string, { d: number; h: string | null; e?: string }> = {};
  for (const trip of gtfs.trips ?? []) {
    const h = trip.trip_headsign?.trim() || null;
    const e = tripLastStopId(stopTimesByTripId.get(trip.trip_id));
    tripsLookup[trip.trip_id] = { d: Number(trip.direction_id ?? 0), h, ...(e ? { e } : {}) };
  }

  return {
    geojson: JSON.stringify({ type: 'FeatureCollection', atlasSchemaVersion: ROUTE_ARTIFACT_SCHEMA_VERSION, features: mainFeatures, runningTimes: runningTimesJson(runningTimes), ...(runningTimePatterns.size ? { runningTimePatterns: runningTimePatternsJson(runningTimePatterns) } : {}), ...(Object.keys(resumingRoutes).length ? { resumingRoutes } : {}), ...(Object.keys(endedRoutes).length ? { endedRoutes } : {}) }),
    corridorsGeojson: JSON.stringify({ type: 'FeatureCollection', features: corridorFeatures }),
    stopsJson: JSON.stringify(stopsIndex),
    tripsJson: JSON.stringify(tripsLookup),
    stopsMetaJson: JSON.stringify(stopsMeta),
    // Read on processing's own week, so an expired feed's timetable is read on the week its map shows.
    timetableJson: JSON.stringify(buildTimetable(gtfs, { referenceDate: refDate, byDay: activeServiceIdsByCalendarDay }, watchedSpeedLegs(gtfs, options?.slug))),
    featureCount: mainFeatures.length,
    center,
    timezone,
    feedExpiry: feedInfo?.feed_end_date ?? null,
    calendarExpiry,
    calendarOnlyEnd,
    listingEnd: riderWeek?.listingEnd?.date ?? null,
    referenceDate: refDate,
    serviceWeekStart: riderWeek ? riderWeek.week.weekStart ?? riderWeek.week.dates.Monday ?? null : null,
    feedVersion: feedInfo?.feed_version ?? null,
    livePollingSidecar,
    shapeAnomalies: gtfs.shapeAnomalies,
    feedQuality,
    ...(directionSplit.merged.length > 0 ? { directionSplits: directionSplitsOf(directionSplit.merged) } : {}),
    noTripPeriodsByRoute,
  };
}

/**
 * CIV-1611: a row's first and last departure after its hours were merged from the terminal list and its own list: each end
 * reads the list its hour's count came from. An end whose hour came from the row's own list is exact only when the row's
 * own span ends in that hour; otherwise that end is left out rather than guessed. CIV-1605: each empty hour inside the day
 * is a gap; a gap end the lists can't give exactly is put at the hour's edge on the gap's side (the gap drawn wider), so
 * the hours bar never shows service that isn't there.
 */
export function mergedDepartureSpan(
  byHour: Record<number, number>,
  fromTerminal: Record<number, boolean>,
  terminalList: readonly number[] | undefined,
  ownSpan: DepartureSpan | undefined,
): DepartureSpan | undefined {
  const hours = Object.keys(byHour).map(Number).sort((a, b) => a - b);
  if (hours.length === 0) return undefined;
  const inHour = (t: number | undefined, h: number) => t != null && Math.floor(t / 60) === h ? t : undefined;
  const bound = (h: number, which: 'first' | 'last'): number | undefined => {
    if (fromTerminal[h]) return terminalList ? departureBoundsInHour(terminalList, h)?.[which] : undefined;
    const own = [ownSpan?.[which], ...(ownSpan?.gaps ?? []).map(g => which === 'first' ? g[1] : g[0])];
    return own.map(t => inHour(t, h)).find(t => t != null);
  };
  // A departure the row's own span names in an hour bounds that hour's break end on the safe side (the break drawn wider).
  const ownKnown = (h: number) => [ownSpan?.first, ownSpan?.last, ...(ownSpan?.gaps ?? []).flat()].filter((t): t is number => inHour(t, h) != null);
  const latestKnown = (h: number) => fromTerminal[h] ? undefined : ownKnown(h).sort((a, b) => b - a)[0];
  const earliestKnown = (h: number) => fromTerminal[h] ? undefined : ownKnown(h).sort((a, b) => a - b)[0];
  const firstHour = hours[0];
  const lastHour = hours[hours.length - 1];
  const first = fromTerminal[firstHour]
    ? (terminalList?.every(t => t >= firstHour * 60) ? bound(firstHour, 'first') : undefined)
    : inHour(ownSpan?.first, firstHour);
  const last = fromTerminal[lastHour]
    ? (terminalList?.every(t => t < lastHour * 60 + 60) ? bound(lastHour, 'last') : undefined)
    : inHour(ownSpan?.last, lastHour);
  const gaps: Array<[number, number]> = [];
  for (let i = 1; i < hours.length; i++) {
    const [before, after] = [hours[i - 1], hours[i]];
    if (after > before + 1) gaps.push([bound(before, 'last') ?? latestKnown(before) ?? before * 60, bound(after, 'first') ?? earliestKnown(after) ?? after * 60 + 60]);
  }
  if (first == null && last == null && gaps.length === 0) return undefined;
  return { ...(first != null ? { first } : {}), ...(last != null ? { last } : {}), ...(gaps.length ? { gaps } : {}) };
}
