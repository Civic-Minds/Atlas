/**
 * Shared processing core: GTFS zip buffer → GeoJSON string + computed center.
 * Used by process-gtfs.ts (local zip) and refresh.ts (downloaded feeds).
 */
import { type BranchEndOverride } from './branchEnds.js';
import { pipelineRunDateYmd } from './pipelineTimeZone.js';
import { stopReading } from './drawnStops.js';
import { parseGtfsZip } from './parseGtfs.js';
import { computeRunningTimes, runningTimePatternsJson, runningTimesJson, type RunningTimePatterns } from './runningTime.js';
import { weekdayNoTripPeriods, type NoTripPeriodsByRoute } from './noTripPeriods.js';
import type { GtfsData, AnalysisResult, RawRouteDepartures } from '../types/gtfs.js';
import { computeRawDepartures } from './transit-phase1.js';
import { applyAnalysisCriteria } from './transit-phase2.js';
import { previousNightTailDays } from './previousNightTail.js';
import { calculateCorridors } from './transit-logic.js';
import { detectReferenceDate } from './transit-calendar.js';
import { getActiveServiceIds } from './activeServiceIds.js';
import { calendarFromNextServiceDates } from './serviceDates.js';
import { readWeekOf } from './readWeek.js';
import { prefixGtfsIds } from './supplementalIds.js';
import { directionSplitsOf, mergeDirectionSplitRoutes, type DirectionSplit } from './directionSplitRoutes.js';
import { bookingRequiredRouteIds } from './bookedRoutes.js';
import { DEFAULT_CRITERIA } from './defaults.js';
import { TIER_MAXES } from '../shared/rules/frequency.js';
import { normalizeGtfs, type GtfsPreprocess, type GtfsPreprocessSetting, type GtfsTransformOptions } from './preprocess/run.js';
import { convergingOriginShapeKeys, type ConvergingOriginRow } from './convergingOrigins.js';
import { closeOriginRows, labelOriginRowVariants } from './originRows.js';
import { chooseStopMap } from './stopMapChoice.js';
import { validateGtfs, type ValidationReport } from './validation.js';
import { LIVE_POLLING_ROUTES } from '../shared/livePollingConfig.js';
import { MINUTES_PER_DAY, type HeadwayByPeriod } from '../shared/config.js';
import { ROUTE_ARTIFACT_SCHEMA_VERSION } from '../shared/artifactSchema.js';
import { DAY_TYPES, WEEKDAYS, type DayName, type DayType } from '../types/gtfs.js';
import { ALL_DAYS } from '../shared/dayTypes.js';
import { buildStopRoutePeriodBits } from './stopRoutePeriods.js';
import { t2m, type FrequencyWindow } from './transit-utils.js';
import { runsBeforeNightMidpoint, computeTripStartFirst, computeTripStartLast, computePeriodHeadways, headwayToTier, headwayToTierOn, nightServiceDepartureTimes, TIER_RANK } from './headway-utils.js';
import { computeRouteBaseFares } from './route-metadata.js';
import { buildStopsMeta } from './stopsMeta.js';
import { buildTimetable } from './timetable.js';
import { watchedSpeedLegs } from './watchedTripFlags.js';
import { haversineDistance } from './utils.js';
import { clipLineBetweenPositions, clipLineBetweenStops, projectStopsOntoShape, simplifyLine } from './geometry.js';
import { computeLivePollingOffsets, computeLiveTripStopTimes } from './live-polling-offsets.js';
import { annotateShortTurnVariants, buildShapeSelectionContext } from './shape-selection.js';
import { stampWorstDirectionHeadways, stampRouteIrregularDirection } from './worst-direction.js';
import type { GeoJsonFeature, StopEntry } from './geojson-types.js';
import { assessFeedQuality, type FeedQuality } from '../shared/feedQuality.js';
import { calendarWithTrips, latestAdvertisedServiceDate } from './feedFreshness.js';
import { recordedFeedExpiry } from './refreshMeta.js';
import { computePeriodCoverageHeadways } from './headway-utils.js';
import { makeShapeCoverChecker } from './shapeCoverage.js';
import { isPoolablePattern, READ_ONLY_POOL_STOP_FIELDS, readsPoolReadOnly } from './sharedStretch.js';
import { runStretchShadowPass } from './stretchShadowPass.js';
import { endedServiceByRoute, laterServiceByRoute } from './seasonalPause.js';
import { nearDuplicateTripIds } from './nearDuplicateTrips.js';
import { dropNoLocationStopTimes } from './noLocationStops.js';
import { runFeatureDedupe } from './featureDedupe.js';
import { createSharedPools } from './sharedPools.js';
import { createStopDepIndex, runFrequencyExpansion, runStopTimesPass } from './stopDepartureIndex.js';
import { CHAINED_TRIP_MAX_LAYOVER_MIN, servesMostOfLine, offEndTripsPerRow, loneRowTripCount } from './frequencyTemplates.js';
import { type BranchReadCorrection } from './branchReadCorrections.js';
import { type EndTailRow } from './endTailRows.js';
import { type MainStretchByVisits } from './mainStretchByVisits.js';
import { type EndSectionRow } from './endSectionRows.js';
import { NIGHT_HANDOVER_MAX_WAIT_MIN, NIGHT_HANDOVER_RADIUS_M, type NightHandover, type NextMorning, type DirectionStretches } from './tripSets.js';
import { NIGHT_ONLY_MAX_DAY_DEPARTURES, NIGHT_ONLY_DAY_START_MIN, NIGHT_ONLY_DAY_END_MIN, runsAcrossNightMidpoint } from './stretchNight.js';
import { buildPooledStopMap } from './stopPools.js';
import { nightOnlyLine as isNightOnlyLine, publishStopData as publishStopDataFor, stopListHw as stopListHwFor } from './stopDataPublish.js';
import { NIGHT_GRADES } from '../shared/nightService.js';
import { runNow } from '../shared/runClock.js';
import { combineRowNightDirections, hasNightServiceAtShapeEndpoints, mergedDepartureSpan, routeGroupName, runsNightOnly, scopedTerminalHeadline, selectTerminalDepartureTimes, tripLastStopId, weekdayServiceDaysByRouteDir } from './terminalReadings.js';
import { applyRowPeriodValues } from './rowPeriodValues.js';
import { computeRowStopValues } from './rowStopValues.js';
import { applyRowHeadline, makeRowLineReaders } from './rowHeadline.js';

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

export { selectPeriodCoverageHeadway } from './routeGrading.js';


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

/** Local run date as YYYYMMDD. */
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
  labelOriginRowVariants(gtfs, activeServiceIdsByCalendarDay, options?.convergingOriginRows);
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

  // Stop departure index (stopDepartureIndex.ts): each trip's stop groups on the representative weekday, the stop
  // departure lists and their departure twins (departuresOf), the night, Monday-morning, stretch and pool lists, and
  // stop_times by trip. Every list is created empty there and filled in place by the stop_times pass below.
  const stopDepIndex = createStopDepIndex({
    gtfs, options, routeById, lastStopByTrip, stopNameById, activeServiceIdsByDay, activeServiceIdsByCalendarDay, weekdayServiceDays,
  });
  const {
    serviceIdToDayTypes, railRouteIds, metricHeadsign, featureMetricHeadsign, weekdayCounts, representativeWeekday, tripGroupByTripId,
    stopDepsByGroup, stopPatternsByKey, stopDepsByHeadsignGroup, stopDepsByShapeGroup, departuresOf, boardableStopsByShape, stopDepsByGroupNight,
    mondayMorningByGroup, stretchVisitsByGroup, stopDepsBySharedMember, stopDepsByRushMember, stopDepsByReadOnlyMember,
    firstDepartureByTripId, lastDepartureByTripId, stopTimesByTripId, chainedTripEnds,
  } = stopDepIndex;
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
  // Trips pool only under a headsign that an eligible feature draws (regular or time-limited,
  // not span, partial-weekday or drop-off-only): `${shortName}::${dir}::${day}::${routeId}::${headsign}`.
  // Filled from the built features before the stop_times pass reads it.
  const sharedEligibleHeadsigns = new Set<string>();
  // CIV-850: headsigns of rush-hour-only bus features (readsRushPool), keyed like sharedEligibleHeadsigns.
  const rushEligibleHeadsigns = new Set<string>();
  // CIV-3928: headsigns of irregular and span features that read the pool read-only, keyed like sharedEligibleHeadsigns.
  const readOnlyEligibleHeadsigns = new Set<string>();

  const maplessStopSequence = new Map<GeoJsonFeature, string[]>();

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
  // Shared, rush and read-only pools (sharedPools.ts): member keys, sibling sets and stop sharers, read from the live
  // maps and sets above; featureStopHeadwaySlots and childToParent are created below, so they are passed as getters.
  const {
    sharedPatternKey, sharedMemberKey, rushMemberKey, readOnlyMemberKey, middayMembers, keepsHeadline, drawnMembers,
    readsSharedPool, readsRushPool, sharedPatternsOf, stopSharersFor, rushPatternKeys, rushSharersFor, readOnlySharersFor, readOnlyDepsOf,
  } = createSharedPools({
    gtfs, railRouteIds, featureMetricHeadsign, stopsById, stopTimesByTripId, tripGroupByTripId,
    stopDepsBySharedMember, stopDepsByReadOnlyMember, sharedEligibleHeadsigns, rushEligibleHeadsigns, readOnlyEligibleHeadsigns,
    partialWeekdayFeatures, rushHourOnlyFeatures, featureShapeId,
    featureStopHeadwaySlots: () => featureStopHeadwaySlots,
    childToParent: () => childToParent,
  });
  // #961: rows whose own overnight value #897 withheld as a sparse window.
  const withheldOvernightFeatures = new Set<GeoJsonFeature>();
  const rowOwnLists = new Map<GeoJsonFeature, string>();
  const featureBranchTripCount = new Map<GeoJsonFeature, number>();
  // Attach per-stop headways — populated once stop_times are scanned below.
  // We store a reference to the pending map so the loop below can fill it.
  const featureStopHeadwaySlots = new Map<GeoJsonFeature, { shortName: string; dirId: string; day: string }>();
  // Feature dedupe (featureDedupe.ts): one feature per slot, its branch ID and full line, then the pool headsign sets.
  // It fills the feature maps and sets above, and the eligible-headsign sets, in place.
  const features = runFeatureDedupe({
    results,
    gtfs,
    options,
    routeById,
    stopsById,
    stopTimesByTripId,
    shapeById,
    headsignDisplayShape,
    headsignDisplayShapeByDay,
    routeDirToHeadsign,
    routeDirToDisplayShape,
    dayPickShapes,
    representativeWeekday,
    weekdayCounts,
    metricHeadsign,
    featureMetricHeadsign,
    routeBaseFares,
    addsToSharedPool,
    readsRushPool,
    maplessStopSequence,
    featureShapeId,
    sparseOvernightBranchHw,
    featureGroupName,
    featureBranchTripCount,
    partialWeekdayFeatures,
    rushHourOnlyFeatures,
    featureStopHeadwaySlots,
    sharedEligibleHeadsigns,
    rushEligibleHeadsigns,
    readOnlyEligibleHeadsigns,
  });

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

  // The stop_times pass (stopDepartureIndex.ts): routes by stop, every stop departure list and twin, and each trip's start.
  // It runs after the feature dedupe has filled the eligible-headsign sets the pool member keys read.
  const { frequencyTemplateTripIds, tripStartsByGroup, lastStartsByGroup, addTripStart } = runStopTimesPass({
    ...stopDepIndex, gtfs, tripById, routesByStop, childToParent, sharedMemberKey, rushMemberKey, readOnlyMemberKey,
  });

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

  // frequencies.txt expansion (stopDepartureIndex.ts): each template's generated departures, after the stop_times pass.
  const { frequencyRowsByTripId } = runFrequencyExpansion({
    ...stopDepIndex, gtfs, tripById, childToParent, sharedMemberKey, rushMemberKey, readOnlyMemberKey, addTripStart,
  });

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
    const { railFeature, headsignMap, featureShape, shapeMap, ownMetricStopMap } = chooseStopMap({
      feature, shortName, dirId, day, stopMap, featureHeadsign, railRouteIds, stopDepsByHeadsignGroup, stopDepsByShapeGroup,
      featureShapeId, representativeWeekday, weekdayCounts,
    });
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

    // Step 1 to the coverage stops: the row's stop values (rowStopValues.ts, CIV-4155). The remapped stop maps go back
    // into this row's own lets, which readStop, stopGrade and the steps below read.
    const rowStopValues = computeRowStopValues({
      feature, shortName, dirId, day, gKey, poolKey, stopMap, featureHeadsign, headsignMap, featureShape, ownMetricStopMap,
      metricStopMap, pooled, stopMetricMap, poolFor, ownMember, ownIsPattern, readOnlySharers, readOnlyOwnDeps, isMapless,
      maplessStopProjection, shapePts, MAX_STOP_DEV2, stopsById, childToParent, rushHourOnlyFeatures, departuresOf,
      stopPatternsByKey, stopDepsByGroup, stopDepsBySharedMember, stopDepsByRushMember, sharedPatternKey, readsRushPool,
      stopSharersFor, rushPatternKeys, rushSharersFor, readOnlyDepsOf,
    });
    ({ metricStopMap, pooled, stopMetricMap } = rowStopValues);
    const {
      allStopHw, allStopHwPlain, allStopMiddayHwPlain, allStopPeriodHw, sparseOvernightStopHw, allStopPeriodCoverageHw,
      allStopPeriodMaxGaps, allStopPeriodSustained, allStopHourHw, ownFallbackHw, ownFallbackPeriodHw, thinPoolFallbackPeriodHw,
      platformStations, departureMetricMap, pieceReading, departurePooled, departureValues, ownStopHw, ownStopPeriodHw,
      rushPeriodOverlay, siblingRushOverlay, coverageStops,
    } = rowStopValues;
    // The line readers, the stop-grade tier settle and the published stop grades (rowHeadline.ts, CIV-4156). The stop data
    // publish below writes the grades through the readers' setter, so terminalReadsSibling reads the same value.
    const lineReaders = makeRowLineReaders({
      feature, shortName, dirId, day, poolKey, featureHeadsign, headsignMap, featureRoute, metricStopMap, ownMetricStopMap,
      stopMetricMap, pooled, platformStations, coverageStops, allStopHw, allStopPeriodHw, ownFallbackHw, ownFallbackPeriodHw,
      thinPoolFallbackPeriodHw, dropOffOnlyStops, isMapless, maplessStopProjection, stopsById, shapePts, MAX_STOP_DEV2, readStop,
      branchTerminalTimes, branchPoolTrips, getStopTimeIdxByTrip: () => stopTimeIdxByTrip, getTripsByHsKey: () => tripsByHsKey,
      buildBranchIndex, gtfs, childToParent, ownMember, middayMembers, drawnMembers, drawnHeadsigns, stopDepsByHeadsignGroup,
      MIN_POOLED_TIER_DEPARTURES, SIBLING_TERMINAL_MAX_METERS, SIBLING_TERMINAL_MIN_STOPS,
    });
    const { terminalReadTimes, pooledHeadlineTimes, drawnPatternStops, terminalReadsSibling, floorStopsOf, servedByFewerTrips } = lineReaders;
    // CIV-3920 (#2138): the night-only test and the published stop data live in stopDataPublish.ts (CIV-4116).
    const nightOnlyLine = isNightOnlyLine({ allStopHw, stopMap, runsNightOnly });
    const stopListHw = stopListHwFor(nightOnlyLine, allStopPeriodHw, allStopHw);
    const publishStopData = () => publishStopDataFor({
      feature, isMapless, maplessStopProjection, stopListHw, stopsById, shapePts, MAX_STOP_DEV2, options, allStopHw, nightOnlyLine,
      departureValues, rushPeriodOverlay, siblingRushOverlay, pieceReading, departurePooled, ownMember, childToParent, stopSharersFor,
      poolKey, departureMetricMap, stopDepsBySharedMember, drawnPatternStops, stopGrade, readStop,
      setPublishedStopTiers: lineReaders.setPublishedStopTiers,
    });

    // Steps 2-4: the headline and tier, the no-own-stop-values path included (rowHeadline.ts, CIV-4156). Publish runs
    // inside, then Step 4; null where the row ends there (no own stop values, or no stop data published).
    const headline = applyRowHeadline({
      lineReaders, feature, shortName, dirId, day, featureHeadsign, featureRoute, coverageStops, ownStopHw, metricStopMap,
      stopMetricMap, featureBranchTripCount, shapeMap, headsignMap, stopMap, stopDepsByHeadsignGroup, headsignTripStarts,
      withheldOvernightFeatures, publishStopData, isMapless, allStopHw, allStopHwPlain, allStopMiddayHwPlain, ownFallbackHw,
      dropOffOnlyStops, readStop, branchTerminalTimes, branchPoolTimesAt, otherWeekdayPools, nextMorningAt, MIN_POOLED_TIER_DEPARTURES,
    });
    if (!headline) return;
    const { onShape } = headline;

    // Step 5: the row's terminal-stop period, hour and edge values (rowPeriodValues.ts, CIV-4121).
    applyRowPeriodValues({
      feature,
      shortName,
      dirId,
      day,
      onShape,
      featureHeadsign,
      featureMetricHeadsign,
      stopDepsByHeadsignGroup,
      shapeMap,
      metricStopMap,
      stopMetricMap,
      terminalReadsSibling,
      terminalReadTimes,
      pooledHeadlineTimes,
      selectTerminalDepartureTimes,
      floorStopsOf,
      servedByFewerTrips,
      nextMorningAt,
      mergedDepartureSpan,
      allStopHw,
      allStopPeriodHw,
      ownStopPeriodHw,
      sparseOvernightStopHw,
      allStopPeriodCoverageHw,
      allStopPeriodMaxGaps,
      allStopPeriodSustained,
      allStopHourHw,
      ownFallbackPeriodHw,
      thinPoolFallbackPeriodHw,
      sparseOvernightBranchHw,
      withheldOvernightFeatures,
      rowOwnLists,
    });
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
  closeOriginRows(features as Array<{ properties: Record<string, unknown> }>, options?.convergingOriginRows);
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
  runStretchShadowPass({
    gtfs, options, features, featureStopHeadwaySlots, stretchVisitsByGroup, stopsById, stopDepsByGroup, stopDepsByHeadsignGroup,
    stopDepsBySharedMember, directionMidday899, nightHandoverAt, nextDaysAt, featureMetricHeadsign,
    branchIndex: () => {
      if (!stopTimeIdxByTrip || !tripsByHsKey) buildBranchIndex();
      return { tripsByHsKey: tripsByHsKey!, weekdayTripsByHsKey: weekdayTripsByHsKey! };
    },
    firstDepartureByTripId, lastDepartureByTripId, frequencyTemplateTripIds, rowOwnLists, withheldOvernightFeatures,
    partialWeekdayFeatures, rowNightStops, rowRunsAtNight, headlineBeforeRiderWait, sharedPatternKey, featureShapeId,
    sharedPatternsOf, childToParent,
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
