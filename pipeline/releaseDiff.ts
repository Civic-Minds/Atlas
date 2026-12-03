/**
 * Release diff gate: compare every agency's new output with what is live
 * before anything is published, and refuse on red flags (#615, #616, #655, #658).
 *
 * Runs in refresh, reprocess-derived-artifacts --write and publish-data-release
 * (so also refresh-release) before any R2 write. Everything here is pure except
 * the report writer, so the rules can be tested without R2.
 *
 * Flags (see docs/operations/DATA_REPROCESSING.md § Release diff gate):
 *   red    drop          more than MAX_DROP_FRACTION of live routes, stops or stop points lost (the shared drop guard)
 *   red    empty         live had routes, the new output has none
 *   red    mode-lost     a mode present live (e.g. Commuter Rail) is missing from the new output
 *   red    duplicate     route output identical or near-identical to a different agency's
 *   red    headway-shift the weekday headway halves or doubles on a large share of the routes
 *   red    headway-lost  at least HEADWAY_LOST_RED_SHARE of the live weekday route/directions
 *                        with a headway still run on weekdays but have no headway now (#710)
 *   red    expired       the new output's service has already ended (output changed)
 *   yellow expired       service has ended, but the output is unchanged from live
 *   yellow headway-shift a smaller share of routes halves or doubles
 *   yellow route-shift   any single route's weekday tier moves 2+ steps or its headway
 *                        halves or doubles, whatever the agency's size (#707); not
 *                        reported when headway-shift already fires for the agency.
 *                        Also lists routes live ran only on weekends that now run
 *                        on weekdays (#714), which that comparison never reaches
 *   yellow headway-lost  a smaller share of route/directions lose their weekday headway
 *   red    day-lost      a day type (Weekday, Saturday, Sunday) with route lines live has none now
 *   yellow day-shrunk    a day type's route lines fall below DAY_SHRUNK_RATIO of live (live >= DAY_SHRUNK_MIN_LIVE)
 *   red    future-start  service does not start until a future date while the live data's
 *                        feed still runs (service.liveFeedExpiry >= today, #1144)
 *   yellow future-start  the same with no running live feed, or no live expiry given
 *   yellow placeholder-expiry the calendar end is more than 2 years past today,
 *                        likely a placeholder; the recorded expiry is capped
 *   yellow added         no live artifact to compare with (new to the release),
 *                        or the live one predates route schema v2; no diff is taken
 *   red    wrong-place   the agency's configured center is outside the area the new stops and route line ends
 *                        cover and more than HOME_MAX_KM from every one: another agency's feed under this slug (#1982, CIV-3282)
 *   yellow wrong-place   the same, but the live data already sits there (a wrong center, or a mix-up already
 *                        live, listed by audit-agency-identity), so this run changes nothing
 *   yellow name-mismatch the feed's agency_name shares no word with any of the config's names (refresh only)
 *
 * A red flag blocks only its own agency. `--allow <slug>:<flag>` accepts one
 * reviewed flag for one agency; `--allow-drop` keeps its old meaning (accept a
 * reviewed drop for every agency in the run).
 */
import { calendarNameOutlivesEnd, type EndedRoute } from './seasonalPause.js';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { findModeOverride, getGtfsModeName, VIRTUAL_LRT_MODE } from '../shared/modes.js';
import { countArtifacts, dropGuardRefusal, lineKeyOf, routeIdDropNote, type ArtifactCounts } from './archiveSelection.js';
import { TIER_RANK } from './headway-utils.js';
import { PERIOD_KEYS } from '../shared/config.js';
import { publicTierOf, TIER_MAXES } from '../shared/rules/frequency.js';
import { routeFilterHeadway, routeFilterReading } from '../shared/routeHeadwayFilter.js';

/**
 * The weekday tiers the gate reads: the one grading scale, 5 and 8 included. A route shift is
 * counted in public steps (publicTierOf, CIV-1813): an internal move such as 10 -> 5 or 5 -> 10
 * changes nothing riders see and raises no flag; 8 -> 20 (10 -> 20 publicly) does. Only 'span' is left out: it is no service, not a tier.
 */
const GATE_TIERS = new Set([...TIER_MAXES.map(String), 'infrequent']);
import { addYearsYmd, PLACEHOLDER_EXPIRY_YEARS } from './refreshMeta.js';
import { configCenter, feedNameMismatch, homeCheck, stopsJsonPoints, wrongPlace, type LatLon } from './agencyIdentity.js';
import { placePoints as agencyPlacePoints } from '../shared/agencyPlace.js';
import { DAY_TYPES } from '../shared/rules/days.js';

export const GATE_FLAGS = ['drop', 'empty', 'mode-lost', 'duplicate', 'headway-shift', 'route-shift', 'span-shift', 'headway-lost', 'line-lost', 'day-lost', 'day-shrunk', 'expired', 'future-start', 'placeholder-expiry', 'added', 'wrong-place', 'name-mismatch'] as const;
export type GateFlagName = typeof GATE_FLAGS[number];
export type GateLevel = 'red' | 'yellow';

export interface GateFlag {
  slug: string;
  flag: GateFlagName;
  level: GateLevel;
  message: string;
  /** True when a red flag was accepted with --allow / --allow-drop. */
  allowed?: boolean;
  /**
   * CIV-3979: who a red flag goes to. 'publisher': the feed contradicts itself, so live data stays and the publisher is
   * emailed (a publisher-email issue); 'ryan': nothing the checks can prove, so Ryan decides from the proof. A flag that
   * passes on its own (an ID-only change, a seasonal pause, a same-season match) is never red, so it has no sort.
   */
  sort?: HoldSort;
  /** CIV-3979: the gate's own cause for the hold log, "<kind>: <detail>" (kinds as in gateHoldLog.ts). */
  cause?: string;
  /** CIV-3979: the feed's contact (feed_info feed_contact_email or _url), for a publisher hold's email. */
  contact?: string | null;
}

export type HoldSort = 'publisher' | 'ryan';

/** A route is "shifted" when its weekday headway at least doubles or halves. */
export const HEADWAY_SHIFT_RATIO = 2;
/** CIV-3944: the one "halves or doubles" test the gate's headway-shift, same-season and route-shift checks share. */
export const halvesOrDoubles = (before: number, after: number): boolean =>
  after >= before * HEADWAY_SHIFT_RATIO || after * HEADWAY_SHIFT_RATIO <= before;
/** Red when at least this share of comparable routes shift. */
export const HEADWAY_SHIFT_RED_SHARE = 0.3;
/** Yellow when at least this share (and at least HEADWAY_SHIFT_MIN_SHIFTED routes) shift. */
export const HEADWAY_SHIFT_YELLOW_SHARE = 0.1;
/** Headway shifts are only judged with at least this many routes present in both. */
export const HEADWAY_SHIFT_MIN_ROUTES = 5;
export const HEADWAY_SHIFT_MIN_SHIFTED = 3;
/** A single route is flagged when its weekday tier moves at least this many steps (#707). */
export const ROUTE_SHIFT_TIER_STEPS = 2;
/**
 * span-shift (CIV-3657): a weekday route/direction is listed when its first or last trip start moves by at least this
 * many minutes against live. Yellow and report-only: a starting number for review, not a frequency rule.
 */
export const SPAN_SHIFT_MINUTES = 60;

/** A gate tier as riders see it: a numeric tier's public grade (5 and 8 read 10), 'infrequent' as is. */
const publicTier = (tier: string | undefined): string | undefined => {
  if (tier == null) return undefined;
  const n = Number(tier);
  return Number.isFinite(n) ? String(publicTierOf(n) ?? 'infrequent') : tier;
};
/** At most this many routes are named in a route-shift message. */
const ROUTE_SHIFT_MAX_LISTED = 10;
/** The route id of a `routeId|start|end` signature. */
const routeIdOfSignature = (sig: string): string => sig.slice(0, sig.lastIndexOf('|', sig.lastIndexOf('|') - 1));
/**
 * headway-lost is red when at least this share of the live weekday
 * route/directions with a headway lose it while still running on weekdays, and
 * at least HEADWAY_LOST_RED_MIN of them do. On the 2026-10-11 pre-#710-fix dry
 * run the broken agencies sat at 100% (lanta 59/59, lancaster 30/30,
 * seattle-streetcar 4/4) and the next highest were real partial-weekday
 * routes: roundabout 2/4 (one weekday only), kalamazoo 13/38. 75% splits them.
 */
export const HEADWAY_LOST_RED_SHARE = 0.75;
export const HEADWAY_LOST_RED_MIN = 3;
/** Day types compared by day-lost / day-shrunk, as route lines label them. */
export const GATE_DAYS = DAY_TYPES;
/** Periods headway-shift compares: All day and each named period, as the map's period picker offers them. */
export const GATE_PERIODS = ['all', ...PERIOD_KEYS] as const;
/**
 * day-shrunk is yellow when a day type's route lines fall below this share of
 * live, with at least DAY_SHRUNK_MIN_LIVE live. On the 2026-10-12 bundle dry
 * run every whole-day loss sat at 0 (clallamtransit, raba; gcrta on the
 * earlier runs), cdta Saturday fell 92 -> 56 (0.61, Albany routes missing
 * though they run that Saturday in the GTFS) and nyc-ferry Saturday/Sunday
 * 21 -> 13 (0.62, summer routes ending); the next lowest was a weekday at
 * 0.72 and everything else at 0.83 or more. 0.65 catches both (#741).
 */
export const DAY_SHRUNK_RATIO = 0.65;
export const DAY_SHRUNK_MIN_LIVE = 5;
/** Route-signature overlap (Jaccard) at or above which two agencies count as near-identical. */
export const DUPLICATE_SIMILARITY = 0.9;
/** Both agencies need at least this many routes before near-identity is judged. */
export const DUPLICATE_MIN_ROUTES = 3;

export interface ArtifactSummary {
  counts: ArtifactCounts;
  /** Top-level atlasSchemaVersion, or null for artifacts that predate it. */
  schemaVersion?: number | null;
  /** Mode labels (GTFS base types via shared/modes) present in the route lines. */
  modes: string[];
  /** sha256 of the route line features, ignoring top-level stamps. */
  contentHash: string;
  /**
   * One `line|start|end` signature per distinct route line shape. CIV-3961: every per-route check below keys by line
   * (lineKeyOf: the short name, or the id without one), so a feed that pairs or splits its route ids is still compared
   * line by line (STL, #2094).
   */
  routeSignatures: string[];
  /** CIV-3961: each line's route ids, so a seasonal pause (resumingRoutes, keyed by route id) can be read per line. */
  lineRouteIds?: Record<string, string[]>;
  /**
   * Routes with trips in the feed but none in the read week, and the first later date each runs (CIV-1076).
   * A route live has that is missing here but listed is a seasonal pause, not a loss.
   */
  resumingRoutes?: Record<string, string>;
  /** CIV-3974: routes with trips in the feed but none in the read week or later, and the calendar that served each last. */
  endedRoutes?: Record<string, EndedRoute>;
  /** Median weekday headway per route, from the route lines' `headway`. Names a route-shift's minutes. */
  weekdayHeadways: Record<string, number>;
  /**
   * The map filter's value per route, day and period ('Weekday|midday|routeId'): the worst direction's
   * routeFilterHeadway, the rule the visible frequency filter applies (CIV-117 item 2). Routes with no
   * qualifying service in a period have no entry. Optional: older summaries fall back to weekdayHeadways.
   */
  filterHeadways?: Record<string, number>;
  /**
   * Most frequent weekday tier per route across its directions and variants
   * ('10' ... 'infrequent'). Tiers outside the headway scale ('span', legacy
   * rail '5'/'8') are left out, so they never count as a tier change.
   */
  weekdayTiers: Record<string, string>;
  /**
   * Every weekday route/direction ('routeId|directionId') mapped to whether any
   * of its weekday lines carries a headway. Lets the gate see one direction
   * lose its headway while the other keeps it (kalamazoo 1, #710).
   */
  weekdayDirectionHeadway: Record<string, boolean>;
  /**
   * CIV-3657: each weekday route/direction's ('routeId|directionId') first and last trip start, in minutes after the
   * service day's midnight (the route lines' tripStartFirst / tripStartLast). Optional: older summaries skip span-shift.
   */
  weekdaySpans?: Record<string, [number, number]>;
  /**
   * Route line features per day type (GATE_DAYS). Optional: summaries built
   * without it skip the day-lost / day-shrunk checks instead of reading as 0.
   */
  dayFeatures?: Record<string, number>;
  /** Mean of the route line endpoints, [lon, lat], or null with no lines. */
  centroid: [number, number] | null;
  /**
   * Where the agency runs, [lat, lon], for the wrong-place check (CIV-3282): the stops index, the route file's stop
   * points (#2062) and every route line's two ends (shared/agencyPlace.ts). The stops index holds only stops some line
   * lists in stopOrder, so on its own it can cover one corridor of a network (Ontario Northland: 8 of 223 stops).
   * Optional: older summaries skip the check.
   */
  placePoints?: LatLon[];
}

export interface ServiceWindow {
  start?: string | null;
  end?: string | null;
  /** Latest calendar end (calendar.txt / calendar_dates), when it differs from `end`. */
  calendarEnd?: string | null;
  /** Expiry of the feed the live data was built from: a future start is red while it still runs (#1144). */
  liveFeedExpiry?: string | null;
  /**
   * Expiry of an expiredFeedPin that approved this exact feed (#1036, CIV-3028). An already-live
   * agency whose service ended on that date is yellow, so code changes can reach its pinned timetable.
   */
  pinnedExpiry?: string | null;
  /** CIV-3979: the new feed's feed_info contact (email or url), for a publisher hold's email. */
  contact?: string | null;
}

interface LineFeature {
  geometry?: { type?: string; coordinates?: unknown } | null;
  properties?: Record<string, unknown> | null;
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function lineEndpoints(geometry: LineFeature['geometry']): [number[], number[]] | null {
  const coords = geometry?.coordinates;
  if (!Array.isArray(coords) || coords.length === 0) return null;
  const line = (geometry?.type === 'MultiLineString' ? coords.flat() : coords) as number[][];
  const first = line[0];
  const last = line[line.length - 1];
  return Array.isArray(first) && Array.isArray(last) ? [first, last] : null;
}

const roundCoord = (point: number[]) => `${Number(point[0]).toFixed(3)},${Number(point[1]).toFixed(3)}`;

/**
 * The mode label the gate compares: the published route_type, or the agency's listed correction
 * for it (config modeOverrides), so a feed that relabels a route the override already covers does
 * not read as a lost mode (#861). Light rail (virtual mode 100) keeps the tram/light rail label.
 */
function gateModeName(p: Record<string, unknown>, slug: string | undefined): string {
  const routeType = p.routeType == null || p.routeType === '' ? 3 : p.routeType as number;
  const override = slug ? findModeOverride({
    agencySlug: slug,
    routeType,
    routeShortName: p.routeShortName as string | null | undefined,
    routeLongName: p.routeLongName as string | null | undefined,
  }) : undefined;
  if (!override) return getGtfsModeName(routeType);
  return getGtfsModeName(override.mode === VIRTUAL_LRT_MODE ? 0 : override.mode);
}

/** Summarize a route artifact (and its stops index) for the gate. Pass the slug to apply its mode overrides. */
export function summarizeArtifact(geojson: string, stopsJson: string | null, slug?: string): ArtifactSummary {
  const counts = countArtifacts(geojson, stopsJson);
  const parsed = JSON.parse(geojson) as { features?: LineFeature[]; atlasSchemaVersion?: unknown; resumingRoutes?: Record<string, string>; endedRoutes?: Record<string, EndedRoute> };
  const features = (parsed.features ?? [])
    .filter(f => f.geometry?.type === 'LineString' || f.geometry?.type === 'MultiLineString');
  const modes = new Set<string>();
  const signatures = new Set<string>();
  const headways: Record<string, number[]> = {};
  const tiers: Record<string, string> = {};
  const directionHeadway: Record<string, boolean> = {};
  const dayFeatures: Record<string, number> = Object.fromEntries(GATE_DAYS.map(day => [day, 0]));
  const filterHeadways: Record<string, number> = {};
  const routeDayRows = new Map<string, Record<string, unknown>[]>();
  const spans: Record<string, [number, number]> = {};
  const lineRouteIds: Record<string, Set<string>> = {};
  let lonSum = 0;
  let latSum = 0;
  let points = 0;
  for (const feature of features) {
    const p = feature.properties ?? {};
    if (p.routeId == null) continue;
    // CIV-3961: keyed by line, not route id (the name stays: every map below is per line now).
    const routeId = lineKeyOf(p);
    (lineRouteIds[routeId] ??= new Set()).add(String(p.routeId));
    if (typeof p.day === 'string' && p.day in dayFeatures) dayFeatures[p.day]++;
    modes.add(gateModeName(p, slug));
    const ends = lineEndpoints(feature.geometry);
    if (ends) {
      signatures.add(`${routeId}|${roundCoord(ends[0])}|${roundCoord(ends[1])}`);
      for (const pt of ends) { lonSum += Number(pt[0]); latSum += Number(pt[1]); points++; }
    }
    const headway = Number(p.headway);
    const hasHeadway = p.headway != null && Number.isFinite(headway) && headway > 0;
    if (p.day === 'Weekday' && hasHeadway) {
      (headways[routeId] ??= []).push(headway);
    }
    if (p.day === 'Weekday') {
      const key = `${routeId}|${p.directionId == null ? '' : String(p.directionId)}`;
      directionHeadway[key] = (directionHeadway[key] ?? false) || hasHeadway;
      const first = p.tripStartFirst, last = p.tripStartLast;
      if (typeof first === 'number' && typeof last === 'number' && Number.isFinite(first) && Number.isFinite(last)) {
        const span = spans[key];
        spans[key] = span ? [Math.min(span[0], first), Math.max(span[1], last)] : [first, last];
      }
    }
    if (typeof p.day === 'string' && p.day in dayFeatures) {
      (routeDayRows.get(`${p.day}|${routeId}`) ?? routeDayRows.set(`${p.day}|${routeId}`, []).get(`${p.day}|${routeId}`)!).push(p);
      // Kept on purpose (CIV-3944): the whole-day figure stays the largest over rows, because routeReading gives no
      // all-day figure for some routes (30 of 132,807 figures) and route-shift needs one to compare.
      const allDayMax = routeFilterHeadway(p, 'all');
      if (allDayMax != null) {
        const key = `${p.day}|all|${routeId}`;
        filterHeadways[key] = Math.max(filterHeadways[key] ?? 0, allDayMax);
      }
    }
    const tier = p.tier == null ? '' : String(p.tier);
    if (p.day === 'Weekday' && GATE_TIERS.has(tier) && (tiers[routeId] == null || TIER_RANK[tier] < TIER_RANK[tiers[routeId]])) {
      tiers[routeId] = tier;
    }
  }
  // CIV-3944: each period's figure is the route's own reading, as the MCP and the map read it: routeReading's filter (src/utils/routeReading.ts)
  // for a period is routeFilterReading itself, read here from shared/ since the pipeline never imports src/ (CIV-3184).
  for (const [dayRoute, rows] of routeDayRows) {
    const [day, ...rest] = dayRoute.split('|');
    const routeId = rest.join('|');
    for (const period of PERIOD_KEYS) {
      const value = routeFilterReading(rows, period).wait;
      if (value != null) filterHeadways[`${day}|${period}|${routeId}`] = value;
    }
  }
  return {
    counts,
    schemaVersion: typeof parsed.atlasSchemaVersion === 'number' ? parsed.atlasSchemaVersion : null,
    modes: [...modes].sort(),
    contentHash: createHash('sha256').update(JSON.stringify(features)).digest('hex'),
    routeSignatures: [...signatures].sort(),
    lineRouteIds: Object.fromEntries(Object.entries(lineRouteIds).map(([line, ids]) => [line, [...ids].sort()])),
    ...(parsed.resumingRoutes && Object.keys(parsed.resumingRoutes).length ? { resumingRoutes: parsed.resumingRoutes } : {}),
    ...(parsed.endedRoutes && Object.keys(parsed.endedRoutes).length ? { endedRoutes: parsed.endedRoutes } : {}),
    weekdayHeadways: Object.fromEntries(Object.entries(headways).map(([id, values]) => [id, median(values)])),
    weekdayTiers: tiers,
    weekdayDirectionHeadway: directionHeadway,
    weekdaySpans: spans,
    filterHeadways,
    dayFeatures,
    centroid: points ? [lonSum / points, latSum / points] : null,
    placePoints: agencyPlacePoints(stopsJsonPoints(stopsJson), parsed.features ?? []),
  };
}

const signatureSets = new WeakMap<ArtifactSummary, Set<string>>();

/** Jaccard similarity of two agencies' route signatures. */
export function routeSimilarity(a: ArtifactSummary, b: ArtifactSummary): number {
  if (!a.routeSignatures.length || !b.routeSignatures.length) return 0;
  let setB = signatureSets.get(b);
  if (!setB) { setB = new Set(b.routeSignatures); signatureSets.set(b, setB); }
  const shared = a.routeSignatures.filter(sig => setB.has(sig)).length;
  return shared / (a.routeSignatures.length + b.routeSignatures.length - shared);
}

export interface HeadwayShift {
  compared: number;
  shifted: string[];
  /** Per shifted route, what changed ("Saturday midday 15->30 min"). */
  examples: Record<string, string>;
}

/**
 * Routes whose map filter value halves or doubles in any day and period (CIV-117 item 2): the same
 * worst-direction rule the visible frequency filter applies, on weekends too. `compared` and `shifted`
 * count routes; `examples` names each shifted route's first changed cell. Summaries without
 * filterHeadways (older reports) compare the weekday medians as before.
 */
export function headwayShift(live: ArtifactSummary, next: ArtifactSummary): HeadwayShift {
  if (!live.filterHeadways || !next.filterHeadways) {
    const shifted: string[] = [];
    const examples: Record<string, string> = {};
    let compared = 0;
    for (const [routeId, before] of Object.entries(live.weekdayHeadways)) {
      const after = next.weekdayHeadways[routeId];
      if (after == null) continue;
      compared++;
      if (halvesOrDoubles(before, after)) { shifted.push(routeId); examples[routeId] = `${before}->${after} min`; }
    }
    return { compared, shifted: shifted.sort(), examples };
  }
  const comparedRoutes = new Set<string>();
  const examples: Record<string, string> = {};
  for (const [key, before] of Object.entries(live.filterHeadways)) {
    const after = next.filterHeadways[key];
    if (after == null) continue;
    const [day, period, ...rest] = key.split('|');
    const routeId = rest.join('|');
    comparedRoutes.add(routeId);
    if (examples[routeId] == null && halvesOrDoubles(before, after)) examples[routeId] = `${day} ${period} ${before}->${after} min`;
  }
  return { compared: comparedRoutes.size, shifted: Object.keys(examples).sort(), examples };
}

/**
 * CIV-2335: a headway-shift that is the season changing. `lastYear` is the agency's output read from
 * its feed of the same date a year earlier. It matches when every day/period/route cell that halves
 * or doubles against live is also in last year's output and does not halve or double against it:
 * the new timetable is last year's same-season one coming back. The same halves-or-doubles rule as
 * headwayShift, so no new threshold. Summaries without filterHeadways compare weekday medians.
 */
export function sameSeasonMatch(live: ArtifactSummary, lastYear: ArtifactSummary, next: ArtifactSummary): { matched: boolean; checked: number; unmatched: string[] } {
  const useCells = !!(live.filterHeadways && next.filterHeadways && lastYear.filterHeadways);
  const [liveCells, nextCells, lastCells] = useCells
    ? [live.filterHeadways!, next.filterHeadways!, lastYear.filterHeadways!]
    : [live.weekdayHeadways, next.weekdayHeadways, lastYear.weekdayHeadways];
  let checked = 0;
  const unmatched: string[] = [];
  for (const [key, before] of Object.entries(liveCells)) {
    const after = nextCells[key];
    if (after == null || !halvesOrDoubles(before, after)) continue;
    checked++;
    const then = lastCells[key];
    if (then == null) unmatched.push(`${key.replace(/\|/g, ' ')} not in last year's feed`);
    else if (halvesOrDoubles(then, after)) unmatched.push(`${key.replace(/\|/g, ' ')} ${then}->${after} min against last year`);
  }
  return { matched: checked > 0 && unmatched.length === 0, checked, unmatched };
}

/** Where the same-season comparison's last-year output came from, for the flag message. */
export interface SameSeasonSource {
  /** The archived zip's key, or another source's name. */
  feed: string;
  /** The date last year's output was read at (YYYYMMDD). */
  readAt: string;
}

/**
 * CIV-2335: turn an agency's red headway-shift into a yellow one when the new output matches the
 * same season last year (sameSeasonMatch), naming the feed it matched. Other flags are unchanged.
 */
export function acceptSameSeason(flags: GateFlag[], slug: string, source: SameSeasonSource): GateFlag[] {
  return flags.map(f => (f.slug === slug && f.flag === 'headway-shift' && f.level === 'red'
    ? (({ sort: _sort, cause: _cause, ...rest }) => ({ ...rest, level: 'yellow' as const, message: `${f.message}; matches the same season last year (${source.feed}, read at ${source.readAt}), let through as seasonal` }))(f)
    : f));
}

/**
 * publish-data-release has no archive access: it lets through the same-season match refresh recorded
 * on the agency (sameSeasonMatch) while that refresh's artifact is still the agency's current one.
 */
export function acceptRecordedSameSeason(
  flags: GateFlag[],
  agencies: ReadonlyArray<{ slug: string; lastRefreshedAt?: unknown; sameSeasonMatch?: unknown }>,
): GateFlag[] {
  let out = flags;
  for (const agency of agencies) {
    const match = agency.sameSeasonMatch as (SameSeasonSource & { refreshedAt?: string }) | null | undefined;
    if (!match?.feed || !match.readAt || !match.refreshedAt || match.refreshedAt !== agency.lastRefreshedAt) continue;
    if (hasRedHeadwayShift(out, agency.slug)) out = acceptSameSeason(out, agency.slug, match);
  }
  return out;
}

/** True when the agency has a red headway-shift flag, the one the same-season check can answer. */
export function hasRedHeadwayShift(flags: GateFlag[], slug: string): boolean {
  return flags.some(f => f.slug === slug && f.flag === 'headway-shift' && f.level === 'red');
}

/**
 * Routes whose weekday service changes a lot on their own: the tier moves
 * ROUTE_SHIFT_TIER_STEPS or more, or the headway halves or doubles. Unlike
 * headwayShift's share thresholds this catches one wrong route at a small
 * agency (waco TL-32 60 -> 25, clemson-cat TL-69 infrequent -> 20, #707).
 * Returns one description per route, sorted by route ID, plus the
 * route/directions that lost their weekday headway (#710): compared per route
 * AND direction, a live route/direction with a weekday headway that still runs
 * on weekdays but has none now. Route/directions gone entirely are left to the
 * drop guard. `liveDirections` counts the live route/directions with a headway.
 */
export function routeShifts(live: ArtifactSummary, next: ArtifactSummary): { shifted: string[]; lost: string[]; gained: string[]; liveDirections: number } {
  const [liveTiers, nextTiers] = [live.weekdayTiers, next.weekdayTiers];
  const ids = new Set([...Object.keys(live.weekdayHeadways), ...Object.keys(liveTiers)]);
  // CIV-1162: the route's value as riders see it, the map filter's all-day value per day type (the worst direction), not
  // a median over its rows: a headsign fix that splits one row in two moved SEPTA T5's median 10 -> 21 while every rider
  // still saw every 10. Summaries without filterHeadways (older reports) compare the weekday medians as before.
  const riderValues = (summary: ArtifactSummary, routeId: string): Array<[string, number | undefined]> =>
    live.filterHeadways && next.filterHeadways
      ? GATE_DAYS.map(day => [day, summary.filterHeadways![`${day}|all|${routeId}`]])
      : [['Weekday', summary.weekdayHeadways[routeId]]];
  const shifted: string[] = [];
  for (const routeId of [...ids].sort()) {
    const parts: string[] = [];
    const [tierBefore, tierAfter] = [liveTiers[routeId], nextTiers[routeId]];
    const [publicBefore, publicAfter] = [publicTier(tierBefore), publicTier(tierAfter)];
    const tierMoved = publicBefore != null && publicAfter != null && Math.abs(TIER_RANK[publicBefore] - TIER_RANK[publicAfter]) >= ROUTE_SHIFT_TIER_STEPS;
    if (tierMoved) parts.push(`tier ${publicBefore}->${publicAfter}`);
    const before = riderValues(live, routeId), after = riderValues(next, routeId);
    // Weekday reads as before ("60->25 min"); a weekend day is named ("Saturday 30->60 min").
    const label = (day: string) => (day === 'Weekday' ? '' : `${day} `);
    const moved = before.map(([day, b], i) => [day, b, after[i][1]] as const)
      .filter(([, b, a]) => b != null && a != null && halvesOrDoubles(b, a));
    if (moved.length) parts.push(...moved.map(([day, b, a]) => `${label(day)}${b}->${a} min`));
    else if (tierMoved) {
      const [day, b] = before[0]; const a = after[0][1];
      if (b != null && a != null) parts.push(`${label(day)}${b}->${a} min`);
    }
    if (parts.length) shifted.push(`${routeId} ${parts.join(', ')}`);
  }
  const liveWithHeadway = Object.keys(live.weekdayDirectionHeadway).filter(key => live.weekdayDirectionHeadway[key]);
  const lost = liveWithHeadway
    .filter(key => next.weekdayDirectionHeadway[key] === false)
    .sort()
    .map(key => {
      const [routeId, directionId] = [key.slice(0, key.lastIndexOf('|')), key.slice(key.lastIndexOf('|') + 1)];
      return directionId === '' ? routeId : `${routeId} d${directionId}`;
    });
  return { shifted, lost, gained: gainedWeekdayRoutes(live, next), liveDirections: liveWithHeadway.length };
}

/**
 * Routes live had only on non-weekday lines (no weekday rows at all) that the
 * new output now runs on weekdays (#714). routeShifts compares routes from the
 * live side's weekday rows, so a route gaining weekday service was never
 * checked and a wrong headway on it passed silently. Routes absent from live
 * entirely are new routes, left to the drop/route-count checks. One description
 * per route, sorted by route ID, with its new median weekday headway.
 */
export function gainedWeekdayRoutes(live: ArtifactSummary, next: ArtifactSummary): string[] {
  const routeIdOf = (key: string) => key.slice(0, key.lastIndexOf('|'));
  const liveRoutes = new Set(live.routeSignatures.map(routeIdOfSignature));
  const liveWeekdayRoutes = new Set(Object.keys(live.weekdayDirectionHeadway).map(routeIdOf));
  const gained = new Set<string>();
  for (const key of Object.keys(next.weekdayDirectionHeadway)) {
    const routeId = routeIdOf(key);
    if (liveRoutes.has(routeId) && !liveWeekdayRoutes.has(routeId)) gained.add(routeId);
  }
  return [...gained].sort().map(routeId => {
    const headway = next.weekdayHeadways[routeId];
    const tier = next.weekdayTiers[routeId];
    return `${routeId} new weekday service${headway != null ? `, ${headway} min` : tier ? `, tier ${tier}` : ', no headway'}`;
  });
}

/**
 * Day types whose route lines are gone (live had at least one, now none) and
 * day types that fell below DAY_SHRUNK_RATIO of live (live at least
 * DAY_SHRUNK_MIN_LIVE). A day is never in both lists. Empty when either
 * summary lacks day counts.
 */
export function dayChanges(live: ArtifactSummary, next: ArtifactSummary): { lost: string[]; shrunk: string[] } {
  const lost: string[] = [];
  const shrunk: string[] = [];
  if (!live.dayFeatures || !next.dayFeatures) return { lost, shrunk };
  for (const day of GATE_DAYS) {
    const [before, after] = [live.dayFeatures[day] ?? 0, next.dayFeatures[day] ?? 0];
    if (before > 0 && after === 0) lost.push(day);
    else if (before >= DAY_SHRUNK_MIN_LIVE && after < before * DAY_SHRUNK_RATIO) shrunk.push(day);
  }
  return { lost, shrunk };
}

const dayCounts = (live: ArtifactSummary, next: ArtifactSummary, days: string[]) =>
  days.map(day => `${day} ${live.dayFeatures?.[day] ?? 0} -> ${next.dayFeatures?.[day] ?? 0}`).join(', ');

export interface AgencyGateInput {
  slug: string;
  /** Live summary, or null when no live artifact could be read. */
  live: ArtifactSummary | null;
  next: ArtifactSummary;
  service?: ServiceWindow;
  /** Reprocess refuses agencies with no readable live artifact; refresh and publish allow them. */
  allowMissingLive: boolean;
  home?: AgencyHome;
}

/** What the agency's config says it is, for the wrong-place and name-mismatch checks (CIV-3282). */
export interface AgencyHome {
  /** The config's [lat, lon] center. */
  center?: unknown;
  /** The config's names (agencyIdentity.configNames). */
  names?: string[];
  /** agency_name values from the feed's agency.txt, when the caller has the feed (refresh). */
  feedAgencyNames?: string[];
}

export interface GatePeer {
  slug: string;
  summary: ArtifactSummary;
  /** Hidden or staged: a match is reported yellow, since the copy does not reach users. */
  hidden?: boolean;
}

const flag = (slug: string, name: GateFlagName, level: GateLevel, message: string): GateFlag => ({ slug, flag: name, level, message });

/**
 * Flags for one agency. `peers` are other agencies' summaries as they will be
 * after this publish (their new output when it is in the same run, otherwise
 * what is live).
 */
/**
 * A seasonal pause (CIV-1076): the feed is current, and every route live has that the new output lacks
 * has trips later in the same feed. Returns the note for the flag, or null. A partial zip (Miami) or a
 * route that never runs again leaves a missing route unlisted, so the flag stays red.
 */
export function seasonalPause(live: ArtifactSummary, next: ArtifactSummary, serviceEnd: string | null, todayYmd: string): string | null {
  if (serviceEnd && /^\d{8}$/.test(serviceEnd) && serviceEnd < todayYmd) return null;
  // CIV-3961: lines live has that the new output lacks; a line resumes on the first date any of its live route ids does.
  const resumingIds = next.resumingRoutes ?? {};
  const nextRoutes = new Set(next.routeSignatures.map(routeIdOfSignature));
  const missing = [...new Set(live.routeSignatures.map(routeIdOfSignature))].filter(id => !nextRoutes.has(id)).sort();
  const resuming: Record<string, string> = {};
  for (const line of missing) {
    const dates = (live.lineRouteIds?.[line] ?? [line]).map(id => resumingIds[id]).filter((d): d is string => !!d).sort();
    if (dates.length) resuming[line] = dates[0];
  }
  if (missing.length === 0 || missing.some(id => !resuming[id])) return null;
  const restart = missing.map(id => resuming[id]).sort()[0];
  const listed = missing.slice(0, ROUTE_SHIFT_MAX_LISTED).map(id => `${id} ${resuming[id]}`).join(', ');
  return `seasonal pause: ${missing.length} line${missing.length === 1 ? '' : 's'} run again later in this feed, first on ${restart} (${listed}${missing.length > ROUTE_SHIFT_MAX_LISTED ? ', ...' : ''})`;
}

/**
 * CIV-3974: lines live has that the new output lacks and that don't run again later in the feed (no resumingRoutes date
 * for any of their live route ids), each with the end of the calendar that served it last, or "not in the feed". A
 * calendar whose name says it runs past its own end ("Nov - May" ending Dec 1) is called out. Listed whatever the share,
 * so 3 lost lines of 150 are seen as well as 3 of 12 (Advance Transit, #2074; Dutchess County, #1313).
 */
export interface LostLine { line: string; text: string; contradiction?: string }

export function lostLines(live: ArtifactSummary, next: ArtifactSummary): LostLine[] {
  const resumingIds = next.resumingRoutes ?? {};
  const ended = next.endedRoutes ?? {};
  const nextLines = new Set(next.routeSignatures.map(routeIdOfSignature));
  const missing = [...new Set(live.routeSignatures.map(routeIdOfSignature))].filter(line => !nextLines.has(line)).sort();
  const out: LostLine[] = [];
  for (const line of missing) {
    const ids = live.lineRouteIds?.[line] ?? [line];
    if (ids.some(id => resumingIds[id])) continue;
    const last = ids.map(id => ended[id]).filter((e): e is EndedRoute => !!e).sort((a, b) => b.end.localeCompare(a.end))[0];
    if (!last) { out.push({ line, text: `${line} not in the feed` }); continue; }
    const outlives = calendarNameOutlivesEnd(last.name ?? last.service, last.end);
    const text = `${line} calendar "${last.name ?? last.service}" ended ${last.end}`;
    out.push(outlives ? { line, text: `${text}, though its name runs to ${outlives}`, contradiction: `${text}, though its name runs to ${outlives}` } : { line, text });
  }
  return out;
}

export function evaluateAgency(input: AgencyGateInput, peers: GatePeer[], todayYmd: string): GateFlag[] {
  const { slug, next } = input;
  const flags: GateFlag[] = [];

  // New to the release (no live artifact where missing live is allowed), or a
  // live artifact from before route schema v2: report it as added and skip
  // the before/after diff, which would compare against nothing or stale data.
  const legacyLive = !!input.live && input.live.schemaVersion == null && next.schemaVersion != null;
  if ((!input.live && input.allowMissingLive) || legacyLive) {
    flags.push(flag(slug, 'added', 'yellow', legacyLive
      ? 'live artifact predates route schema v2; treated as new, no before/after diff'
      : 'no live artifact to compare with (new to this release); no before/after diff'));
  }
  const live = legacyLive ? null : input.live;

  // The drop guard shared with refresh and reprocess since #628/#657.
  const drop = dropGuardRefusal(live?.counts ?? null, next.counts, { allowDrop: false, allowMissingLive: input.allowMissingLive || legacyLive });
  // CIV-1076: every route live has that the new output lacks runs again later in the same current feed
  // (Telluride's Goose between seasons). The drop is reviewed, not blocked; an expired feed stays red below.
  const pause = live ? seasonalPause(live, next, input.service?.end ?? null, todayYmd) : null;
  if (drop) flags.push(pause ? flag(slug, 'drop', 'yellow', `${drop}; ${pause}`) : flag(slug, 'drop', 'red', drop));
  // CIV-3961: route ids are not a drop measure; a sharp fall in them with lines, stops and departures holding is a note.
  const idNote = live && !drop ? routeIdDropNote(live.counts, next.counts) : null;
  if (idNote) flags.push(flag(slug, 'drop', 'yellow', idNote));

  // CIV-3974: every lost line that doesn't run again later is listed, below the drop's 20% too (red vs yellow for one
  // lost line is a later decision; yellow lists it for review).
  // CIV-3979: a lost line is red: held for the publisher when its calendar contradicts its own name, else for Ryan.
  const gone = live && !pause ? lostLines(live, next) : [];
  if (gone.length) {
    flags.push(flag(slug, 'line-lost', 'red',
      `${gone.length} line${gone.length === 1 ? '' : 's'} live has ${gone.length === 1 ? 'is' : 'are'} gone, with no later service in this feed (${gone.slice(0, ROUTE_SHIFT_MAX_LISTED).map(g => g.text).join('; ')}${gone.length > ROUTE_SHIFT_MAX_LISTED ? '; ...' : ''})`));
  }

  if (live && live.counts.routes > 0 && next.counts.routes === 0) {
    const message = `live has ${live.counts.routes} routes, the new output has none`;
    flags.push(pause ? flag(slug, 'empty', 'yellow', `${message}; ${pause}`) : flag(slug, 'empty', 'red', message));
  }

  if (live) {
    const lost = live.modes.filter(mode => !next.modes.includes(mode));
    if (lost.length && next.counts.routes > 0) {
      const message = `loses ${lost.join(', ')} (live ${live.modes.join(', ')}; new ${next.modes.join(', ') || 'none'})`;
      flags.push(pause ? flag(slug, 'mode-lost', 'yellow', `${message}; ${pause}`) : flag(slug, 'mode-lost', 'red', message));
    }

    const shift = headwayShift(live, next);
    let agencyShift = false;
    if (shift.compared >= HEADWAY_SHIFT_MIN_ROUTES && shift.shifted.length >= HEADWAY_SHIFT_MIN_SHIFTED) {
      const share = shift.shifted.length / shift.compared;
      const level: GateLevel | null = share >= HEADWAY_SHIFT_RED_SHARE ? 'red' : share >= HEADWAY_SHIFT_YELLOW_SHARE ? 'yellow' : null;
      if (level) {
        agencyShift = true;
        const examples = shift.shifted.slice(0, 6).map(id => `${id} ${shift.examples[id]}`).join(', ');
        flags.push(flag(slug, 'headway-shift', level,
          `${shift.shifted.length} of ${shift.compared} lines' filter headway halves or doubles in some day and period (${Math.round(share * 100)}%; ${examples}${shift.shifted.length > 6 ? ', ...' : ''})`));
      }
    }

    // Per-route check, whatever the agency's size: one badly wrong route at a
    // small agency never reaches the share thresholds above (#707). Yellow, so
    // it is listed for review without blocking; skipped when headway-shift
    // already reports the agency.
    const { shifted, lost: lostDirections, gained, liveDirections } = routeShifts(live, next);
    const routes = agencyShift ? [] : shifted;
    if (routes.length) {
      flags.push(flag(slug, 'route-shift', 'yellow',
        `${routes.length} line${routes.length === 1 ? '' : 's'} with a weekday tier change of ${ROUTE_SHIFT_TIER_STEPS}+ steps or a halved/doubled headway (${routes.slice(0, ROUTE_SHIFT_MAX_LISTED).join('; ')}${routes.length > ROUTE_SHIFT_MAX_LISTED ? '; ...' : ''})`));
    }

    // CIV-3657: a route's weekday first or last trip moving by an hour or more. Report only (yellow), every agency.
    const spanMoved = spanShifts(live, next);
    if (spanMoved.length) {
      flags.push(flag(slug, 'span-shift', 'yellow',
        `${spanMoved.length} weekday route/direction${spanMoved.length === 1 ? '' : 's'} whose first or last trip moved ${SPAN_SHIFT_MINUTES}+ min (${spanMoved.slice(0, ROUTE_SHIFT_MAX_LISTED).join('; ')}${spanMoved.length > ROUTE_SHIFT_MAX_LISTED ? '; ...' : ''})`));
    }

    // Routes live ran only on weekends that now run on weekdays are never in
    // the comparison above, which starts from live's weekday rows (#714).
    if (gained.length) {
      flags.push(flag(slug, 'route-shift', 'yellow',
        `${gained.length} route${gained.length === 1 ? '' : 's'} with no weekday service live now run${gained.length === 1 ? 's' : ''} on weekdays (${gained.slice(0, ROUTE_SHIFT_MAX_LISTED).join('; ')}${gained.length > ROUTE_SHIFT_MAX_LISTED ? '; ...' : ''})`));
    }

    // A route/direction that still runs on weekdays but lost its headway drops
    // out of every weekday frequency filter. Most of an agency at once is the
    // #710 failure (whole systems shown as limited), so that is red.
    if (lostDirections.length) {
      const share = lostDirections.length / liveDirections;
      const level: GateLevel = share >= HEADWAY_LOST_RED_SHARE && lostDirections.length >= HEADWAY_LOST_RED_MIN ? 'red' : 'yellow';
      flags.push(flag(slug, 'headway-lost', level,
        `${lostDirections.length} of ${liveDirections} weekday route/directions with a headway live have none now (${Math.round(share * 100)}%; ${lostDirections.slice(0, ROUTE_SHIFT_MAX_LISTED).join(', ')}${lostDirections.length > ROUTE_SHIFT_MAX_LISTED ? ', ...' : ''})`));
    }

    // A whole day type gone (all weekend service, #741) is red; a day type
    // falling well below live is yellow. An empty output is left to `empty`.
    if (live.dayFeatures && next.dayFeatures && next.counts.routes > 0) {
      const { lost, shrunk } = dayChanges(live, next);
      if (lost.length) flags.push(flag(slug, 'day-lost', 'red', `no route lines on ${lost.join(', ')} now (${dayCounts(live, next, lost)})`));
      if (shrunk.length) {
        flags.push(flag(slug, 'day-shrunk', 'yellow',
          `route lines on ${shrunk.join(', ')} fall below ${Math.round(DAY_SHRUNK_RATIO * 100)}% of live (${dayCounts(live, next, shrunk)})`));
      }
    }
  }

  for (const peer of peers) {
    if (peer.slug === slug || next.counts.routes === 0) continue;
    const level: GateLevel = peer.hidden ? 'yellow' : 'red';
    const note = peer.hidden ? ` (${peer.slug} is hidden, so this does not block)` : '';
    if (peer.summary.contentHash === next.contentHash) {
      flags.push(flag(slug, 'duplicate', level, `route output is identical to ${peer.slug}${note}`));
      continue;
    }
    const [small, large] = [next.routeSignatures.length, peer.summary.routeSignatures.length].sort((a, b) => a - b);
    if (small < DUPLICATE_MIN_ROUTES || small / large < DUPLICATE_SIMILARITY) continue;
    const similarity = routeSimilarity(next, peer.summary);
    if (similarity >= DUPLICATE_SIMILARITY) {
      flags.push(flag(slug, 'duplicate', level, `route output is ${Math.round(similarity * 100)}% the same as ${peer.slug} (lines and shape endpoints)${note}`));
    }
  }

  // CIV-3282: another agency's routes under this slug. Red only when this run moves it there; live data already
  // in the same place is a config problem the audit lists, and holding it would stop every release.
  const center = configCenter(input.home?.center);
  if (center && next.counts.routes > 0 && next.placePoints?.length) {
    const message = wrongPlace(center, homeCheck(center, next.placePoints));
    if (message) {
      const liveToo = !!input.live?.placePoints?.length && !!wrongPlace(center, homeCheck(center, input.live.placePoints));
      flags.push(liveToo
        ? flag(slug, 'wrong-place', 'yellow', `${message}; the live data is the same, so this does not block`)
        : flag(slug, 'wrong-place', 'red', message));
    }
  }
  const nameMessage = feedNameMismatch(input.home?.names ?? [], input.home?.feedAgencyNames ?? []);
  if (nameMessage) flags.push(flag(slug, 'name-mismatch', 'yellow', nameMessage));

  const end = input.service?.end ?? null;
  if (end && /^\d{8}$/.test(end) && end < todayYmd) {
    const unchanged = !!live && live.contentHash === next.contentHash;
    const pinned = !!live && input.service?.pinnedExpiry === end;
    flags.push(unchanged
      ? flag(slug, 'expired', 'yellow', `service ended ${end}; output unchanged from live`)
      : pinned
        ? flag(slug, 'expired', 'yellow', `service ended ${end}; this exact feed is pinned (expiredFeedPin)`)
        : flag(slug, 'expired', 'red', `service ended ${end}, before today (${todayYmd})`));
  }
  const start = input.service?.start ?? null;
  if (start && /^\d{8}$/.test(start) && start > todayYmd) {
    const liveExpiry = input.service?.liveFeedExpiry ?? null;
    const liveRunning = !!liveExpiry && /^\d{8}$/.test(liveExpiry) && liveExpiry >= todayYmd;
    flags.push(liveRunning
      ? flag(slug, 'future-start', 'red', `service does not start until ${start}, and the live timetable runs to ${liveExpiry}`)
      : flag(slug, 'future-start', 'yellow', `service does not start until ${start}`));
  }
  const calendarEnd = input.service?.calendarEnd ?? end;
  const placeholderAfter = addYearsYmd(todayYmd, PLACEHOLDER_EXPIRY_YEARS);
  if (calendarEnd && /^\d{8}$/.test(calendarEnd) && calendarEnd > placeholderAfter) {
    flags.push(flag(slug, 'placeholder-expiry', 'yellow',
      `calendar runs to ${calendarEnd}, more than ${PLACEHOLDER_EXPIRY_YEARS} years out; likely a placeholder, recorded expiry is capped`));
  }
  return sortHolds(flags, gone, input.service?.contact ?? null);
}

/** The red flags a lost line explains: the losses themselves. */
const LOSS_FLAGS = new Set<GateFlagName>(['drop', 'empty', 'line-lost']);

/**
 * CIV-3979 (Ryan picked "1" on CIV-3975): every red flag gets who it goes to and the gate's own cause. A lost line whose
 * calendar contradicts its own name ("Nov - May" ending Dec 1) holds for the publisher, and so do the losses it explains
 * (drop, empty, line-lost); everything else red goes to Ryan with its message as proof. Passes need nothing here: an
 * ID-only change, a seasonal pause and a same-season match are already yellow.
 */
export function sortHolds(flags: GateFlag[], gone: readonly LostLine[], contact: string | null): GateFlag[] {
  const contradictions = gone.filter(g => g.contradiction);
  return flags.map(f => {
    if (f.level !== 'red') return f;
    if (contradictions.length && LOSS_FLAGS.has(f.flag)) {
      return { ...f, sort: 'publisher' as const, cause: `broken feed: ${contradictions.map(g => g.contradiction).join('; ')}`, contact };
    }
    return { ...f, sort: 'ryan' as const, cause: `needs Ryan: ${f.flag}: ${f.message}` };
  });
}

/** CIV-3979: an agency's outcome from its red flags: 'publisher' when every one is a publisher hold, else 'ryan'; null when none. */
export function agencySort(flags: readonly GateFlag[], slug: string): HoldSort | null {
  const reds = flags.filter(f => f.slug === slug && f.level === 'red' && !f.allowed);
  if (!reds.length) return null;
  return reds.every(f => f.sort === 'publisher') ? 'publisher' : 'ryan';
}

/** "H:MM" from minutes after the service day's midnight; past 24:00 stays past (25:10), as GTFS writes it. */
const spanClock = (minutes: number): string => `${Math.floor(minutes / 60)}:${String(Math.round(minutes % 60)).padStart(2, '0')}`;

/**
 * CIV-3657: weekday route/directions in both live and the new output whose first or last trip start moved by
 * SPAN_SHIFT_MINUTES or more, each as 'routeId dir N first 6:10 -> 7:40'. Route/directions only one side has are left
 * to the drop and headway-lost checks.
 */
export function spanShifts(live: ArtifactSummary, next: ArtifactSummary): string[] {
  if (!live.weekdaySpans || !next.weekdaySpans) return [];
  const out: string[] = [];
  for (const [key, [liveFirst, liveLast]] of Object.entries(live.weekdaySpans).sort(([a], [b]) => a.localeCompare(b))) {
    const now = next.weekdaySpans[key];
    if (!now) continue;
    const parts: string[] = [];
    if (Math.abs(now[0] - liveFirst) >= SPAN_SHIFT_MINUTES) parts.push(`first ${spanClock(liveFirst)} -> ${spanClock(now[0])}`);
    if (Math.abs(now[1] - liveLast) >= SPAN_SHIFT_MINUTES) parts.push(`last ${spanClock(liveLast)} -> ${spanClock(now[1])}`);
    if (!parts.length) continue;
    const [routeId, dir] = [key.slice(0, key.lastIndexOf('|')), key.slice(key.lastIndexOf('|') + 1)];
    out.push(`${routeId}${dir === '' ? '' : ` dir ${dir}`} ${parts.join(', ')}`);
  }
  return out;
}

/** Agencies whose registry location is near a point, as duplicate-check peers that are not in the run. */
export function nearbySlugs(
  agencies: Array<{ slug: string; center?: number[] | null; bbox?: number[] | null }>,
  point: [number, number] | null,
  maxKm = 100,
): string[] {
  if (!point) return [];
  const [lon, lat] = point;
  return agencies.filter(agency => {
    const bbox = agency.bbox;
    if (Array.isArray(bbox) && bbox.length === 4 && lat >= bbox[0] && lat <= bbox[2] && lon >= bbox[1] && lon <= bbox[3]) return true;
    const center = agency.center;
    if (!Array.isArray(center) || center.length < 2) return false;
    const dLat = (center[0] - lat) * 111;
    const dLon = (center[1] - lon) * 111 * Math.cos((lat * Math.PI) / 180);
    return Math.hypot(dLat, dLon) <= maxKm;
  }).map(agency => agency.slug);
}

export interface GateCandidate {
  slug: string;
  next: ArtifactSummary;
  service?: ServiceWindow;
  home?: AgencyHome;
}

export interface RegistryAgency {
  slug: string;
  center?: number[] | null;
  bbox?: number[] | null;
  hiddenInProduction?: boolean;
  staged?: boolean;
}

/**
 * Evaluate a whole run. Every candidate is compared with its live summary;
 * duplicate peers are the other candidates (as they will be published) plus
 * the live output of registry agencies near each candidate that are not in
 * the run, plus every hidden or staged registry agency wherever it is. A match
 * with a hidden or staged agency is yellow (the copy does not reach users,
 * #621, #674); a hidden candidate is still red against a visible peer
 * (sun-tran vs slorta, #615). Publish passes only the hidden and staged
 * agencies as registry, since the release holds every visible one.
 * `getHiddenLive` reads hidden peers (default `getLive`).
 * `getLive` should cache: a slug can be asked for more than once.
 */
export async function evaluateRun(options: {
  candidates: GateCandidate[];
  getLive: (slug: string) => Promise<ArtifactSummary | null>;
  registry: RegistryAgency[];
  /** Today for the expiry flags: one date, or each agency's own local date (agencyTodayYmd). */
  todayYmd: string | ((slug: string) => string);
  allowMissingLive: boolean;
  getHiddenLive?: (slug: string) => Promise<ArtifactSummary | null>;
  /** Outputs already produced earlier in the same run (refresh gates one agency at a time). */
  extraPeers?: GatePeer[];
  concurrency?: number;
}): Promise<GateFlag[]> {
  const extraPeers = options.extraPeers ?? [];
  const inRun = new Set([...options.candidates.map(c => c.slug), ...extraPeers.map(p => p.slug)]);
  const concurrency = Math.max(1, options.concurrency ?? 6);
  const queue = [...options.candidates];
  const flags: GateFlag[] = [];
  const notPeers = new Set(options.registry.filter(a => a.hiddenInProduction || a.staged).map(a => a.slug));
  const runPeers: GatePeer[] = [...options.candidates.map(c => ({ slug: c.slug, summary: c.next })), ...extraPeers]
    .map(peer => (notPeers.has(peer.slug) ? { ...peer, hidden: true } : peer));
  const getHiddenLive = options.getHiddenLive ?? options.getLive;
  const hiddenPeers: GatePeer[] = [];
  for (const slug of notPeers) {
    if (inRun.has(slug)) continue;
    const summary = await getHiddenLive(slug);
    if (summary) hiddenPeers.push({ slug, summary, hidden: true });
  }
  const worker = async () => {
    for (let candidate = queue.shift(); candidate; candidate = queue.shift()) {
      const live = await options.getLive(candidate.slug);
      const outside: GatePeer[] = [];
      for (const slug of nearbySlugs(options.registry, candidate.next.centroid)) {
        if (inRun.has(slug) || notPeers.has(slug)) continue;
        const summary = await options.getLive(slug);
        if (summary) outside.push({ slug, summary });
      }
      flags.push(...evaluateAgency(
        { slug: candidate.slug, live, next: candidate.next, service: candidate.service, allowMissingLive: options.allowMissingLive, home: candidate.home },
        [...runPeers, ...outside, ...hiddenPeers],
        typeof options.todayYmd === 'function' ? options.todayYmd(candidate.slug) : options.todayYmd,
      ));
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, queue.length || 1) }, worker));
  return flags;
}

/** Cache a summary reader so each live artifact is fetched and parsed once per run. */
export function cachedSummaryReader(read: (slug: string) => Promise<ArtifactSummary | null>): (slug: string) => Promise<ArtifactSummary | null> {
  const cache = new Map<string, Promise<ArtifactSummary | null>>();
  return slug => {
    let hit = cache.get(slug);
    if (!hit) { hit = read(slug); cache.set(slug, hit); }
    return hit;
  };
}

/**
 * Where a refresh or reprocess finds an agency's live data for its drop and gate checks (CIV-522): the public
 * release first, then the top-level `atlas/<slug>.json` only for agencies the release doesn't have (hidden,
 * staged, newly added). The top-level files are the next build's working set and can hold a failed run's
 * unpublished output, so they must never stand in for what users see. With no readable release pointer, the
 * top-level files are the only baseline there is (as before), and `onNoRelease` is told.
 */
export async function liveBaselinePrefixes(
  get: (key: string) => Promise<string | null>,
  onNoRelease: (reason: string) => void = reason => console.warn(`[release diff] ${reason}; comparing against atlas/<slug>.json.`),
): Promise<string[]> {
  let raw: string | null;
  try {
    raw = await get('atlas/release.json');
  } catch (error) {
    onNoRelease(`atlas/release.json could not be read (${error instanceof Error ? error.message : String(error)})`);
    return ['atlas'];
  }
  if (!raw) {
    onNoRelease('no atlas/release.json');
    return ['atlas'];
  }
  let prefix: unknown;
  try {
    prefix = (JSON.parse(raw) as { agencyPrefix?: unknown }).agencyPrefix;
  } catch {
    prefix = null;
  }
  if (typeof prefix !== 'string' || !prefix.trim() || prefix.replace(/\/$/, '') === 'atlas') {
    onNoRelease('atlas/release.json has no release agency prefix');
    return ['atlas'];
  }
  return [prefix.replace(/\/$/, ''), 'atlas'];
}

/** A cached live-summary reader over the public release first (liveBaselinePrefixes), resolving the pointer once. */
export function releaseBaselineReader(get: (key: string) => Promise<string | null>): (slug: string) => Promise<ArtifactSummary | null> {
  let prefixes: Promise<string[]> | null = null;
  return cachedSummaryReader(async slug => {
    prefixes ??= liveBaselinePrefixes(get);
    return readLiveSummary(slug, get, await prefixes);
  });
}

/**
 * Read an agency's live route and stops artifacts with `get` (an R2 or public
 * HTTP getter) under each prefix in turn (e.g. the public release first, then
 * `atlas` for agencies not in the release, such as hidden ones).
 */
export async function readLiveSummary(
  slug: string,
  get: (key: string) => Promise<string | null>,
  prefixes: string[] = ['atlas'],
): Promise<ArtifactSummary | null> {
  for (const prefix of prefixes) {
    const geojson = await get(`${prefix}/${slug}.json`);
    if (geojson) return summarizeArtifact(geojson, await get(`${prefix}/${slug}-stops.json`), slug);
  }
  return null;
}

/** GET a key from the public bucket; null on 404. */
export function publicBucketGetter(baseUrl: string, retries = 4): (key: string) => Promise<string | null> {
  const base = baseUrl.replace(/\/$/, '');
  return async key => {
    for (let attempt = 0; ; attempt++) {
      try {
        const response = await fetch(`${base}/${key}`, { cache: 'no-store' });
        if (response.status === 404) return null;
        if (response.ok) return await response.text();
        if (attempt >= retries) throw new Error(`HTTP ${response.status}`);
      } catch (error) {
        if (attempt >= retries) throw new Error(`Could not read ${key}: ${error instanceof Error ? error.message : String(error)}`);
      }
      await new Promise(r => setTimeout(r, 1000 * 2 ** attempt));
    }
  };
}

// ── Overrides ──────────────────────────────────────────────────────────────

export const ALLOW_FLAG = '--allow';
export const ALLOW_DROP_FLAG = '--allow-drop';

export interface GateOverrides {
  /** `--allow-drop`: accept a reviewed drop for every agency in the run (unchanged meaning). */
  allowDrop: boolean;
  /** `slug:flag` pairs from `--allow slug:flag`. */
  allow: string[];
}

/**
 * Pull `--allow <slug>:<flag>` (also `--allow=<slug>:<flag>`) and `--allow-drop`
 * out of argv. Returns the remaining args so callers never mistake an
 * override for a slug.
 */
export function parseGateOverrides(argv: string[]): GateOverrides & { rest: string[]; errors: string[] } {
  const allow: string[] = [];
  const rest: string[] = [];
  const errors: string[] = [];
  let allowDrop = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === ALLOW_DROP_FLAG) { allowDrop = true; continue; }
    let value: string | undefined;
    if (arg === ALLOW_FLAG) value = argv[++i];
    else if (arg.startsWith(`${ALLOW_FLAG}=`)) value = arg.slice(ALLOW_FLAG.length + 1);
    else { rest.push(arg); continue; }
    const match = /^([a-z0-9][a-z0-9-]*):([a-z-]+)$/.exec(value ?? '');
    if (!match) { errors.push(`${ALLOW_FLAG} expects <slug>:<flag>, got "${value ?? ''}"`); continue; }
    if (!(GATE_FLAGS as readonly string[]).includes(match[2])) {
      errors.push(`${ALLOW_FLAG} ${value}: unknown flag "${match[2]}" (one of ${GATE_FLAGS.join(', ')})`);
      continue;
    }
    allow.push(`${match[1]}:${match[2]}`);
  }
  return { allowDrop, allow, rest, errors };
}

/** Errors for overrides that name an agency the registry does not know. */
export function unknownOverrideSlugs(overrides: GateOverrides, knownSlugs: Iterable<string>): string[] {
  const known = new Set(knownSlugs);
  return overrides.allow
    .filter(pair => !known.has(pair.split(':')[0]))
    .map(pair => `${ALLOW_FLAG} ${pair}: unknown agency`);
}

/** Back to argv form, for forwarding overrides to a later command. */
export function overrideArgs(overrides: GateOverrides): string[] {
  return [...(overrides.allowDrop ? [ALLOW_DROP_FLAG] : []), ...overrides.allow.flatMap(pair => [ALLOW_FLAG, pair])];
}

export function isAllowed(f: GateFlag, overrides: GateOverrides): boolean {
  // CIV-3979: a reviewed drop covers the lines it loses (line-lost is that drop, line by line).
  const asDrop = f.flag === 'drop' || f.flag === 'line-lost';
  return overrides.allow.includes(`${f.slug}:${f.flag}`) || (asDrop && (overrides.allowDrop || overrides.allow.includes(`${f.slug}:drop`)));
}

export interface GateResult {
  flags: GateFlag[];
  /** Agencies with at least one red flag that was not allowed. */
  blocked: string[];
}

export function applyOverrides(flags: GateFlag[], overrides: GateOverrides): GateResult {
  const marked = flags.map(f => (f.level === 'red' && isAllowed(f, overrides) ? { ...f, allowed: true } : f));
  const blocked = [...new Set(marked.filter(f => f.level === 'red' && !f.allowed).map(f => f.slug))].sort();
  return { flags: marked, blocked };
}

/** One-line refusal reason for a blocked agency, naming the override that would accept each flag. */
export function blockReason(slug: string, result: GateResult): string | null {
  const reds = result.flags.filter(f => f.slug === slug && f.level === 'red' && !f.allowed);
  if (!reds.length) return null;
  return `release diff gate: ${reds.map(f => `${f.flag}: ${f.message} (pass ${f.flag === 'drop' ? `${ALLOW_DROP_FLAG} or ` : ''}${ALLOW_FLAG} ${slug}:${f.flag} after review)`).join('; ')}`;
}

// ── Report ─────────────────────────────────────────────────────────────────

export interface GateReport {
  runId: string;
  command: string;
  generatedAt: string;
  checked: string[];
  overrides: GateOverrides;
  blocked: string[];
  flags: GateFlag[];
}

export function buildGateReport(runId: string, command: string, checked: string[], overrides: GateOverrides, result: GateResult): GateReport {
  return {
    runId,
    command,
    generatedAt: new Date().toISOString(),
    checked: [...checked].sort(),
    overrides,
    blocked: result.blocked,
    flags: [...result.flags].sort((a, b) => a.slug.localeCompare(b.slug) || a.flag.localeCompare(b.flag)),
  };
}

export function formatGateMarkdown(report: GateReport): string {
  const row = (f: GateFlag) => `| ${f.slug} | ${f.level}${f.allowed ? ' (allowed)' : ''}${f.sort && !f.allowed ? `, ${f.sort}` : ''} | ${f.flag} | ${f.message.replace(/\\/g, '\\\\').replace(/\|/g, '\\|')} |`;
  const section = (title: string, flags: GateFlag[]) => (flags.length
    ? [`## ${title}`, '', '| agency | level | flag | detail |', '|---|---|---|---|', ...flags.map(row), '']
    : [`## ${title}`, '', 'None.', '']);
  const reds = report.flags.filter(f => f.level === 'red');
  // CIV-3979: each held agency's outcome, so the report reads as the gate's own sorting.
  const held = [...new Set(reds.filter(f => !f.allowed).map(f => f.slug))].sort();
  const bySort = (sort: HoldSort) => held.filter(slug => agencySort(report.flags, slug) === sort);
  const publisher = bySort('publisher'), ryan = bySort('ryan');
  return [
    `# Release diff: ${report.runId}`,
    '',
    `Command: ${report.command}. Generated ${report.generatedAt}. ${report.checked.length} agencies checked against live data.`,
    `Overrides: ${overrideArgs(report.overrides).join(' ') || 'none'}.`,
    '',
    report.blocked.length
      ? `**Blocked (${report.blocked.length}):** ${report.blocked.join(', ')}. Nothing is published for these agencies until each red flag is fixed or accepted with \`${ALLOW_FLAG} <slug>:<flag>\` after review.`
      : '**No agency is blocked.**',
    '',
    ...(held.length ? [
      `Sorted by the gate (CIV-3979): ${report.checked.length - held.length} pass, ${publisher.length} held for the publisher (live data stays, an email issue is filed), ${ryan.length} for Ryan.`,
      ...(publisher.length ? [`- Publisher: ${publisher.join(', ')}`] : []),
      ...(ryan.length ? [`- Ryan: ${ryan.join(', ')}`] : []),
      '',
    ] : []),
    ...section('Red', reds),
    ...section('Yellow (informational)', report.flags.filter(f => f.level === 'yellow')),
  ].join('\n');
}

export function formatGateSummary(report: GateReport, paths: { md: string; json: string }): string {
  const reds = report.flags.filter(f => f.level === 'red');
  const yellows = report.flags.filter(f => f.level === 'yellow');
  const lines = [
    `Release diff gate (${report.command}): ${report.checked.length} agencies checked, ${reds.filter(f => !f.allowed).length} red, ${reds.filter(f => f.allowed).length} red allowed, ${yellows.length} yellow.`,
    ...reds.map(f => `  RED${f.allowed ? ' (allowed)' : ''} ${f.slug}: ${f.flag} - ${f.message}`),
    ...yellows.map(f => `  yellow ${f.slug}: ${f.flag} - ${f.message}`),
    report.blocked.length ? `  Blocked: ${report.blocked.join(', ')}` : '  Nothing blocked.',
    `  Report: ${paths.md}`,
  ];
  return lines.join('\n');
}

/** Write tmp/release-diff/<runId>.md and .json; returns their paths. */
export function writeGateReport(report: GateReport, dir = resolve('tmp/release-diff')): { md: string; json: string } {
  mkdirSync(dir, { recursive: true });
  const safe = report.runId.replace(/[^a-zA-Z0-9._-]/g, '_');
  const md = resolve(dir, `${safe}.md`);
  const json = resolve(dir, `${safe}.json`);
  writeFileSync(md, `${formatGateMarkdown(report)}\n`);
  writeFileSync(json, `${JSON.stringify(report, null, 2)}\n`);
  return { md, json };
}

/** Run id for commands that are not tied to a release id. */
export function gateRunId(command: string, now = new Date()): string {
  return `${command}-${now.toISOString().replace(/[:.]/g, '-')}`;
}
