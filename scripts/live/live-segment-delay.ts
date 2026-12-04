/**
 * Local-only: "where vehicles lose time" and headway adherence for one route
 * of an archived agency (TTC by default), from archived vehicle positions (one
 * JSONL per UTC day, see Atlas-worktrees/_live-data) and a GTFS whose trip IDs
 * match the live feed (for the TTC, the "Surface Routes and Schedules for
 * BusTime" GTFS).
 *
 *   npx tsx scripts/live/live-segment-delay.ts [--agency ttc] --gtfs <dir> --archive <dir> --route 504 --out <file> [--days 7] [--obs-out <file>]
 *
 * --agency picks the timezone (config/agencies/<slug>.json), the service-day end and any agency-only places such as
 * the TTC's carhouses (shared/liveAgencyConfig.ts). Keep each agency's archive in its own folder.
 *
 * Schema v3 (the `v3` block) adds the dashboard analysis over the last --days service dates (default 7): adherence, stops with
 * the most delay, where delays start, and where and why bunching forms. See docs/operations/LIVE_ANALYSIS.md.
 *
 * Days the GTFS calendar doesn't cover are dropped, not guessed (with several --gtfs folders, a window date none covers is an error).
 * --gtfs takes one folder or a comma-separated list; each service date uses the feed that covers it (scripts/live/live-gtfs-feeds.ts).
 */
import { speedStretches, speedTraversals, stuckSpells, summarizeSpeed, type SpeedStretch, type SpeedTraversal, type StuckOpts } from '../../shared/liveSpeed.js';
import { readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'fs';
import { dirname, join } from 'path';
import { buildShape, haversineM, projectOntoShape, type Shape } from '../../shared/shapeProjection.js';
import {
  SEGMENT_DEFAULTS, TRIP_STOP_STATUS_LABELS, aggregateSegments, bandForHour, classifyTripStops, isTurnBack, standingStillExcess, detectHolds, headwayBandStat, headwayWindows, median, projectRun, segmentKey,
  segmentObservations, stopPassages,
  type HoldEvent, type Pattern, type TripPing, type TripStopStatus, type PositionSample, type ScheduledRunTimes, type SegmentObservation, type TimeBand,
} from '../../shared/segmentDelay.js';
import { adherenceReport, delayBuildup, stopDelayStats, tripStartLateness, DEPARTURE_OFFSET_M, MAX_STOP_DELAY_SEC, firstDepartures, stopDepartureDelays, type RunDelays, type RunStopDelay } from '../../shared/stopDelay.js';
import { gapCounter, gapRatioCounter } from '../../shared/liveCutoffs.js';
import { addGapCounts, BUNCHED_GAP_SEC, bunchingLinks, bunchingProfile, stopBunching, stopGapsRow, type GapWindow, type StopGapsRow } from '../../shared/bunching.js';
import { delayStatus } from '../../shared/liveDelayStatus.js';
import { onTimeWindow } from '../../shared/rules/live.js';
import { feedGaps, routeEmptyMinutes, MIN_SCHEDULED_TRIPS } from '../../shared/feedOutages.js';
import { dayHealth, delivered, goodDates, goodDayTotals, keepGoodDays, limitCounts, runTimeStat, snapshotsPerDate, weekSplit, MIN_HEALTHY_DAYS, type RunTimeRow } from '../../shared/routeMetrics.js';
import { stopsOffMainStretch, branchPatterns, mainStretchStops, regularPatterns, reliableStretch, stationOrLoop, RELIABLE_STOP_MIN_SHARE } from '../../shared/mainStretch.js';
import { PIECE_PARAMS } from '../../pipeline/pieceParams.js';
import { LIVE_DASHBOARD_UNCERTAIN_START } from '../../shared/liveDashboard.js';
import { loadLiveAgencyConfig } from './live-agency-config.js';
import { fillMissingDirections } from './live-trip-directions.js';
import { assertDistinctFeeds, canonicalShapeIds, describeFeeds, droppedDaysWarning, feedForDate, feedsOverlapping, prefixedId, readFeedCoverage, uncoveredDates } from './live-gtfs-feeds.js';
import { CALENDAR_DAY_FIELDS_SUNDAY_FIRST } from '../../shared/rules/days.js';
import { DAYTIME_PERIOD_KEYS } from '../../shared/rules/periods.js';
import { LIVE_MIN_SAMPLE, LIVE_WINDOW_DAYS, SAME_STOP_M, SHARED_SECTION_SHARE, STUCK_TIME } from '../../shared/rules/live.js';

const args: Record<string, string> = {};
process.argv.slice(2).forEach((a, i, all) => { if (a.startsWith('--')) args[a.slice(2)] = all[i + 1]; });
/** One or several timetable folders (--gtfs a,b): a window that spans a feed change uses each date's own feed (CIV-297). */
const FEED_ARG = String(args.gtfs ?? '').split(',').map(x => x.trim()).filter(Boolean);
const ARCHIVE = args.archive;
const ROUTE = args.route ?? '504';
const OUT = args.out;
const AGENCY = args.agency ?? 'ttc';
const LIVE = loadLiveAgencyConfig(AGENCY);
/** CIV-2222: the agency's own on-time window where it publishes one (TTC: 30 s early to 5 min late), else Atlas's. */
const WINDOW = onTimeWindow(AGENCY);
/** #1789: per service date, runs with no departure from their trip's first stop, rated at the first stop they served. */
const partwayByDate = new Map<string, { runs: number; far: number; rematched: number }>();
/** The trip starts given to runs that started partway: dropped again when the same trip on the same day is already rated. */
const partwayStarts = new Set<RunStopDelay>();
let partwayDuplicates = 0;
const TZ = LIVE.timeZone;
const DAYS = Number(args.days ?? LIVE_WINDOW_DAYS);
const OBS_OUT = args['obs-out'];
/** Optional: a folder to write the string-line data into, one file per service day (the last 3), <route>-<date>.json. */
const STRINGS_DIR = args['strings-dir'];
/** Optional: write each measured end-to-end trip time (for hand-checking). */
const RUNTIMES_OUT = args['runtimes-out'];
// CIV-2919: Speed. --speed-out is the private traversal file (start time and duration per stretch, no vehicle ids);
// --speed-summary-out is the figures built from it (summarizeSpeed), the only file a reader may use.
const SPEED_OUT = args['speed-out'];
const SPEED_SUMMARY_OUT = args['speed-summary-out'];
/** Trips whose headsign contains this text (any case) are another service under the same route number (e.g. replacement buses): left out and counted. Plain text, not a pattern. */
const EXCLUDE_HEADSIGN = args['exclude-headsign'] ? String(args['exclude-headsign']).toLowerCase() : null;
// A separate service that shares the route number (the 507M shuttle): its own trips carry the name in the headsign; its
// return trips do not, so they are known by starting, in the other direction, where its named trips end.
const SEPARATE_SERVICE = args['separate-service'] ? String(args['separate-service']).toLowerCase() : null;
// CIV-2033: the departure offset and the delay cap are History's and Live's alike (shared/stopDelay.ts).
const MAX_DELAY_SEC = MAX_STOP_DELAY_SEC;
/** A run whose median delay is this far off its own trip may be on a swapped trip number... */
const SWAP_OFF_SEC = 900;
/** ...when another scheduled trip on the same pattern fits within this many seconds at this share of stops. */
const SWAP_FIT_SEC = 180;
const SWAP_FIT_SHARE = 0.8;

function readCsv(path: string, keep?: (row: Record<string, string>) => boolean): Record<string, string>[] {
  const lines = readFileSync(path, 'utf8').split(/\r?\n/);
  const header = lines[0].replace(/^﻿/, '').split(',');
  const rows: Record<string, string>[] = [];
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i]) continue;
    // TTC and Kingston files quote some fields but never embed commas in them.
    const cells = lines[i].split(',').map(c => c.replace(/^"|"$/g, ''));
    const row: Record<string, string> = {};
    header.forEach((h, j) => { row[h] = cells[j] ?? ''; });
    if (!keep || keep(row)) rows.push(row);
  }
  return rows;
}
const gtfsSec = (s: string) => { const [h, m, x] = s.split(':').map(Number); return h * 3600 + m * 60 + x; };

// --- time helpers (the agency's timezone) ---
const partsFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: 'numeric', hourCycle: 'h23' });
const localCache = new Map<number, { date: string; hour: number }>();
function local(epochSec: number): { date: string; hour: number } {
  // Offsets are whole quarter hours, so local date/hour is constant within a UTC quarter hour.
  const key = Math.floor(epochSec / 900);
  const hit = localCache.get(key);
  if (hit) return hit;
  const v = localUncached(key * 900);
  localCache.set(key, v);
  return v;
}
function localUncached(epochSec: number): { date: string; hour: number } {
  const p = Object.fromEntries(partsFmt.formatToParts(new Date(epochSec * 1000)).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
}
const hourOf = (t: number) => local(t).hour;
/** Epoch of GTFS "noon minus 12h" for a local service date. */
function serviceDayStart(date: string): number {
  const noonUtc = Date.parse(`${date}T12:00:00Z`) / 1000;
  const h = local(noonUtc).hour; // local hour at 12:00Z, e.g. 8 in EDT
  return noonUtc + (12 - h) * 3600 - 12 * 3600;
}
const prevDate = (d: string) => new Date(Date.parse(`${d}T12:00:00Z`) - 86400_000).toISOString().slice(0, 10);

// --- static GTFS ---
// With one folder this is exactly the single timetable. With several, each feed's trip, service and shape ids are
// prefixed with its key (the TTC reuses service ids 1-4 in every feed), the stops are merged (the newest feed wins), and
// each service date is looked up in the one feed that covers it (feedForDate).
const ALL_FEEDS = FEED_ARG.map(d => readFeedCoverage(d, readCsv)).sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
assertDistinctFeeds(ALL_FEEDS);
/** Given several folders, a date no feed covers is an error (one folder keeps the old behaviour: such days are dropped). */
const STRICT = ALL_FEEDS.length > 1;
// Only the feeds that overlap the analysis window are used, so a window inside one feed is analysed exactly as with that
// feed alone. The window is the last --days archive dates (by file name).
const archiveDates = readdirSync(ARCHIVE).filter(f => f.startsWith(`${ROUTE}-`) && f.endsWith('.jsonl')).map(f => f.slice(ROUTE.length + 1, -6)).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
const FEEDS = STRICT && archiveDates.length ? feedsOverlapping(ALL_FEEDS, archiveDates.slice(-DAYS)[0], archiveDates[archiveDates.length - 1]) : ALL_FEEDS;
if (!FEEDS.length) { console.error('live-segment-delay: --gtfs needs a timetable folder (or a comma-separated list of them)'); process.exit(2); }
/** The newest feed's folder: what the agency summary reads its route names from. */
const GTFS = FEEDS[FEEDS.length - 1].dir;
const MULTI = FEEDS.length > 1;
const stopTimesFileOf = (dir: string) => (existsSync(join(dir, `${ROUTE}-stop_times.txt`)) ? join(dir, `${ROUTE}-stop_times.txt`) : join(dir, 'stop_times.txt'));
const allRouteTrips: Record<string, string>[] = [];
const excludedTripIds = new Set<string>();
for (const feed of FEEDS) {
  const pre = (id: string) => prefixedId(FEEDS, feed, id);
  let feedTrips = readCsv(join(feed.dir, 'trips.txt'), r => r.route_id === ROUTE);
  // A timetable without direction_id (Kingston): the pipeline's own direction fill, so directions match the map.
  if (feedTrips.some(t => (t.direction_id ?? '').trim() === '')) {
    const ids = new Set(feedTrips.map(t => t.trip_id));
    const fill = fillMissingDirections(feedTrips, readCsv(stopTimesFileOf(feed.dir), r => ids.has(r.trip_id)) as { trip_id: string; stop_id: string; stop_sequence: string }[], readCsv(join(feed.dir, 'stops.txt')) as { stop_id: string }[]);
    feedTrips = fill.trips;
    console.log(`directions: no direction_id in ${feed.dir}; ${fill.inferred ? 'read from stop order' : fill.synthesized ? 'guessed from shapes and headsigns' : 'left as given'} (pipeline synthesizeMissingDirections)`);
  }
  for (const t of feedTrips) if (EXCLUDE_HEADSIGN != null && (t.trip_headsign ?? '').toLowerCase().includes(EXCLUDE_HEADSIGN)) excludedTripIds.add(pre(t.trip_id));
  if (SEPARATE_SERVICE != null) {
    const named = feedTrips.filter(t => (t.trip_headsign ?? '').toLowerCase().split(/\s+/).includes(SEPARATE_SERVICE));
    const namedIds = new Set(named.map(t => t.trip_id));
    const routeTripIds = new Set(feedTrips.map(t => t.trip_id));
    const ends = readCsv(stopTimesFileOf(feed.dir), r => routeTripIds.has(r.trip_id));
    const byTrip = new Map<string, { seq: number; stopId: string }[]>();
    for (const r of ends) { const l = byTrip.get(r.trip_id) ?? []; l.push({ seq: Number(r.stop_sequence), stopId: r.stop_id }); byTrip.set(r.trip_id, l); }
    const first = (id: string) => { const l = byTrip.get(id) ?? []; return l.reduce((a, b) => (b.seq < a.seq ? b : a), l[0])?.stopId; };
    const last = (id: string) => { const l = byTrip.get(id) ?? []; return l.reduce((a, b) => (b.seq > a.seq ? b : a), l[0])?.stopId; };
    const turnBack = new Set(named.map(t => `${1 - Number(t.direction_id)}|${last(t.trip_id)}`));
    for (const t of feedTrips) if (namedIds.has(t.trip_id) || turnBack.has(`${t.direction_id}|${first(t.trip_id)}`)) excludedTripIds.add(pre(t.trip_id));
  }
  for (const t of feedTrips) allRouteTrips.push(MULTI ? { ...t, trip_id: pre(t.trip_id), service_id: pre(t.service_id), shape_id: pre(t.shape_id), _feed: feed.key, _raw: t.trip_id, _rawShape: t.shape_id } : t);
}
const trips = allRouteTrips.filter(t => !excludedTripIds.has(t.trip_id));
const tripById = new Map(trips.map(t => [t.trip_id, t]));
/** A trip's id as the live position feed knows it (feed prefixes are internal). */
const rawTripIdOf = (t: Record<string, string>) => t._raw ?? t.trip_id;
const rawTripId_ = (prefixed: string) => { const t = tripById.get(prefixed); return t ? rawTripIdOf(t) : prefixed; };
const timesByTrip = new Map<string, { stopId: string; seq: number; arr: number; dep: number; tp: boolean }[]>();
const stopsById = new Map<string, Record<string, string>>();
for (const feed of FEEDS) {
  const pre = (id: string) => prefixedId(FEEDS, feed, id);
  for (const st of readCsv(stopTimesFileOf(feed.dir), r => tripById.has(pre(r.trip_id)))) {
    const list = timesByTrip.get(pre(st.trip_id)) ?? [];
    list.push({ stopId: st.stop_id, seq: Number(st.stop_sequence), arr: gtfsSec(st.arrival_time), dep: gtfsSec(st.departure_time), tp: st.timepoint === '1' });
    timesByTrip.set(pre(st.trip_id), list);
  }
  for (const s of readCsv(join(feed.dir, 'stops.txt'))) stopsById.set(s.stop_id, s); // newest feed last, so it wins
}
for (const l of timesByTrip.values()) l.sort((a, b) => a.seq - b.seq);

const shapeIds = new Set(trips.map(t => t.shape_id));
const shapePts = new Map<string, { seq: number; lon: number; lat: number }[]>();
for (const feed of FEEDS) {
  const pre = (id: string) => prefixedId(FEEDS, feed, id);
  for (const r of readCsv(join(feed.dir, 'shapes.txt'), r => shapeIds.has(pre(r.shape_id)))) {
    const l = shapePts.get(pre(r.shape_id)) ?? [];
    l.push({ seq: Number(r.shape_pt_sequence), lon: Number(r.shape_pt_lon), lat: Number(r.shape_pt_lat) });
    shapePts.set(pre(r.shape_id), l);
  }
}
// Several feeds give the same physical pattern a different shape id in each: a pattern in several feeds counts as one (see canonicalShapeIds).
/** A shape's id as the timetable names it (feed prefixes are internal). */
const rawShapeIds = new Map(trips.map(t => [t.shape_id, t._rawShape ?? t.shape_id]));
const rawShapeIdOf = (id: string) => rawShapeIds.get(id) ?? id;
if (MULTI) {
  // A pattern whose stops change at a feed change (a stop added or removed) is two patterns here, one per feed: see
  // PATTERN_MERGE_REQUIRES_SAME_STOPS in live-gtfs-feeds.ts.
  const remap = canonicalShapeIds(trips.map(t => ({ feed: t._feed, shapeId: t.shape_id, direction: t.direction_id, stops: (timesByTrip.get(t.trip_id) ?? []).map(x => x.stopId) })), FEEDS.map(f => f.key));
  for (const t of trips) t.shape_id = remap.get(t.shape_id) ?? t.shape_id;
}
const tripsPerShape = new Map<string, number>();
if (MULTI) {
  // How many trips run a pattern is judged against one timetable's worth: the most any single feed runs it, so that adding
  // a feed does not double every count (the thresholds below, such as 50 trips, are for one feed).
  const perFeed = new Map<string, number>(); // `${feed}|${shape}`
  for (const t of trips) perFeed.set(`${t._feed}|${t.shape_id}`, (perFeed.get(`${t._feed}|${t.shape_id}`) ?? 0) + 1);
  for (const [k, n] of perFeed) { const shape = k.slice(k.indexOf('|') + 1); tripsPerShape.set(shape, Math.max(tripsPerShape.get(shape) ?? 0, n)); }
} else {
  for (const t of trips) tripsPerShape.set(t.shape_id, (tripsPerShape.get(t.shape_id) ?? 0) + 1);
}

const patterns = new Map<string, Pattern>();
function patternFor(shapeId: string): Pattern | null {
  if (patterns.has(shapeId)) return patterns.get(shapeId)!;
  const pts = shapePts.get(shapeId);
  const trip = trips.find(t => t.shape_id === shapeId);
  if (!pts || !trip) return null;
  pts.sort((a, b) => a.seq - b.seq);
  const shape: Shape = buildShape(pts.map(p => [p.lon, p.lat]), 10);
  const stops: Pattern['stops'] = [];
  let last = -1;
  for (const st of timesByTrip.get(trip.trip_id) ?? []) {
    const s = stopsById.get(st.stopId);
    if (!s) continue;
    const p = projectOntoShape(shape, Number(s.stop_lat), Number(s.stop_lon));
    if (!p || p.along < last) continue;
    stops.push({ stopId: st.stopId, along: p.along });
    last = p.along;
  }
  const pattern = { id: shapeId, directionId: Number(trip.direction_id), shape, stops };
  patterns.set(shapeId, pattern);
  return pattern;
}

// Direction labels from headsigns. TTC: the most common first word per direction plus "bound" ("East - 504A King
// towards ..." gives "Eastbound"); a few short turns are signed the other way. Other agencies: the most common headsign.
const directionLabels: Record<string, string> = {};
{
  const words = new Map<string, Map<string, number>>();
  const firstWord = LIVE.directionLabels === 'headsignFirstWordBound';
  for (const t of trips) {
    const m = words.get(t.direction_id) ?? new Map<string, number>();
    const w = firstWord ? t.trip_headsign.split(' ')[0] : (t.trip_headsign ?? '').trim();
    m.set(w, (m.get(w) ?? 0) + 1);
    words.set(t.direction_id, m);
  }
  for (const [dir, m] of words) { const top = [...m].sort((a, b) => b[1] - a[1])[0][0]; directionLabels[dir] = firstWord ? `${top}bound` : `To ${top}`; }
}

// --- calendar ---
// Each row remembers its feed. A date is looked up only in the feed that covers it, with that feed's service ids.
const calendar: Record<string, string>[] = [];
const calDates: Record<string, string>[] = [];
for (const feed of FEEDS) {
  // calendar.txt is optional in GTFS (Kingston has only calendar_dates.txt).
  for (const c of existsSync(join(feed.dir, 'calendar.txt')) ? readCsv(join(feed.dir, 'calendar.txt')) : []) calendar.push({ ...c, service_id: prefixedId(FEEDS, feed, c.service_id), _feed: feed.key });
  for (const c of existsSync(join(feed.dir, 'calendar_dates.txt')) ? readCsv(join(feed.dir, 'calendar_dates.txt')) : []) calDates.push({ ...c, service_id: prefixedId(FEEDS, feed, c.service_id), _feed: feed.key });
}
const routeServices = new Set(trips.map(t => t.service_id));
function activeServices(date: string): string[] | null {
  const ymd = date.replace(/-/g, '');
  const feed = MULTI ? feedForDate(FEEDS, date) : null;
  if (MULTI && !feed) return null;
  const cal = feed ? calendar.filter(c => c._feed === feed.key) : calendar;
  const exceptions = feed ? calDates.filter(c => c._feed === feed.key) : calDates;
  // Covered by a calendar row spanning the date, or by service added on it (the same rule as readFeedCoverage).
  if (!cal.some(c => c.start_date <= ymd && c.end_date >= ymd) && !exceptions.some(c => c.date === ymd && c.exception_type === '1')) return null;
  const dow = CALENDAR_DAY_FIELDS_SUNDAY_FIRST[new Date(`${date}T12:00:00Z`).getUTCDay()];
  const on = new Set(cal.filter(c => c.start_date <= ymd && c.end_date >= ymd && c[dow] === '1').map(c => c.service_id));
  for (const cd of exceptions) {
    if (cd.date !== ymd) continue;
    if (cd.exception_type === '1') on.add(cd.service_id);
    if (cd.exception_type === '2') on.delete(cd.service_id);
  }
  return [...on].filter(s => routeServices.has(s)).sort();
}

// --- timetable A->B running time per band, per service set ---
const scheduled: ScheduledRunTimes = new Map();
function scheduleKey(services: string[]): string {
  const key = services.join('+');
  if (scheduled.has(key)) return key;
  const raw = new Map<string, Map<TimeBand, number[]>>();
  for (const t of trips) {
    if (!services.includes(t.service_id)) continue;
    const times = timesByTrip.get(t.trip_id) ?? [];
    for (let i = 0; i < times.length - 1; i++) {
      const k = segmentKey(times[i].stopId, times[i + 1].stopId);
      const band = bandForHour(Math.floor(times[i].dep / 3600));
      const m = raw.get(k) ?? new Map<TimeBand, number[]>();
      const l = m.get(band) ?? [];
      l.push(times[i + 1].arr - times[i].dep);
      m.set(band, l);
      raw.set(k, m);
    }
  }
  scheduled.set(key, new Map([...raw].map(([k, m]) => [k, new Map([...m].map(([b, l]) => [b, median(l)!]))])));
  return key;
}

// --- archived positions ---
const files = readdirSync(ARCHIVE).filter(f => f.startsWith(`${ROUTE}-`) && f.endsWith('.jsonl')).sort();
const runs = new Map<string, PositionSample[]>();
const snapshotTimes: number[] = [];
const snapshotQuality: { ts: number; vehicles: number; newest: number }[] = [];
for (const f of files) {
  for (const line of readFileSync(join(ARCHIVE, f), 'utf8').split('\n')) {
    if (!line) continue;
    const snap = JSON.parse(line) as { ts: number; v: [string, string, number, number, number | null][] };
    snapshotTimes.push(snap.ts);
    snapshotQuality.push({ ts: snap.ts, vehicles: snap.v.length, newest: snap.v.reduce((m, v) => Math.max(m, v[4] ?? 0), 0) });
    for (const [id, tripId, lat, lon, t] of snap.v) {
      const k = `${id}|${tripId}`;
      const l = runs.get(k) ?? [];
      l.push({ t: t ?? snap.ts, lat, lon });
      runs.set(k, l);
    }
  }
}
snapshotTimes.sort((a, b) => a - b);
/**
 * Snapshots the archive holds, with data, across EVERY route file: the feed's own snapshot times. A route file written
 * by the older fetcher has an empty line for each snapshot the route had no vehicles in; one written by `--routes all`
 * leaves them out. So a route's own lines say when it had vehicles, not when the feed was recorded, and a quiet
 * spell (overnight, or a late start) must not read as an outage: gaps are looked for in the feed's times.
 * With one route in the folder these are that route's own times.
 */
const feedTimes = new Set<number>();
for (const f of readdirSync(ARCHIVE).filter(x => x.endsWith('.jsonl') && !x.startsWith('.'))) {
  for (const line of readFileSync(join(ARCHIVE, f), 'utf8').split('\n')) {
    if (!line) continue;
    const m = /^\{"ts":(\d+),"v":(\[\]|\[)/.exec(line);
    const snap = m ? null : (JSON.parse(line) as { ts: number; v: unknown[] });
    const ts = m ? Number(m[1]) : snap!.ts, hasData = m ? m[2] !== '[]' : snap!.v.length > 0;
    if (hasData) feedTimes.add(ts);
  }
}
const feedSorted = [...feedTimes].sort((a, b) => a - b);
const outages = feedGaps(feedSorted);

// Local dates fully inside the archive and the GTFS calendar.
const firstLocal = local(snapshotTimes[0] + 3 * 3600).date; // skip the partial first local day
const lastLocal = local(snapshotTimes[snapshotTimes.length - 1]).date;
const dateOk = new Map<string, string | null>();
function scheduleKeyForDate(date: string): string | null {
  if (!dateOk.has(date)) {
    const services = date >= firstLocal && date <= lastLocal ? activeServices(date) : null;
    dateOk.set(date, services && services.length ? scheduleKey(services) : null);
  }
  return dateOk.get(date)!;
}

/** GTFS service date: trips after midnight (before the agency's service-day end, 4 a.m. for the TTC) belong to the previous day. */
const serviceDateOf = (t: number) => { const l = local(t); return l.hour < LIVE.serviceDayEndHour ? prevDate(l.date) : l.date; };
/**
 * #1858: a run's service date comes from its own trip, not the clock alone. A trip timetabled before the service-day
 * end (the TTC's first 501/504 cars at 03:51) belongs to the day it starts, so a car out before 4 a.m. on it was put on
 * the previous day and read 24 h late. Of the clock's local date and the day before, take the one that puts the trip's
 * scheduled start nearest the run's first report.
 */
function runServiceDate(t: number, tripId: string): string {
  const startSec = timesByTrip.get(tripId)?.[0]?.dep;
  if (startSec == null) return serviceDateOf(t);
  const today = local(t).date;
  const off = (d: string) => Math.abs(serviceDayStart(d) + startSec - t);
  return off(today) <= off(prevDate(today)) ? today : prevDate(today);
}

let runsTotal = 0, runsMatched = 0, runsUnmatched = 0, runsExcluded = 0;
const observations: SegmentObservation[] = [];
// Passages by stop+direction, for headways.
const passagesAt = new Map<string, { tripId: string; t: number; date: string }[]>();
const holds: (HoldEvent & { directionId: number })[] = [];
const runDelays: RunDelays[] = [];
let delaysExcluded = 0;
/** Runs (a vehicle on a trip number) the analysis does not use, with why, and the ones it does, by service date. */
const leftOutRuns: { date: string; reason: 'excluded' | 'no_timetable_trip' }[] = [];
const keptRuns: string[] = [];
/** Every run's service date, to check that the timetable feeds cover the window. */
const allRunDates = new Set<string>();
/** End-to-end trip time per run: first-stop departure to last-stop arrival, against the timetable's. */
const runTimes: { date: string; directionId: number; startHour: number; schedSec: number; actualSec: number; tripId: string; patternId: string }[] = [];
/** Per run: when it left each stop (25 m past) and reached each stop, and the timetable's times there, for run time over the main stretch. */
const stretchRuns: { date: string; directionId: number; patternId: string; dep: Map<string, number>; arr: Map<string, number>; sched: Map<string, { dep: number; arr: number }>; base: number }[] = [];
/** One entry per scheduled trip: did a vehicle run it, was it not seen, or can't we tell (data gap)? */
const tripOutcomes: { date: string; directionId: number; /** Local hour the trip is scheduled to start (its time of day, CIV-1459). */ startHour: number; outcome: 'seen' | 'not_seen' | 'unknown' }[] = [];
let runsWithDelays = 0;
const swapLog: { date: string; outcome: 'reassigned' | 'dropped' }[] = [];
const shortTurnEvents: { stopId: string; directionId: number; date: string }[] = [];
// Per vehicle: its runs in time order (for turn-backs); per trip: when it was seen.
const speedStretchesByPattern = new Map<string, SpeedStretch[]>();
const speedRuns: SpeedTraversal[] = [];
// CIV-4075: compare draft stuck-time thresholds on one route (local only; the figure stays off behind STUCK_TIME).
const STUCK_OPTIONS_OUT = args['stuck-options-out'];
const STUCK_DRAFT_OPTIONS: StuckOpts[] = args['stuck-grid']
  ? JSON.parse(readFileSync(args['stuck-grid'], 'utf8'))
  : [
  { stillM: STUCK_TIME.stillM, minSec: STUCK_TIME.minSec, nearStopM: STUCK_TIME.nearStopM, weekends: false },
  { stillM: 25, minSec: 60, nearStopM: 40, weekends: false },
  { stillM: 50, minSec: 180, nearStopM: 100, weekends: false },
];
const stuckRuns: { date: string; t: number; dir: number; byOption: { along: number; sec: number; t: number }[][]; stops: Pattern['stops'] }[] = [];
const sampleGaps: number[] = [];
const vehicleRuns = new Map<string, { tripId: string; first: PositionSample; last: PositionSample; samples: PositionSample[] }[]>();
const tripPings = new Map<string, TripPing[]>(); // per trip number: reports, with position along its route
const unlistedRuns: [number, number][] = []; // when cars on trip numbers missing from the timetable were running
const tripOffRoute = new Map<string, [number, number, number][]>(); // [start, end, pings]
// Carhouses (the TTC's streetcar carhouses; none for other agencies): cars entering or leaving service stand still nearby.
const CARHOUSES = LIVE.carhouses;
const nearCarhouse = (lat: number, lon: number) => CARHOUSES.some(([a, b]) => haversineM(lat, lon, a, b) <= 400);
// Places where off-shape positions are terminal-loop or yard geometry, not diversions (carhouses, the TTC's Dufferin Gate loop).
const NOT_DIVERSIONS = LIVE.notDiversions;
const notDiversion = (lat: number, lon: number) => NOT_DIVERSIONS.some(([a, b]) => haversineM(lat, lon, a, b) <= 400);
for (const [key, samples] of runs) {
  const rawTripId = key.split('|')[1];
  samples.sort((a, b) => a.t - b.t);
  const dedup = samples.filter((s, i) => i === 0 || s.t !== samples[i - 1].t);
  let start = 0;
  for (let i = 1; i <= dedup.length; i++) {
    if (i < dedup.length && dedup[i].t - dedup[i - 1].t <= 600) continue;
    const run = dedup.slice(start, i);
    start = i;
    runsTotal++;
    const clockDate = serviceDateOf(run[0].t);
    // The position feed's trip number belongs to the timetable in force on the run's service date.
    const tripId = prefixedId(FEEDS, feedForDate(FEEDS, clockDate), rawTripId);
    const runDate = runServiceDate(run[0].t, tripId);
    allRunDates.add(runDate);
    if (excludedTripIds.has(tripId)) leftOutRuns.push({ date: runDate, reason: 'excluded' });
    else if (!tripById.has(tripId)) leftOutRuns.push({ date: runDate, reason: 'no_timetable_trip' });
    else keptRuns.push(runDate);
    // Any ping (even a single one) counts as the trip being seen.
    const vehicleId = key.split('|')[0];
    const vr = vehicleRuns.get(vehicleId) ?? [];
    vr.push({ tripId, first: run[0], last: run[run.length - 1], samples: run });
    vehicleRuns.set(vehicleId, vr);
    const trip = tripById.get(tripId);
    // #1859: runs of trips left out on purpose (e.g. --exclude-headsign replacement buses) are counted apart from runs with no timetable trip.
    if (!trip) { if (excludedTripIds.has(tripId)) runsExcluded++; else runsUnmatched++; unlistedRuns.push([run[0].t, run[run.length - 1].t]); continue; }
    const pattern = patternFor(trip.shape_id);
    const projected = pattern ? projectRun(run, pattern) : [];
    const tp = tripPings.get(tripId) ?? [];
    run.forEach((smp, idx) => {
      const pr = projected[idx];
      tp.push({ t: smp.t, along: pr && pr.perpM <= SEGMENT_DEFAULTS.maxPerpM ? pr.along : null });
    });
    tripPings.set(tripId, tp);
    if (!pattern || run.length < 2) continue;
    runsMatched++;
    // Off-route stretches (detours), for labelling untimed stops.
    const off = tripOffRoute.get(tripId) ?? [];
    // Consecutive off-shape pings only (no merging strays minutes apart), and not
    // within 300 m of either end, where terminal loops don't follow the drawn shape.
    let prevOff = false;
    for (const [idx, p] of projected.entries()) {
      const isOff = p.perpM > SEGMENT_DEFAULTS.maxPerpM && p.along > 300 && p.along < pattern.shape.total - 300
        && !notDiversion(run[idx].lat, run[idx].lon);
      if (isOff) {
        const lastOff = off[off.length - 1];
        if (prevOff && lastOff) { lastOff[1] = p.t; lastOff[2]++; } else off.push([p.t, p.t, 1]);
      }
      prevOff = isOff;
    }
    tripOffRoute.set(tripId, off);
    const times = timesByTrip.get(tripId) ?? [];
    for (const h of detectHolds(projected, pattern)) {
      if (!times.length) continue;
      const stop = stopsById.get(h.stopId);
      const base = serviceDayStart(runDate);
      const st = times.find(x => x.stopId === h.stopId);
      const excess = standingStillExcess({
        start: h.start, end: h.end, runFirst: run[0].t, runLast: run[run.length - 1].t,
        stopIndex: pattern.stops.findIndex(x => x.stopId === h.stopId), patternStops: pattern.stops.length,
        nearCarhouse: !!stop && nearCarhouse(Number(stop.stop_lat), Number(stop.stop_lon)),
        scheduledStart: base + times[0].dep, scheduledEnd: base + times[times.length - 1].arr,
        scheduledDwellSec: st ? st.dep - st.arr : 0,
      });
      if (excess != null) holds.push({ ...h, end: h.start + excess, directionId: pattern.directionId });
    }
    const legs = stopPassages(projected, pattern);
    if (SPEED_OUT || SPEED_SUMMARY_OUT) {
      let stretches = speedStretchesByPattern.get(pattern.id);
      if (!stretches) { stretches = speedStretches(pattern, DEPARTURE_OFFSET_M); speedStretchesByPattern.set(pattern.id, stretches); }
      speedRuns.push(...speedTraversals(projected, pattern, stretches, runDate, DEPARTURE_OFFSET_M));
    }
    if (STUCK_OPTIONS_OUT) {
      for (let k = 1; k < run.length; k++) sampleGaps.push(run[k].t - run[k - 1].t);
      stuckRuns.push({
        date: runDate, t: run[0].t, dir: pattern.directionId,
        byOption: STUCK_DRAFT_OPTIONS.map(o => stuckSpells(projected, pattern, o).map(s => ({ along: Math.round(s.along), sec: Math.round(s.end - s.start), t: s.start }))),
        stops: pattern.stops,
      });
    }
    // v3: delay at each stop = when the car LEFT it (25 m past) minus the timetable's departure for this trip there.
    // Terminal "passes" are layover arrivals, so the arrival moment would fake early cars.
    const deps = stopPassages(projected, pattern, SEGMENT_DEFAULTS, DEPARTURE_OFFSET_M).flat();
    const firstDeparture = deps[0];
    if (firstDeparture && times.length) {
      const svcDate = runDate;
      const base = serviceDayStart(svcDate);
      const observed = firstDepartures(deps);
      // CIV-2033: the same delay-at-a-stop the Live vehicle card uses (shared/stopDelay.ts).
      const delaysFor = (tid: string) => stopDepartureDelays(observed, timesByTrip.get(tid) ?? [], base);
      let assigned = tripId;
      let rows = delaysFor(tripId);
      const startedPartway = rows.length > 0 && !rows.some(r => r.tripStart);
      const med = median(rows.map(r => r.delaySec));
      if (rows.length >= 5 && med != null && Math.abs(med) >= SWAP_OFF_SEC) {
        // 15+ min off its own trip: is it really another scheduled trip on the same pattern (a swapped trip number)?
        const services = activeServices(svcDate) ?? [];
        let best: { id: string; share: number } | null = null;
        // #1789: a run that started partway may be running another pattern in the same direction (a short turn), so it
        // is matched against every trip in its direction, not only those on its own shape.
        for (const c of trips) {
          if (c.trip_id === tripId || !services.includes(c.service_id)) continue;
          if (startedPartway ? c.direction_id !== trip.direction_id : c.shape_id !== trip.shape_id) continue;
          const cr = delaysFor(c.trip_id);
          if (cr.length < 5) continue;
          const share = cr.filter(r => Math.abs(r.delaySec) <= SWAP_FIT_SEC).length / cr.length;
          if (share >= SWAP_FIT_SHARE && (!best || share > best.share)) best = { id: c.trip_id, share };
        }
        if (best) { assigned = best.id; rows = delaysFor(best.id); swapLog.push({ date: svcDate, outcome: 'reassigned' }); }
        else { rows = []; swapLog.push({ date: svcDate, outcome: 'dropped' }); }
      }
      runsWithDelays++;
      // #1789 (CIV-2907): a run seen first partway along its trip (a short turn re-entering service, or no position at the
      // terminal) has no departure from the end of the line. Ryan: "if it doesn't stop at all stops and we mark it as missing
      // or not on time when it actually is but ran a different service pattern ... that is an issue on our end". It is rated
      // at the first stop it served, against the timetable of the trip it was matched to.
      if (rows.length && startedPartway) {
        const c = partwayByDate.get(svcDate) ?? { runs: 0, far: 0, rematched: 0 };
        c.runs++;
        if (assigned !== tripId) c.rematched++;
        const first = rows.reduce((a, b) => (b.p.t < a.p.t ? b : a));
        const tt = timesByTrip.get(assigned) ?? [];
        if (tt.findIndex(st => st.stopId === first.p.stopId) >= 3) c.far++;
        partwayByDate.set(svcDate, c);
        // Matched to a trip that starts where it was first seen: that stop is already its trip start.
        if (!rows.some(r => r.tripStart)) first.tripStart = true;
      }
      if (rows.length) {
        const tt = timesByTrip.get(assigned) ?? [];
        const firstSt = pattern.stops[0], lastSt = pattern.stops[pattern.stops.length - 1];
        const dep0 = deps.find(p => p.stopId === firstSt?.stopId);
        const arrN = legs.flat().find(p => p.stopId === lastSt?.stopId);
        if (dep0 && arrN && tt.length > 1 && tt[0].stopId === firstSt.stopId && tt[tt.length - 1].stopId === lastSt.stopId) {
          const schedSec = tt[tt.length - 1].arr - tt[0].dep;
          const actualSec = arrN.t - dep0.t;
          if (schedSec > 0 && actualSec > 0 && Math.abs(actualSec - schedSec) <= 3600) runTimes.push({ date: svcDate, directionId: pattern.directionId, startHour: Math.floor(tt[0].dep / 3600), schedSec, actualSec, tripId: assigned, patternId: pattern.id });
        }
        const dep = new Map<string, number>(), arr = new Map<string, number>(), sched = new Map<string, { dep: number; arr: number }>();
        for (const p of observed) dep.set(p.stopId, p.t);
        for (const p of legs.flat()) if (!arr.has(p.stopId)) arr.set(p.stopId, p.t);
        for (const st of tt) if (!sched.has(st.stopId)) sched.set(st.stopId, { dep: st.dep, arr: st.arr });
        stretchRuns.push({ date: svcDate, directionId: pattern.directionId, patternId: pattern.id, dep, arr, sched, base });
      }
      const stopsOut: RunStopDelay[] = [];
      for (const r of rows) {
        if (Math.abs(r.delaySec) > MAX_DELAY_SEC) { delaysExcluded++; continue; }
        const row: RunStopDelay = { stopId: r.p.stopId, t: r.p.t, hour: hourOf(r.p.t), delaySec: r.delaySec, timepoint: r.timepoint, tripStart: r.tripStart };
        if (startedPartway && r.tripStart && r.p.stopId !== (timesByTrip.get(assigned) ?? [])[0]?.stopId) partwayStarts.add(row);
        stopsOut.push(row);
      }
      if (stopsOut.length) runDelays.push({ date: svcDate, directionId: pattern.directionId, tripId: assigned, stops: stopsOut });
    }
    for (const o of segmentObservations(legs, pattern, '')) observations.push({ ...o, date: serviceDateOf(o.departT) });
    for (const leg of legs) for (const p of leg) {
      const k = `${p.stopId}|${pattern.directionId}`;
      const l = passagesAt.get(k) ?? [];
      l.push({ tripId, t: p.t, date: runDate });
      passagesAt.set(k, l);
    }
  }
}

// #1789: one trip start per trip per day. A piece of a trip seen again after a break, or a second car on the same trip
// number, is not a run of its own: its partway start is dropped when that trip already has a start, or an earlier one.
{
  const byTrip = new Map<string, RunStopDelay[]>();
  for (const r of runDelays) for (const x of r.stops) if (x.tripStart) {
    const k = `${r.date}|${r.tripId}`;
    (byTrip.get(k) ?? byTrip.set(k, []).get(k)!).push(x);
  }
  for (const starts of byTrip.values()) {
    if (starts.length < 2) continue;
    const own = starts.filter(x => !partwayStarts.has(x));
    const keep = own.length ? null : starts.reduce((a, b) => (b.t < a.t ? b : a));
    for (const x of starts) if (partwayStarts.has(x) && x !== keep) { x.tripStart = false; partwayDuplicates++; }
  }
}

const stats = aggregateSegments(observations, scheduled, scheduleKeyForDate, hourOf);

// --- headway adherence per stop, per (service date, band) window ---
// Several timetables: every service date of the window needs one. A date none covers stops the run, naming it, rather than
// being dropped or given to a timetable that does not cover it.
if (STRICT) {
  const wanted = [...allRunDates].filter(d => d >= firstLocal && d <= lastLocal).sort().slice(-DAYS);
  const missing = [...new Set([...uncoveredDates(FEEDS, wanted), ...wanted.filter(d => activeServices(d) === null)])].sort();
  if (missing.length) {
    console.error(`live-segment-delay: no timetable covers ${missing.join(', ')}. The feeds given cover: ${describeFeeds(FEEDS)}. Add the feed whose calendar includes those dates to --gtfs.`);
    process.exit(1);
  }
  console.log(`timetables: ${describeFeeds(FEEDS)}`);
}
// One timetable: days it does not cover are still left out, as always, but never quietly.
if (!STRICT) {
  const dropped = [...allRunDates].filter(d => d >= firstLocal && d <= lastLocal && activeServices(d) === null);
  const warning = droppedDaysWarning(dropped, describeFeeds(FEEDS));
  if (warning) console.error(warning);
}

const scheduledAt = new Map<string, { tripId: string; t: number }[]>(); // `${svcDate}|${stop}|${dir}`
const dates = [...new Set(observations.map(o => o.date))].filter(d => scheduleKeyForDate(d)).sort();
for (const svcDate of dates) {
  const services = activeServices(svcDate)!;
  const base = serviceDayStart(svcDate);
  for (const t of trips) {
    if (!services.includes(t.service_id)) continue;
    for (const st of timesByTrip.get(t.trip_id) ?? []) {
      const k = `${svcDate}|${st.stopId}|${t.direction_id}`;
      const l = scheduledAt.get(k) ?? [];
      l.push({ tripId: t.trip_id, t: base + st.dep });
      scheduledAt.set(k, l);
    }
  }
}
type Win = { date: string; actualGaps: number[]; scheduledGaps: number[]; actualAt?: number[] };
const headwayByStop = new Map<string, Map<TimeBand | 'all', Win[]>>();
const headwayByStopHour = new Map<string, Map<number, Win[]>>();
let windowsTotal = 0, windowsKept = 0;
for (const [k, sched] of scheduledAt) {
  const [date, stopId, dir] = k.split('|');
  // Only passes by trips this stop's timetable has for that service day; other
  // vehicles (yard moves, the next day's first trips) would fill real gaps.
  const scheduledIds = new Set(sched.map(s => s.tripId));
  const obs = (passagesAt.get(`${stopId}|${dir}`) ?? []).filter(p => scheduledIds.has(p.tripId) && p.date === date);
  const byTrip = new Map(obs.map(p => [p.tripId, p.t]));
  const byBand = new Map<TimeBand, { tripId: string; t: number }[]>();
  for (const s of sched) { const b = bandForHour(hourOf(s.t)); const l = byBand.get(b) ?? []; l.push(s); byBand.set(b, l); }
  for (const [band, bandSched] of byBand) {
    windowsTotal++;
    const wins = headwayWindows(bandSched, byTrip, obs.map(p => p.t));
    if (!wins.length) continue;
    windowsKept++;
    const m = headwayByStop.get(`${stopId}|${dir}`) ?? new Map();
    for (const b of [band, 'all'] as const) {
      const l = m.get(b) ?? [];
      for (const w of wins) l.push({ date, ...w });
      m.set(b, l);
    }
    headwayByStop.set(`${stopId}|${dir}`, m);
  }
  // The same windows by hour of day, for the planner's by-hour chart.
  const byHour = new Map<number, { tripId: string; t: number }[]>();
  for (const x of sched) { const h = hourOf(x.t) % 24; const l = byHour.get(h) ?? []; l.push(x); byHour.set(h, l); }
  for (const [hour, hourSched] of byHour) {
    const wins = headwayWindows(hourSched, byTrip, obs.map(p => p.t));
    if (!wins.length) continue;
    const m = headwayByStopHour.get(`${stopId}|${dir}`) ?? new Map<number, Win[]>();
    m.set(hour, [...(m.get(hour) ?? []), ...wins.map(w => ({ date, ...w }))]);
    headwayByStopHour.set(`${stopId}|${dir}`, m);
  }
}
const headways = [...headwayByStop].map(([k, m]) => {
  const [stopId, dir] = k.split('|');
  return {
    stopId,
    directionId: Number(dir),
    stopName: stopsById.get(stopId)?.stop_name ?? stopId,
    lonLat: [Number(stopsById.get(stopId)?.stop_lon), Number(stopsById.get(stopId)?.stop_lat)],
    bands: Object.fromEntries([...m].map(([b, wins]) => [b, headwayBandStat(wins)]).filter(([, v]) => v)),
  };
});

// --- the section every branch shares, per direction: gaps pooled across its stops ---
// A stop is on it when its passes are at least 3/4 of the busiest stop's in that direction
// (the same rule the card uses on stop pairs); line ends are left out below.
function sharedSectionStats(terminal: Set<string>) {
  const out: Record<string, { stops: string[]; bands: Record<string, ReturnType<typeof headwayBandStat>> }> = {};
  for (const dir of new Set(headways.map(h => h.directionId))) {
    const counts = headways.filter(h => h.directionId === dir).map(h => ({ id: h.stopId, n: (passagesAt.get(`${h.stopId}|${dir}`) ?? []).length }));
    const max = Math.max(...counts.map(c => c.n));
    const stops = counts.filter(c => c.n >= SHARED_SECTION_SHARE * max && !terminal.has(c.id)).map(c => c.id);
    const pooled = new Map<string, Win[]>();
    for (const id of stops) {
      for (const [b, wins] of headwayByStop.get(`${id}|${dir}`) ?? []) pooled.set(b, [...(pooled.get(b) ?? []), ...wins]);
    }
    out[dir] = { stops, bands: Object.fromEntries([...pooled].map(([b, wins]) => [b, headwayBandStat(wins)]).filter(([, v]) => v)) };
  }
  return out;
}

// --- geometry and terminal flags ---
function slice(shape: Shape, a: number, b: number): [number, number][] {
  const at = (d: number): [number, number] => {
    let i = 0;
    while (i < shape.cum.length - 2 && shape.cum[i + 1] < d) i++;
    const seg = shape.cum[i + 1] - shape.cum[i] || 1;
    const f = Math.max(0, Math.min(1, (d - shape.cum[i]) / seg));
    return [shape.pts[i][0] + f * (shape.pts[i + 1][0] - shape.pts[i][0]), shape.pts[i][1] + f * (shape.pts[i + 1][1] - shape.pts[i][1])];
  };
  const out: [number, number][] = [at(a)];
  for (let i = 0; i < shape.pts.length; i++) if (shape.cum[i] > a && shape.cum[i] < b) out.push(shape.pts[i]);
  out.push(at(b));
  return out.map(([x, y]) => [Math.round(x * 1e6) / 1e6, Math.round(y * 1e6) / 1e6]);
}
const segGeom = new Map<string, [number, number][]>();
const nextStop = new Map<string, string>(); // `${stop}|${dir}` -> following stop on the busiest pattern
const terminalStops = new Set<string>();
const busiest = [...patterns.values()].sort((a, b) => (tripsPerShape.get(b.id) ?? 0) - (tripsPerShape.get(a.id) ?? 0));
for (const p of busiest) {
  if ((tripsPerShape.get(p.id) ?? 0) >= 50 && p.stops.length >= 2) {
    // Running time at a pattern's ends includes loop and layover time, not delay.
    // Include the stop next to each end: cars often wait there for their terminal slot.
    for (const st of [...p.stops.slice(0, 2), ...p.stops.slice(-2)]) terminalStops.add(st.stopId);
  }
  for (let i = 0; i < p.stops.length - 1; i++) {
    const k = segmentKey(p.stops[i].stopId, p.stops[i + 1].stopId);
    if (!segGeom.has(k)) segGeom.set(k, slice(p.shape, p.stops[i].along, p.stops[i + 1].along));
    const nk = `${p.stops[i].stopId}|${p.directionId}`;
    if (!nextStop.has(nk)) nextStop.set(nk, p.stops[i + 1].stopId);
  }
}

// --- v2: missed trips, short turns, holds (not on the card yet) ---
for (const l of vehicleRuns.values()) l.sort((a, b) => a.first.t - b.first.t);

// Feed health per minute: an outage (no snapshot), an empty or stale snapshot, or
// far fewer vehicles than the timetable has in service all count as degraded.
const scheduledInService = new Map<number, number>();
const tripInstanceList: { svcDate: string; trip: typeof trips[number]; base: number }[] = [];
for (const svcDate of dates) {
  const services = activeServices(svcDate)!;
  const base = serviceDayStart(svcDate);
  for (const trip of trips) {
    if (!services.includes(trip.service_id)) continue;
    const times = timesByTrip.get(trip.trip_id) ?? [];
    if (times.length < 2) continue;
    tripInstanceList.push({ svcDate, trip, base });
    for (let m = Math.floor((base + times[0].dep) / 60); m <= Math.floor((base + times[times.length - 1].arr) / 60); m++) {
      scheduledInService.set(m, (scheduledInService.get(m) ?? 0) + 1);
    }
  }
}
const degradedMinutes = new Set<number>();
let degradedEmpty = 0, degradedStale = 0, degradedThin = 0;
// Route-only outage: the feed has snapshots (any route's) but none of this route's vehicles while it is scheduled.
// Built from times only, so an empty line (older fetcher) and an absent line (`--routes all`) read the same.
const routeSnaps = snapshotQuality.filter(q => q.vehicles > 0).sort((a, b) => a.ts - b.ts);
const routeEmpty = routeEmptyMinutes(feedSorted, routeSnaps.map(q => q.ts), m => scheduledInService.get(m) ?? 0);
degradedEmpty = routeEmpty.snapshots;
for (const m of routeEmpty.minutes) degradedMinutes.add(m);
routeSnaps.forEach((q, i) => {
  const m = Math.floor(q.ts / 60);
  const expected = scheduledInService.get(m) ?? 0;
  const prev = routeSnaps[i - 1];
  if (q.vehicles > 0 && (q.newest < q.ts - 300 || (prev && prev.newest === q.newest && q.ts - prev.ts >= 50))) { degradedStale++; degradedMinutes.add(m); }
  else if (expected >= MIN_SCHEDULED_TRIPS && q.vehicles < 0.5 * expected) { degradedThin++; degradedMinutes.add(m); }
});
const firstSnap = snapshotTimes[0], lastSnap = snapshotTimes[snapshotTimes.length - 1];
const feedDown = (t: number) => {
  if (t - 120 < firstSnap || t + 120 > lastSnap) return true;
  if (outages.some(([x, y]) => x < t + 120 && y > t - 120)) return true;
  for (let m = Math.floor((t - 120) / 60); m <= Math.floor((t + 120) / 60); m++) if (degradedMinutes.has(m)) return true;
  return false;
};

const passByTrip = new Map<string, number[]>(); // `${tripId}|${stopId}` -> pass times
for (const [k, list] of passagesAt) {
  const stopId = k.split('|')[0];
  for (const p of list) {
    const kk = `${p.tripId}|${stopId}`;
    const l = passByTrip.get(kk) ?? [];
    l.push(p.t);
    passByTrip.set(kk, l);
  }
}
type Counts = Record<TripStopStatus, number> & { days: Set<string> };
const newCounts = (): Counts => ({ ran: 0, timing_gap: 0, quiet_spell: 0, off_route: 0, not_seen: 0, unlisted_cover: 0, started_other_trip: 0, joined_late: 0, stopped_reporting: 0, feed_gap: 0, days: new Set() });
const statusByStop = new Map<string, Map<TimeBand | 'all', Counts>>();
const shortTurnsAt = new Map<string, Map<TimeBand | 'all', { n: number; days: Set<string> }>>();
let firstStopJoinedLate = 0;
let tripsShortExcluded = 0, tripsUnlistedCover = 0;
let tripInstances = 0, tripsNotSeen = 0, tripsShortTurned = 0, tripsFeedGap = 0;
for (const { svcDate, trip, base } of tripInstanceList) {
  const times = timesByTrip.get(trip.trip_id)!;
  const stopIds = times.map(x => x.stopId);
  const scheduledT = times.map(x => base + x.dep);
  const start = scheduledT[0], end = scheduledT[scheduledT.length - 1];
  if (end + 3600 > lastSnap) continue; // not finished yet
  // Short pieces (10 stops or fewer, or under 12 min) are left out: too short to judge.
  if (stopIds.length <= 10 || end - start < 720) { tripsShortExcluded++; continue; }
  tripInstances++;
  const lo = start - 1800, hi = end + 3600;
  const pings = (tripPings.get(trip.trip_id) ?? []).filter(p => p.t >= lo && p.t <= hi);
  const firstPing = pings.length ? Math.min(...pings.map(p => p.t)) : null;
  const passT = new Map<string, number>();
  for (const st of stopIds) {
    const t = (passByTrip.get(`${trip.trip_id}|${st}`) ?? []).find(x => x >= lo && x <= hi);
    if (t != null) passT.set(st, t);
  }
  const pattern = patternFor(trip.shape_id);
  const stopAlong = stopIds.map(st => {
    const stop = stopsById.get(st);
    return pattern && stop ? projectOntoShape(pattern.shape, Number(stop.stop_lat), Number(stop.stop_lon))?.along ?? 0 : 0;
  });
  // Every piece of this trip, on every car that reported it.
  const pieces = [...vehicleRuns.entries()].flatMap(([vehicle, vr]) => vr
    .map((r, i) => ({ vehicle, r, next: vr[i + 1], prev: vr[i - 1] }))
    .filter(x => x.r.tripId === trip.trip_id && x.r.last.t >= lo && x.r.first.t <= hi));
  const overlappingCars = pieces.some(x => pieces.some(y => y.vehicle !== x.vehicle && y.r.first.t < x.r.last.t && x.r.first.t < y.r.last.t));
  const offRoute = (tripOffRoute.get(trip.trip_id) ?? []).filter(([a, b, n]) => b >= lo && a <= hi && n >= 2).map(([a, b]) => [a, b] as [number, number]);
  // Turn-back: well short of the route end, the same car starts a trip in the
  // opposite direction within 20 min and 500 m, and actually heads back.
  let startedOtherTripAfterIndex: number | null = null;
  const lastIdx = Math.max(-1, ...stopIds.map((st, i) => (passT.has(st) ? i : -1)));
  if (lastIdx >= 0 && pattern && pieces.length) {
    const final = pieces.reduce((m, x) => (x.r.last.t > m.r.last.t ? x : m));
    const { r, next } = final;
    const nextDir = next ? tripById.get(next.tripId)?.direction_id : undefined;
    const lastProj = projectOntoShape(pattern.shape, r.last.lat, r.last.lon);
    if (process.env.DEBUG_TRIPS?.split(',').includes(`${trip.trip_id}@${svcDate}`)) {
      console.log('  tb-in', 'next', next?.tripId, 'nextDir', nextDir, 'dir', trip.direction_id, 'perp', lastProj?.perpDistM?.toFixed(0), 'carhouse', nearCarhouse(r.last.lat, r.last.lon),
        'gap', next ? next.first.t - r.last.t : null, 'dist', next ? haversineM(r.last.lat, r.last.lon, next.first.lat, next.first.lon).toFixed(0) : null,
        'fromEnd', lastProj ? (pattern.shape.total - lastProj.along).toFixed(0) : null, 'nextSamples', next?.samples.slice(0, 5).map(x => projectOntoShape(pattern.shape, x.lat, x.lon)).map(x => `${x?.along.toFixed(0)}/${x?.perpDistM.toFixed(0)}`).join(' '), 'lastAlong', lastProj?.along.toFixed(0));
    }
    // By a carhouse, a car pulling in and a car turning back look alike unless it
    // heads out again within 5 minutes.
    const nextGap = next ? next.first.t - r.last.t : Infinity;
    if (next && nextDir != null && lastProj && lastProj.perpDistM <= SEGMENT_DEFAULTS.maxPerpM && !feedDown(r.last.t)
      && (!nearCarhouse(r.last.lat, r.last.lon) || nextGap <= 300)) {
      // Actual reversal: the next trip moves forward along *its own* (opposite) route.
      const nextTrip = tripById.get(next.tripId);
      const nextPattern = nextTrip ? patternFor(nextTrip.shape_id) : null;
      // (within its first 15 minutes: it may lay over first)
      const nextAlongs = nextPattern ? next.samples.filter(x => x.t <= next.first.t + 900)
        .map(x => projectOntoShape(nextPattern.shape, x.lat, x.lon))
        .filter(x => x && x.perpDistM <= SEGMENT_DEFAULTS.maxPerpM)
        .map(x => x!.along) : [];
      if (isTurnBack({
        metresFromRouteEnd: Math.min(pattern.shape.total - lastProj.along, stopAlong[stopAlong.length - 1] - stopAlong[lastIdx]),
        nextTripSameDirection: nextDir === trip.direction_id,
        gapSec: next.first.t - r.last.t,
        distanceM: haversineM(r.last.lat, r.last.lon, next.first.lat, next.first.lon),
        reversedM: nextAlongs.length ? Math.max(...nextAlongs) - nextAlongs[0] : 0,
        overlappingCars,
        offRouteBeforeEnd: offRoute.some(([, b]) => b >= r.last.t - 600),
      })) startedOtherTripAfterIndex = lastIdx;
    }
  }
  // The car that first reported this trip had just finished another trip right by
  // this trip's first stop (within 400 m and 10 min): it started at the start.
  let startedAtFirstStop = false;
  if (pieces.length) {
    const firstPiece = pieces.reduce((m, x) => (x.r.first.t < m.r.first.t ? x : m));
    const prev = firstPiece.prev;
    const firstStop = stopsById.get(stopIds[0]);
    if (prev && prev.tripId !== trip.trip_id && firstPiece.r.first.t - prev.last.t <= 600 && firstStop
      && haversineM(prev.last.lat, prev.last.lon, Number(firstStop.stop_lat), Number(firstStop.stop_lon)) <= 400) startedAtFirstStop = true;
  }
  const unlistedCover = unlistedRuns.some(([a, b]) => a <= end && b >= start);
  const statuses = classifyTripStops({
    stopIds, stopAlong, scheduledT, passT, pings, offRoute, startedAtFirstStop, unlistedCover, startedOtherTripAfterIndex, feedDown,
  });
  if (process.env.DEBUG_TRIPS?.split(',').includes(`${trip.trip_id}@${svcDate}`)) {
    const tally: Record<string, number> = {};
    statuses.forEach(st => { tally[st] = (tally[st] ?? 0) + 1; });
    console.log('debug', trip.trip_id, svcDate, JSON.stringify(tally), 'first status', statuses[0], 'turn-back', startedOtherTripAfterIndex);
    console.log('  pings', firstPing, pings.length, 'sched', start, end, 'passT', JSON.stringify([...passT]));
  }
  if (process.env.DEBUG_FIRST && statuses[0] === 'joined_late') {
    firstStopJoinedLate++;
    if (firstStopJoinedLate <= 6) {
      const fp = pieces.length ? pieces.reduce((m, x) => (x.r.first.t < m.r.first.t ? x : m)) : null;
      console.log('  JL', trip.trip_id, svcDate, 'firstPing-start', (firstPing ?? 0) - start, 'prev', fp?.prev ? `${fp.prev.tripId} ended ${fp.r.first.t - fp.prev.last.t}s before` : 'none', 'pieces', pieces.length, 'startedAtFirstStop', startedAtFirstStop);
    }
  }
  if (statuses.every(st => st === 'not_seen')) tripsNotSeen++;
  tripOutcomes.push({
    date: svcDate, directionId: Number(trip.direction_id), startHour: hourOf(scheduledT[0]),
    outcome: statuses.every(st => st === 'not_seen') ? 'not_seen' : statuses.every(st => st === 'feed_gap' || st === 'unlisted_cover' || st === 'not_seen') ? 'unknown' : 'seen',
  });
  if (statuses.every(st => st === 'unlisted_cover')) tripsUnlistedCover++;
  if (firstPing == null && statuses.every(st => st === 'feed_gap')) tripsFeedGap++;
  if (startedOtherTripAfterIndex != null) {
    tripsShortTurned++;
    shortTurnEvents.push({ stopId: stopIds[startedOtherTripAfterIndex], directionId: Number(trip.direction_id), date: svcDate });
    if (process.env.DEBUG_FIRST) console.log('  TB', trip.trip_id, svcDate, stopsById.get(stopIds[startedOtherTripAfterIndex])?.stop_name, 'cars', new Set(pieces.map(x => x.vehicle)).size);
    const k = `${stopIds[startedOtherTripAfterIndex]}|${trip.direction_id}`;
    const m = shortTurnsAt.get(k) ?? new Map();
    for (const b of [bandForHour(hourOf(scheduledT[startedOtherTripAfterIndex])), 'all'] as const) {
      const c = m.get(b) ?? { n: 0, days: new Set<string>() };
      c.n++; c.days.add(svcDate); m.set(b, c);
    }
    shortTurnsAt.set(k, m);
  }
  statuses.forEach((st, i) => {
    const k = `${stopIds[i]}|${trip.direction_id}`;
    const m = statusByStop.get(k) ?? new Map();
    for (const b of [bandForHour(hourOf(scheduledT[i])), 'all'] as const) {
      const c = m.get(b) ?? newCounts();
      c[st]++; c.days.add(svcDate); m.set(b, c);
    }
    statusByStop.set(k, m);
  });
}
// A station or loop where a main pattern ends (50+ trips, the same bar as the terminals above) is a terminal at every
// one of its stops, so a car waiting in another bay of the same station is never read as delay or a hold. A rare
// pattern short-turning at a mid-route station does not make that station a terminal.
const terminalPlaces = new Set<string>();
for (const p of patterns.values()) {
  if ((tripsPerShape.get(p.id) ?? 0) < 50) continue;
  for (const st of [p.stops[0], p.stops[p.stops.length - 1]]) {
    const place = st ? stationOrLoop(stopsById.get(st.stopId)?.stop_name ?? '') : null;
    if (place) terminalPlaces.add(place);
  }
}
for (const p of patterns.values()) for (const st of p.stops) {
  const place = stationOrLoop(stopsById.get(st.stopId)?.stop_name ?? '');
  if (place && terminalPlaces.has(place)) terminalStops.add(st.stopId);
}
// Ends of minor scheduled patterns (e.g. "to Roncesvalles and Queen"): waits there are
// planned layovers, not holds, so they're flagged separately from the main terminals.
const turnbackStops = new Set<string>();
for (const p of patterns.values()) {
  if ((tripsPerShape.get(p.id) ?? 0) < 5 || p.stops.length < 2) continue;
  for (const st of [p.stops[0], p.stops[p.stops.length - 1]]) if (!terminalStops.has(st.stopId)) turnbackStops.add(st.stopId);
}
const stopMeta = (stopId: string) => {
  const stop = stopsById.get(stopId);
  return {
    stopName: stop?.stop_name ?? stopId,
    terminal: terminalStops.has(stopId),
    scheduledTurnback: turnbackStops.has(stopId),
    nearCarhouse: !!stop && nearCarhouse(Number(stop.stop_lat), Number(stop.stop_lon)),
  };
};
const missed = [...statusByStop].map(([k, m]) => {
  const [stopId, dir] = k.split('|');
  return {
    stopId, directionId: Number(dir), ...stopMeta(stopId),
    bands: Object.fromEntries([...m].map(([b, c]) => {
      const { days, ...counts } = c;
      const scheduledPasses = Object.values(counts).reduce((a, x) => a + x, 0);
      // Share not seen, out of passes where the feed was up (feed gaps are unknown, not missed).
      const known = scheduledPasses - counts.feed_gap;
      return [b, { scheduledPasses, ...counts, days: days.size, notSeenShare: known ? Math.round((counts.not_seen / known) * 1000) / 1000 : null }];
    })),
  };
});
const shortTurns = [...shortTurnsAt].map(([k, m]) => {
  const [stopId, dir] = k.split('|');
  return { stopId, directionId: Number(dir), ...stopMeta(stopId), bands: Object.fromEntries([...m].map(([b, c]) => [b, { trips: c.n, days: c.days.size }])) };
});
const holdsAt = new Map<string, Map<TimeBand | 'all', { durations: number[]; days: Set<string> }>>();
// Stood-still events (labelled that way, not "holds"): excess over the timetable's dwell.
let standingStillDegraded = 0;
for (const h of holds) {
  const date = serviceDateOf(h.start);
  if (feedDown(h.start) || feedDown(h.end) || feedDown((h.start + h.end) / 2)) { standingStillDegraded++; continue; }
  if (!scheduleKeyForDate(date)) continue;
  const k = `${h.stopId}|${h.directionId}`;
  const m = holdsAt.get(k) ?? new Map();
  for (const b of [bandForHour(hourOf(h.start)), 'all'] as const) {
    const c = m.get(b) ?? { durations: [], days: new Set<string>() };
    c.durations.push(h.end - h.start); c.days.add(date); m.set(b, c);
  }
  holdsAt.set(k, m);
}
const holdStats = [...holdsAt].map(([k, m]) => {
  const [stopId, dir] = k.split('|');
  const to = nextStop.get(`${stopId}|${dir}`);
  return {
    stopId, directionId: Number(dir), ...stopMeta(stopId),
    coordinates: to ? segGeom.get(segmentKey(stopId, to)) ?? [] : [],
    bands: Object.fromEntries([...m].map(([b, c]) => [b, {
      events: c.durations.length,
      days: c.days.size,
      medianSec: Math.round(median(c.durations)!),
      totalMin: Math.round(c.durations.reduce((a, x) => a + x, 0) / 60),
    }])),
  };
});
if (process.env.DEBUG_FIRST) console.log('joined_late at first stop:', firstStopJoinedLate);
console.log(`v2: trip instances ${tripInstances} (short pieces left out ${tripsShortExcluded}), not seen ${tripsNotSeen}, unlisted cover ${tripsUnlistedCover}, feed-gap trips ${tripsFeedGap}, turned back ${tripsShortTurned}, stood-still events ${holds.length}, degraded snapshots empty/stale/thin ${degradedEmpty}/${degradedStale}/${degradedThin}, stood-still dropped for degraded feed ${standingStillDegraded}`);

// --- v3: the dashboard analysis over the last DAYS service dates ---
// #1858: a service day the archive has not reached yet (cars out before 4 a.m. on its first trips) is not a window day.
const lastServiceDate = serviceDateOf(snapshotTimes[snapshotTimes.length - 1]);
const windowDates = [...new Set(runDelays.map(r => r.date))].filter(d => scheduleKeyForDate(d) && d <= lastServiceDate).sort().slice(-DAYS);
const inWindow = new Set(windowDates);
const windowRuns = runDelays.filter(r => inWindow.has(r.date));
{
  const pw = windowDates.map(d => partwayByDate.get(d)).filter(Boolean) as { runs: number; far: number; rematched: number }[];
  const sum = (k: 'runs' | 'far' | 'rematched') => pw.reduce((a, x) => a + x[k], 0);
  const starts = windowRuns.reduce((a, r) => a + r.stops.filter(x => x.tripStart && Math.abs(x.delaySec) <= MAX_DELAY_SEC).length, 0);
  console.log(`#1789: ${sum('runs')} runs in the window started partway and are rated at the first stop they served, of ${starts} rated trip starts (${sum('far')} first seen at the 4th stop or later, ${sum('rematched')} matched to another trip); ${partwayDuplicates} pieces of trips already rated, over every date, left unrated`);
}
// Which days of the archive are healthy (good recordings). The window keeps all its dates, but the stop lists, run time by hour,
// delay build-up, bunching, extra wait and each direction's late share count only the good ones (CIV-318), the same set the weekly tiles use.
// Snapshots count when they carry at least one of this route's vehicles (an empty line and an absent one are the same), once
// per timestamp, and each day is held to the median of the other days that ran the same timetable (docs/product/LIVE_METHOD.md).
const snapshotsByDate = snapshotsPerDate(snapshotQuality, t => { const d = serviceDateOf(t); return scheduleKeyForDate(d) ? d : null; });
const healthV3 = dayHealth(snapshotsByDate, d => scheduleKeyForDate(d) ?? 'none');
const goodWindowDates = goodDates(windowDates, healthV3);
const inGoodDays = new Set(goodWindowDates);
const goodRuns = keepGoodDays(runDelays, inGoodDays);
const isWeekend = (d: string) => { const g = new Date(`${d}T12:00:00Z`).getUTCDay(); return g === 0 || g === 6; };
const stopOrder = new Map<number, string[]>();
const alongOf = new Map<string, number>(); // `${direction}|${stop}` -> metres along the busiest pattern
for (const p of busiest) if (!stopOrder.has(p.directionId)) { stopOrder.set(p.directionId, p.stops.map(s => s.stopId)); for (const st of p.stops) alongOf.set(`${p.directionId}|${st.stopId}`, st.along); }
const stopInfo = (stopId: string) => ({ stopId, name: stopsById.get(stopId)?.stop_name ?? stopId, lonLat: [Number(stopsById.get(stopId)?.stop_lon), Number(stopsById.get(stopId)?.stop_lat)] as [number, number] });
const orderIndex = (dir: number, stopId: string) => stopOrder.get(dir)?.indexOf(stopId) ?? -1;
const r1 = (x: number | null) => (x == null ? null : Math.round(x * 10) / 10);
const r3 = (x: number | null) => (x == null ? null : Math.round(x * 1000) / 1000);

// The Limits counts (unscheduled trips, mismatched trip numbers, near a limit) over the whole window, and over the good days
// only, which the pages show so these shares leave out a bad-recording day like every other figure (CIV-910).
const limitInput = { leftOut: leftOutRuns, kept: keptRuns, swaps: swapLog, runs: windowRuns };
const limitCutoffs = { earlyAtOrBelowMin: WINDOW.earlyAtOrBelowMin, lateAtOrAboveMin: WINDOW.lateAboveMin, withinMin: 0.75 };
const windowLimits = limitCounts(limitInput, inWindow, limitCutoffs);
const goodLimits = limitCounts(limitInput, inGoodDays, limitCutoffs);
const nearCutoffShare = windowLimits.nearCutoffShare;
const BANDS: (TimeBand | 'all')[] = ['all', ...DAYTIME_PERIOD_KEYS];
// B2 ranks only stops on a regular pattern (the main stretch's rule: 20%+ of the direction's trips), so a rare
// diversion or odd pattern with a few late trips cannot top the list. Other stops are listed, not ranked.
const regularStops = new Set<string>();
for (const d of new Set([...patterns.values()].map(p => p.directionId))) {
  const dirPatterns = [...patterns.values()].filter(p => p.directionId === d);
  for (const p of regularPatterns(dirPatterns.map(q => ({ stops: q.stops.map(st => st.stopId), trips: tripsPerShape.get(q.id) ?? 0 })))) for (const st of p.stops) regularStops.add(`${d}|${st}`);
}
// One place listed twice: a pattern with two consecutive stop ids under SAME_STOP_M apart (TTC 501 "Queen St East at
// Parliament St" then "QUEEN ST. E. AT PARLIAMENT AVE.", 16 m and 9 s apart). B2 ranks the place once, under the first id.
const repeatedStops = new Set<string>();
for (const p of patterns.values()) {
  for (let i = 1; i < p.stops.length; i++) {
    const a = stopsById.get(p.stops[i - 1].stopId), b = stopsById.get(p.stops[i].stopId);
    if (a && b && a.stop_id !== b.stop_id && haversineM(Number(a.stop_lat), Number(a.stop_lon), Number(b.stop_lat), Number(b.stop_lon)) < SAME_STOP_M) repeatedStops.add(`${p.directionId}|${b.stop_id}`);
  }
}
/** Stops (B2) and delay build-up (B3) for a set of runs. */
function stopsAndBuildup(rs: readonly RunDelays[]) {
  // B2 also needs the stop measured on enough of the runs the timetable sends there (the run-time stretch's coverage
  // bar, RELIABLE_STOP_MIN_SHARE): where vehicles leave the drawn shape, only a few odd runs are timed and would rank.
  const due = new Map<string, number>();
  for (const r of rs) for (const st of new Set((timesByTrip.get(r.tripId) ?? []).map(x => x.stopId))) due.set(`${r.directionId}|${st}`, (due.get(`${r.directionId}|${st}`) ?? 0) + 1);
  const tpCount = new Map<string, [number, number]>();
  for (const r of rs) for (const st of r.stops) { const k = `${r.directionId}|${st.stopId}`; const c = tpCount.get(k) ?? [0, 0]; c[1]++; if (st.timepoint) c[0]++; tpCount.set(k, c); }
  const tpShare = new Map([...tpCount].map(([k, [tp, all]]) => [k, all ? tp / all : 0]));
  const covered = (dir: number, stopId: string, n: number) => n >= RELIABLE_STOP_MIN_SHARE * (due.get(`${dir}|${stopId}`) ?? Infinity);
  const stops = stopDelayStats(rs, WINDOW).map(s => ({
    ...stopInfo(s.stopId), directionId: s.directionId, order: orderIndex(s.directionId, s.stopId), n: s.n,
    medianMin: r1(s.medianMin), p90Min: r1(s.p90Min), lateShare: r3(s.lateShare), earlyShare: r3(s.earlyShare),
    ranked: s.ranked && regularStops.has(`${s.directionId}|${s.stopId}`) && !repeatedStops.has(`${s.directionId}|${s.stopId}`) && covered(s.directionId, s.stopId, s.n),
    // Where the timetable really schedules a time (most departures here are at timepoints); elsewhere its times are
    // interpolated, so a delay there is not a measure of running against the timetable (LIVE_METHOD).
    timepoint: (tpShare.get(`${s.directionId}|${s.stopId}`) ?? 0) >= 0.5,
  })).sort((a, b) => a.directionId - b.directionId || a.order - b.order);
  // B2 ranks by late share (5.5+ min late) among stops with enough departures; median and p90 sit beside it.
  for (const dir of new Set(stops.map(x => x.directionId))) {
    stops.filter(x => x.directionId === dir && x.ranked).sort((a, b) => (b.lateShare ?? 0) - (a.lateShare ?? 0) || b.n - a.n).forEach((x, i) => { (x as typeof x & { lateRank?: number }).lateRank = i + 1; });
  }
  const buildup = delayBuildup(rs, stopOrder, alongOf, stopId => terminalStops.has(stopId)).map(d => {
    const named = (s: typeof d.start) => s && { ...s, fromName: stopInfo(s.fromStopId).name, toName: stopInfo(s.toStopId).name, medianAddedMin: r1(s.medianAddedMin), addedShare: r3(s.addedShare), growShare: r3(s.growShare), medianDelayMin: r1(s.medianDelayMin), p10DelayMin: r1(s.p10DelayMin), p90DelayMin: r1(s.p90DelayMin) };
    return { directionId: d.directionId, startingDelayMin: r1(d.startingDelayMin), kind: d.kind, climbMin: r1(d.climbMin), forms: named(d.forms), start: named(d.start), biggest: named(d.biggest), stretches: d.stretches.map(s => named(s)) };
  });
  return { stops, buildup };
}
const adherenceFor = (rs: readonly RunDelays[]) => ({
  timepoints: {
    all: adherenceReport(rs, { tripStartsOnly: true, window: WINDOW }),
    weekday: adherenceReport(rs.filter(r => !isWeekend(r.date)), { tripStartsOnly: true, window: WINDOW }),
    weekend: adherenceReport(rs.filter(r => isWeekend(r.date)), { tripStartsOnly: true, window: WINDOW }),
  },
  allStops: {
    all: adherenceReport(rs, { window: WINDOW }),
    weekday: adherenceReport(rs.filter(r => !isWeekend(r.date)), { window: WINDOW }),
    weekend: adherenceReport(rs.filter(r => isWeekend(r.date)), { window: WINDOW }),
  },
});
// Every section can be filtered by time of day: the same analysis on the departures that fall in each period.
const bandRuns = (band: TimeBand | 'all') => (band === 'all' ? goodRuns
  : goodRuns.map(r => ({ ...r, stops: r.stops.filter(x => bandForHour(x.hour) === band) })).filter(r => r.stops.length > 0));
const bandsV3 = Object.fromEntries(BANDS.map(band => {
  const rs = bandRuns(band);
  return [band, { ...stopsAndBuildup(rs), adherence: adherenceFor(rs) }];
}));
const stopStatsV3 = bandsV3.all.stops;
const buildupV3 = bandsV3.all.buildup;

// Bunching (B4): gaps between consecutive vehicles at each stop, per direction and band, then what lines up with it.
const windowHolds = holds.filter(h => inGoodDays.has(serviceDateOf(h.start)) && !feedDown(h.start) && !feedDown(h.end) && !feedDown((h.start + h.end) / 2));
const windowShortTurns = keepGoodDays(shortTurnEvents, inGoodDays);
const windowSegments = aggregateSegments(keepGoodDays(observations, inGoodDays), scheduled, scheduleKeyForDate, hourOf);
// CIV-1828: Studio's stop pairs over the last LIVE_WINDOW_DAYS service dates ("Rolling 7 days only"), good days only; the
// window's other dates are the left-out days the page names.
const recentDates = windowDates.slice(-LIVE_WINDOW_DAYS);
const recentGood = new Set(goodWindowDates.filter(d => recentDates.includes(d)));
const recentSegments = aggregateSegments(keepGoodDays(observations, recentGood), scheduled, scheduleKeyForDate, hourOf);
const perDay = (n: number) => (goodWindowDates.length ? n / goodWindowDates.length : 0);
// Stops only a regular branch serves (CIV-311): gap figures only, no forms/gradual for them.
const branchOnlyOf = (dir: number, order: string[]) => stopsOffMainStretch(
  regularPatterns([...patterns.values()].filter(p => p.directionId === dir).map(q => ({ stops: q.stops.map(st => st.stopId), trips: tripsPerShape.get(q.id) ?? 0 }))), order);
const bunchingV3 = [...stopOrder].map(([dir, order]) => ({
  directionId: dir,
  bands: Object.fromEntries(BANDS.map(band => {
    const stops = order.map(stopId => {
      const wins: GapWindow[] = (headwayByStop.get(`${stopId}|${dir}`)?.get(band) ?? []).filter(w => inGoodDays.has(w.date));
      return { ...stopBunching(stopId, wins), alongM: alongOf.get(`${dir}|${stopId}`) };
    });
    const profile = bunchingProfile(stops, stopId => terminalStops.has(stopId));
    const evidenceFor = (fromId: string, toId: string) => {
      const a = order.indexOf(fromId), b = order.indexOf(toId); // only inside the stretch itself
      const near = new Set(order.slice(a, b + 1));
      const evs = windowHolds.filter(h => h.directionId === dir && near.has(h.stopId));
      // Segments touching a terminal include the layover (the car arrives and waits), so they are not running slow.
      const segs = windowSegments.filter(s => s.directionId === dir && near.has(s.fromStopId) && near.has(s.toStopId) && !terminalStops.has(s.fromStopId) && !terminalStops.has(s.toStopId));
      const slow = segs.map(s => ({ fromStopId: s.fromStopId, toStopId: s.toStopId, gainedSec: s.bands[band === 'all' ? 'all' : band]?.gainedMedianSec ?? null }))
        .filter((s): s is { fromStopId: string; toStopId: string; gainedSec: number } => s.gainedSec != null)
        .sort((x, y) => y.gainedSec - x.gainedSec)[0] ?? null;
      // The first stop with enough gaps stands for the terminal end (no gaps are measured at the very first stop).
      const term = stops.find(x => x.n >= LIVE_MIN_SAMPLE);
      return {
        terminalBadShare: term ? term.badShare : null,
        standStill: { eventsPerDay: perDay(evs.length), minutesPerDay: perDay(evs.reduce((m, h) => m + (h.end - h.start) / 60, 0)) },
        slowestSegment: slow,
        shortTurnsPerDay: perDay(windowShortTurns.filter(e => e.directionId === dir && near.has(e.stopId)).length),
      };
    };
    const describe = (s: typeof profile.forms) => s && { ...s, fromName: stopInfo(s.fromStopId).name, toName: stopInfo(s.toStopId).name, rise: r3(s.rise), fromBadShare: r3(s.fromBadShare), toBadShare: r3(s.toBadShare), links: bunchingLinks(evidenceFor(s.fromStopId, s.toStopId)), evidence: evidenceFor(s.fromStopId, s.toStopId) };
    return [band, {
      baselineBadShare: r3(profile.baselineBadShare),
      kind: profile.kind,
      climb: r3(profile.climb),
      forms: describe(profile.forms),
      biggestRise: describe(profile.biggestRise),
      stops: stops.map((s, i) => ({ ...stopInfo(s.stopId), order: i, n: s.n, bunchedShare: r3(s.bunchedShare), gappedShare: r3(s.gappedShare), badShare: r3(s.badShare), medianGapSec: s.medianGapSec == null ? null : Math.round(s.medianGapSec), spread: r1(s.spread) })),
      branchStops: branchOnlyOf(dir, order).map(stopId => {
        const wins: GapWindow[] = (headwayByStop.get(`${stopId}|${dir}`)?.get(band) ?? []).filter(w => inGoodDays.has(w.date));
        const s = stopBunching(stopId, wins);
        return { ...stopInfo(stopId), n: s.n, bunchedShare: r3(s.bunchedShare), gappedShare: r3(s.gappedShare), badShare: r3(s.badShare), medianGapSec: s.medianGapSec == null ? null : Math.round(s.medianGapSec), spread: r1(s.spread) };
      }),
    }];
  })),
}));

// Running time (end to end) against the timetable, by time of day and direction.
// Only trips on each direction's main pattern: short turns and other partial patterns have a different length and would blur the typical time.
const mainPatternId = new Map<number, string>();
for (const p of busiest) if (!mainPatternId.has(p.directionId)) mainPatternId.set(p.directionId, p.id);
const mainPatternRunTimes = runTimes.filter(r => mainPatternId.get(r.directionId) === r.patternId);
// Run time over each direction's main stretch (the stops every regular pattern serves, so short turns count too),
// trimmed at either end to stops whose departures are measured reliably, against the timetable over the same stops.
const stretchInfo: Record<string, { fromStopId: string; toStopId: string; fromName: string; toName: string; stops: number; routeStops: number; fullRoute: boolean; mainPatternTrips: number; trips: number }> = {};
const mainRunTimes: RunTimeRow[] = [];
/** Run time between two stops for every run that left the first and reached the second, against the timetable there. */
function runTimesBetween(d: number, a: string, b: string, onlyPatterns?: ReadonlySet<string>): RunTimeRow[] {
  const out: RunTimeRow[] = [];
  for (const r of stretchRuns.filter(x => x.directionId === d && (!onlyPatterns || onlyPatterns.has(x.patternId)))) {
    const sa = r.sched.get(a), sb = r.sched.get(b), ta = r.dep.get(a), tb = r.arr.get(b) ?? r.dep.get(b);
    if (!sa || !sb || ta == null || tb == null) continue;
    const schedSec = sb.arr - sa.dep, actualSec = tb - ta;
    if (schedSec > 0 && actualSec > 0 && Math.abs(actualSec - schedSec) <= 3600) out.push({ date: r.date, directionId: d, startHour: Math.floor(sa.dep / 3600), schedSec, actualSec });
  }
  return out;
}
type BranchRunTime = { fromStopId: string; toStopId: string; fromName: string; toName: string; stops: number; all: NonNullable<ReturnType<typeof runTimeStat>>; bands: Record<TimeBand | 'all', ReturnType<typeof runTimeStat>>; byHour: Array<{ hour: number } & NonNullable<ReturnType<typeof runTimeStat>>> };
const branchesByDir: Record<string, BranchRunTime[]> = {};
// Run time per regular pattern (CIV-945): each timed on its own trips only, over its own stops trimmed to reliably measured
// ends, the main one first. Patterns with the same stops (two shapes) are one line. `kind`: the main pattern, a short turn
// (its stops are a run of the main pattern's), or a branch.
type PatternRunTime = BranchRunTime & { kind: 'main' | 'shortTurn' | 'branch'; patternStops: number; fullPattern: boolean };
const patternsRunTimeByDir: Record<string, PatternRunTime[]> = {};
const mainPatternRows: RunTimeRow[] = [];
type PatternGroup = { stops: string[]; ids: Set<string>; trips: number };
const patternGroupsByDir = new Map<number, { groups: PatternGroup[]; coverage: (stopId: string) => number }>();
for (const d of [...new Set(stretchRuns.map(r => r.directionId))].sort()) {
  const dirPatterns = [...patterns.values()].filter(p => p.directionId === d);
  const main = mainStretchStops(dirPatterns.map(p => ({ stops: p.stops.map(s => s.stopId), trips: tripsPerShape.get(p.id) ?? 0 })));
  // Coverage on good days only (CIV-318): a recording gap must not move the stretch that run time is measured over.
  const runs = stretchRuns.filter(r => r.directionId === d && inGoodDays.has(r.date));
  // The first stops of the route that are known to be measured poorly (the 510's tunnel) never end a stretch.
  const poorFirst = LIVE_DASHBOARD_UNCERTAIN_START[`${AGENCY}::${ROUTE}`]?.find(u => u.directionId === d)?.stops ?? 0;
  const coverage = (stopId: string) => {
    if (orderIndex(d, stopId) >= 0 && orderIndex(d, stopId) < poorFirst) return 0;
    const due = runs.filter(r => r.sched.has(stopId));
    return due.length ? due.filter(r => r.dep.has(stopId) || r.arr.has(stopId)).length / due.length : 0;
  };
  const stretch = reliableStretch(main, coverage);
  if (!stretch) continue;
  const a = stretch[0], b = stretch[stretch.length - 1];
  mainRunTimes.push(...runTimesBetween(d, a, b));
  // Branches: a regular pattern with its own long tail gets its own line, over the whole pattern (trimmed the same way).
  // Patterns are one per shape, so two shapes between the same two stops are one line: rows are every run between those
  // stops whatever its shape, so the shared line already counts all their trips, once.
  const branchLines: BranchRunTime[] = [];
  const seenSpans = new Set<string>();
  for (const p of branchPatterns(dirPatterns.map(p => ({ p, stops: p.stops.map(s => s.stopId), along: p.stops.map(s => s.along), trips: tripsPerShape.get(p.id) ?? 0 })), main, PIECE_PARAMS.minStops, PIECE_PARAMS.minKm * 1000)) {
    const span = reliableStretch(p.stops, coverage);
    if (!span || (span[0] === a && span[span.length - 1] === b)) continue;
    const key = `${span[0]}|${span[span.length - 1]}`;
    if (seenSpans.has(key)) continue;
    seenSpans.add(key);
    const rows = runTimesBetween(d, span[0], span[span.length - 1]).filter(r => inGoodDays.has(r.date));
    const stat = runTimeStat(rows);
    if (!stat) continue;
    branchLines.push({
      fromStopId: span[0], toStopId: span[span.length - 1], fromName: stopInfo(span[0]).name, toName: stopInfo(span[span.length - 1]).name, stops: span.length,
      all: stat,
      bands: Object.fromEntries(BANDS.map(band => [band, runTimeStat(rows.filter(r => band === 'all' || bandForHour(r.startHour) === band))])) as Record<TimeBand | 'all', ReturnType<typeof runTimeStat>>,
      byHour: [...new Set(rows.map(r => r.startHour % 24))].sort((x, y) => x - y).map(h => ({ hour: h, ...runTimeStat(rows.filter(r => r.startHour % 24 === h))! })),
    });
  }
  if (branchLines.length) branchesByDir[String(d)] = branchLines;
  {
    const groups = new Map<string, { stops: string[]; ids: Set<string>; trips: number }>();
    for (const p of regularPatterns(dirPatterns.map(q => ({ p: q, stops: q.stops.map(st => st.stopId), trips: tripsPerShape.get(q.id) ?? 0 })))) {
      const g = groups.get(p.stops.join('|')) ?? groups.set(p.stops.join('|'), { stops: p.stops, ids: new Set(), trips: 0 }).get(p.stops.join('|'))!;
      g.ids.add(p.p.id); g.trips += p.trips;
    }
    patternGroupsByDir.set(d, { groups: [...groups.values()].sort((x, y) => y.trips - x.trips), coverage });
  }
  const longest = dirPatterns.reduce<Pattern | null>((x, y) => (!x || y.stops.length > x.stops.length ? y : x), null);
  stretchInfo[String(d)] = {
    fromStopId: a, toStopId: b, fromName: stopInfo(a).name, toName: stopInfo(b).name, stops: stretch.length, routeStops: longest?.stops.length ?? stretch.length,
    fullRoute: !!longest && longest.stops[0]?.stopId === a && longest.stops[longest.stops.length - 1]?.stopId === b,
    mainPatternTrips: mainPatternRunTimes.filter(r => r.directionId === d && inGoodDays.has(r.date)).length,
    trips: mainRunTimes.filter(r => r.directionId === d && inGoodDays.has(r.date)).length,
  };
}
console.log(`runtime branches: ${Object.entries(branchesByDir).map(([d, bs]) => bs.map(x => `dir ${d} ${x.fromName} -> ${x.toName} (${x.stops} stops) n ${x.all.n}`).join('; ')).join('; ') || 'none'}`);
// The main pattern is picked once per route (the busiest of either direction), and in the other direction it is the
// pattern running the same way back: the one whose ends are nearest its ends swapped. So "Main" is one service both ways.
{
  const all = [...patternGroupsByDir].flatMap(([d, x]) => x.groups.map(g => ({ d, g })));
  const top = all.reduce<(typeof all)[number] | null>((a, b) => (!a || b.g.trips > a.g.trips ? b : a), null);
  const mainOf = new Map<number, PatternGroup>();
  if (top) {
    mainOf.set(top.d, top.g);
    const [f, l] = [stopInfo(top.g.stops[0]).lonLat, stopInfo(top.g.stops[top.g.stops.length - 1]).lonLat];
    for (const [d, x] of patternGroupsByDir) {
      if (d === top.d || !x.groups.length) continue;
      const gap = (g: PatternGroup) => { const a = stopInfo(g.stops[0]).lonLat, b = stopInfo(g.stops[g.stops.length - 1]).lonLat; return haversineM(a[1], a[0], l[1], l[0]) + haversineM(b[1], b[0], f[1], f[0]); };
      mainOf.set(d, x.groups.reduce((a, b) => (gap(b) < gap(a) ? b : a)));
    }
  }
  for (const [d, { groups, coverage }] of patternGroupsByDir) {
    const main = mainOf.get(d);
    if (!main) continue;
    const ordered = [main, ...groups.filter(g => g !== main)];
    const mainStops = main.stops;
    // A short turn: the main pattern's stops in a row, allowing for its own turning loop (up to 2 stops at either end off the main pattern).
    const isRunOfMain = (st: readonly string[]) => {
      let a = 0, b = st.length;
      while (a < 2 && a < b && !mainStops.includes(st[a])) a++;
      while (st.length - b < 2 && b > a && !mainStops.includes(st[b - 1])) b--;
      const core = st.slice(a, b), i = mainStops.indexOf(core[0]);
      return core.length >= 2 && i >= 0 && core.every((x, k) => mainStops[i + k] === x);
    };
    const lines: PatternRunTime[] = [];
    ordered.forEach((g, i) => {
      const span = reliableStretch(g.stops, coverage);
      if (!span) return;
      const rows = runTimesBetween(d, span[0], span[span.length - 1], g.ids).filter(r => inGoodDays.has(r.date));
      if (i === 0) mainPatternRows.push(...runTimesBetween(d, span[0], span[span.length - 1], g.ids));
      const stat = runTimeStat(rows);
      if (!stat) return;
      lines.push({
        kind: i === 0 ? 'main' : isRunOfMain(g.stops) ? 'shortTurn' : 'branch', patternStops: g.stops.length, fullPattern: span.length === g.stops.length,
        fromStopId: span[0], toStopId: span[span.length - 1], fromName: stopInfo(span[0]).name, toName: stopInfo(span[span.length - 1]).name, stops: span.length,
        all: stat,
        bands: Object.fromEntries(BANDS.map(band => [band, runTimeStat(rows.filter(r => band === 'all' || bandForHour(r.startHour) === band))])) as Record<TimeBand | 'all', ReturnType<typeof runTimeStat>>,
        byHour: [...new Set(rows.map(r => r.startHour % 24))].sort((x, y) => x - y).map(h => ({ hour: h, ...runTimeStat(rows.filter(r => r.startHour % 24 === h))! })),
      });
    });
    if (lines.length) patternsRunTimeByDir[String(d)] = lines;
  }
}
console.log(`runtime patterns: ${Object.entries(patternsRunTimeByDir).map(([d, ls]) => ls.map(x => `dir ${d} ${x.kind} ${x.fromName} -> ${x.toName} (${x.stops}/${x.patternStops} stops) n ${x.all.n} typ ${x.all.typicalMin}`).join('; ')).join('; ') || 'none'}`);
console.log(`runtime stretch: ${Object.entries(stretchInfo).map(([d, x]) => `dir ${d} ${x.fromName} -> ${x.toName} (${x.stops} stops) trips ${x.mainPatternTrips} -> ${x.trips}`).join('; ')}`);
const windowRunTimes = mainRunTimes.filter(r => inWindow.has(r.date));
const goodRunTimes = keepGoodDays(mainRunTimes, inGoodDays);
const directionsSeen = [...new Set(goodRunTimes.map(r => r.directionId))].sort();
const rtFor = (rows: readonly RunTimeRow[]) => runTimeStat(rows);
const runningTimeV3 = {
  stretch: stretchInfo,
  branches: branchesByDir,
  patterns: patternsRunTimeByDir,
  bands: Object.fromEntries(BANDS.map(band => [band, Object.fromEntries(directionsSeen.map(d => [String(d), rtFor(goodRunTimes.filter(r => r.directionId === d && (band === 'all' || bandForHour(r.startHour) === band)))]))])),
  byHour: Object.fromEntries(directionsSeen.map(d => [String(d), [...new Set(goodRunTimes.filter(r => r.directionId === d).map(r => r.startHour % 24))].sort((a, b) => a - b)
    .map(h => ({ hour: h, ...rtFor(goodRunTimes.filter(r => r.directionId === d && r.startHour % 24 === h))! }))])),
};
// Extra wait: at each stop, how much longer riders wait than scheduled (average wait from actual gaps minus from scheduled gaps), where service is every 15 min or better.
const EXTRA_WAIT_MAX_SCHEDULED_SEC = 900;
const extraWaitV3 = Object.fromEntries(BANDS.map(band => [band, [...headwayByStop].flatMap(([key, m]) => {
  const [stopId, dir] = key.split('|');
  const stat = headwayBandStat((m.get(band) ?? []).filter(w => inGoodDays.has(w.date)));
  if (!stat || stat.excessWaitSec == null || stat.scheduledMedianGapSec > EXTRA_WAIT_MAX_SCHEDULED_SEC || stat.gaps < 10) return [];
  return [{ directionId: Number(dir), ...stopInfo(stopId), order: orderIndex(Number(dir), stopId), scheduledGapMin: r1(stat.scheduledMedianGapSec / 60), extraWaitMin: r1(stat.excessWaitSec / 60), gaps: stat.gaps }];
}).sort((a, b) => a.directionId - b.directionId || a.order - b.order)]));
// Which days of the archive are healthy, then the same measures for this week and last week.
const allValidDates = [...new Set(runDelays.map(r => r.date))].filter(d => scheduleKeyForDate(d)).sort();
const weeks = weekSplit(allValidDates, healthV3);
/**
 * The week's figures over `days`, for the whole day or one time of day (CIV-1459: the Live map's week tables follow the
 * period picked). A trip's time of day is the hour it starts, as the late-by-hour chart and run time count it.
 */
function weekMetrics(days: readonly string[], band: TimeBand | 'all' = 'all', keepCounts = false) {
  const ds = new Set(days);
  const inBand = (hour: number) => band === 'all' || bandForHour(hour) === band;
  const runs = runDelays.filter(r => ds.has(r.date)).map(r => (band === 'all' ? r : { ...r, stops: r.stops.filter(x => inBand(x.hour)) })).filter(r => r.stops.length > 0);
  const tp = adherenceReport(runs, { tripStartsOnly: true, window: WINDOW }).overall;
  let ewtSum = 0, ewtW = 0, bad = 0, gaps = 0, close = 0, far = 0;
  const gapSteps = gapCounter(), ratioSteps = gapRatioCounter();
  for (const [key, m] of headwayByStop) {
    const wins = (m.get(band) ?? []).filter(w => ds.has(w.date));
    if (keepCounts) addGapCounts(wins, gapSteps, ratioSteps);
    const stat = headwayBandStat(wins);
    if (stat && stat.excessWaitSec != null && stat.scheduledMedianGapSec <= EXTRA_WAIT_MAX_SCHEDULED_SEC && stat.gaps >= 10) { ewtSum += stat.excessWaitSec * stat.gaps; ewtW += stat.gaps; }
    const sb = stopBunching(key.split('|')[0], wins);
    bad += sb.badShare * sb.n; gaps += sb.n; close += sb.bunchedShare * sb.n; far += sb.gappedShare * sb.n;
  }
  const rt = runTimeStat(mainRunTimes.filter(r => ds.has(r.date) && inBand(r.startHour)));
  const mp = runTimeStat(mainPatternRows.filter(r => ds.has(r.date) && inBand(r.startHour)));
  const dv = delivered(tripOutcomes.filter(o => ds.has(o.date) && inBand(o.startHour)));
  return {
    days: days.length,
    late: tp.n ? { share: r3(tp.lateShare), n: tp.n } : null,
    tripTime: rt && { n: rt.n, scheduledMin: rt.scheduledMin, typicalMin: rt.typicalMin, overMin: rt.overMin },
    // The same over each direction's main pattern only (CIV-945: the planner's Run time for a picked route).
    mainPatternTrip: mp && { n: mp.n, scheduledMin: mp.scheduledMin, typicalMin: mp.typicalMin, overMin: mp.overMin },
    extraWait: ewtW ? { minutes: r1(ewtSum / ewtW / 60), gaps: ewtW } : null,
    // The two parts of the bunching share: gaps too close (under 2 min) and too far apart (over twice the timetable's).
    bunching: gaps ? { share: r3(bad / gaps), gaps, bunched: r3(close / gaps), gapped: r3(far / gaps) } : null,
    delivered: dv.share == null ? null : { share: r3(dv.share), seen: dv.seen, notSeen: dv.notSeen, unknown: dv.unknown },
    // How late each departure was and how big each gap was, so a planner's own cut-off can be worked out (CIV-1869). Weeks only.
    ...(keepCounts ? { cutoffCounts: { lateness: tripStartLateness(runs), gaps: gapSteps.steps(), gapRatio: ratioSteps.steps() } } : {}),
  };
}
const serviceDeliveredV3 = {
  byDay: healthV3.filter(h => windowDates.includes(h.date)).map(h => {
    const rows = tripOutcomes.filter(o => o.date === h.date);
    return { date: h.date, healthy: h.healthy, ...delivered(rows), share: r3(delivered(rows).share), byDirection: Object.fromEntries([...new Set(rows.map(r => r.directionId))].sort().map(d => [String(d), r3(delivered(rows.filter(r => r.directionId === d)).share)])) };
  }),
  overall: (() => {
    const rows = tripOutcomes.filter(o => inWindow.has(o.date) && healthV3.find(h => h.date === o.date)?.healthy);
    const dv = delivered(rows);
    return { ...dv, share: r3(dv.share), byDirection: Object.fromEntries([...new Set(rows.map(r => r.directionId))].sort().map(d => { const x = delivered(rows.filter(r => r.directionId === d)); return [String(d), { ...x, share: r3(x.share) }]; })) };
  })(),
};
// One day at a time, the same figures as a week (CIV-278, the Yesterday view): every valid date in the archive, with
// whether it was a good day and its late share by the hour trips start.
const dailyV3 = Object.fromEntries(allValidDates.map(date => {
  const h = healthV3.find(x => x.date === date);
  const hours = adherenceReport(runDelays.filter(r => r.date === date), { tripStartsOnly: true, window: WINDOW }).byHour;
  return [date, { healthy: !!h?.healthy, ...weekMetrics([date]), lateByHour: hours.map(x => ({ hour: x.hour, n: x.n, lateShare: r3(x.lateShare) })) }];
}));
const weeklyV3 = {
  minHealthyDays: MIN_HEALTHY_DAYS,
  health: healthV3.filter(h => allValidDates.includes(h.date)),
  thisWeek: { dates: weeks.thisWeek, healthyDates: weeks.thisHealthy, ...weekMetrics(weeks.thisHealthy, 'all', true) },
  lastWeek: { dates: weeks.lastWeek, healthyDates: weeks.lastHealthy, ...weekMetrics(weeks.lastHealthy, 'all', true) },
  comparable: weeks.thisHealthy.length >= MIN_HEALTHY_DAYS && weeks.lastHealthy.length >= MIN_HEALTHY_DAYS,
  // The same two weeks for each time of day (CIV-1459), on the same days.
  bands: Object.fromEntries(BANDS.filter((b): b is TimeBand => b !== 'all').map(band => [band, {
    thisWeek: { dates: weeks.thisWeek, healthyDates: weeks.thisHealthy, ...weekMetrics(weeks.thisHealthy, band, true) },
    lastWeek: { dates: weeks.lastWeek, healthyDates: weeks.lastHealthy, ...weekMetrics(weeks.lastHealthy, band, true) },
  }])),
};

// Regular patterns per direction (20%+ of the direction's trips), each as its ordered stops, so the page can draw the
// trunk and where a route forks into branches (504A/504B). `main` marks the pattern whose order the stops' `order` follows.
const patternsV3: Record<string, Array<{ main: boolean; trips: number; stops: Array<{ stopId: string; name: string }> }>> = {};
for (const d of [...stopOrder.keys()].sort((a, b) => a - b)) {
  const dirPatterns = [...patterns.values()].filter(p => p.directionId === d);
  const regular = regularPatterns(dirPatterns.map(q => ({ stops: q.stops.map(st => st.stopId), trips: tripsPerShape.get(q.id) ?? 0 })));
  const mainStops = stopOrder.get(d)!;
  patternsV3[String(d)] = regular
    .map(q => ({ main: q.stops.length === mainStops.length && q.stops.every((id, i) => id === mainStops[i]), trips: q.trips, stops: q.stops.map(id => ({ stopId: id, name: stopsById.get(id)?.stop_name ?? id })) }))
    .sort((a, b) => Number(b.main) - Number(a.main) || b.trips - a.trips);
}

// By hour of day, for each stop on a regular pattern: [departures, late share, gaps, bunched share, too-long share, extra wait min], or null for an hour with nothing. Index = hour 0-23.
const lateByStopHour = new Map<string, { n: number; late: number }>();
for (const r of goodRuns) for (const st of r.stops) {
  const k = `${r.directionId}|${st.stopId}|${st.hour % 24}`;
  const c = lateByStopHour.get(k) ?? { n: 0, late: 0 };
  c.n++; if (delayStatus(st.delaySec / 60, WINDOW) === 'late') c.late++;
  lateByStopHour.set(k, c);
}
const stopHoursV3: Record<string, Record<string, Array<[number, number | null, number, number | null, number | null, number | null] | null>>> = {};
for (const [d, ps] of Object.entries(patternsV3)) {
  stopHoursV3[d] = {};
  for (const id of new Set(ps.flatMap(q => q.stops.map(x => x.stopId)))) {
    const row = Array.from({ length: 24 }, (_, h) => {
      const late = lateByStopHour.get(`${d}|${id}|${h}`);
      const wins = (headwayByStopHour.get(`${id}|${d}`)?.get(h) ?? []).filter(w => inGoodDays.has(w.date));
      const sb = stopBunching(id, wins);
      const stat = headwayBandStat(wins);
      const extra = stat && stat.excessWaitSec != null && stat.scheduledMedianGapSec <= EXTRA_WAIT_MAX_SCHEDULED_SEC && stat.gaps >= 5 ? r1(stat.excessWaitSec / 60) : null;
      if (!late && !sb.n) return null;
      return [late?.n ?? 0, late && late.n ? r3(late.late / late.n) : null, sb.n, sb.n ? r3(sb.bunchedShare) : null, sb.n ? r3(sb.gappedShare) : null, extra] as [number, number | null, number, number | null, number | null, number | null];
    });
    if (row.some(x => x)) stopHoursV3[d][id] = row;
  }
}

// The street line between each pair of consecutive stops on a regular pattern (the planner map draws these).
const segmentLinesV3: Record<string, Array<{ from: string; to: string; coordinates: [number, number][] }>> = {};
for (const [d, ps] of Object.entries(patternsV3)) {
  const seen = new Set<string>();
  segmentLinesV3[d] = [];
  for (const q of ps) for (let i = 0; i + 1 < q.stops.length; i++) {
    const from = q.stops[i].stopId, to = q.stops[i + 1].stopId;
    const k = `${from}>${to}`;
    const coordinates = segGeom.get(segmentKey(from, to));
    if (seen.has(k) || !coordinates?.length) continue;
    seen.add(k);
    segmentLinesV3[d].push({ from, to, coordinates });
  }
}

const v3 = {
  schema: 3,
  window: { days: windowDates.length, dates: windowDates, requestedDays: DAYS, goodDates: goodWindowDates },
  thresholds: { earlyAtOrBelowMin: WINDOW.earlyAtOrBelowMin, lateAtOrAboveMin: WINDOW.lateAboveMin, onTimeWindowPublished: WINDOW.published, bunchedGapSec: BUNCHED_GAP_SEC },
  method: 'Delay at a stop = the time the car left it (interpolated between archived positions, at the point 25 m past the stop on the trip\'s shape) minus the timetable\'s departure for that trip at that stop. Departure, not arrival: at terminals a car arrives and waits, which would look early. Trips are matched by trip number; a run 15+ min off its own trip is reassigned when another scheduled trip on the same pattern fits within 3 min at 80% of stops, otherwise dropped; passages over an hour off are dropped. Estimated from positions: the ' + LIVE.shortName + ' feed has no delay values. Positions come about every minute, so each time is interpolated; ' + Math.round(nearCutoffShare * 100) + '% of timepoint departures fall within 0.75 min of an on-time cutoff, where a small error can change the label. "Early" means the car left before the timetable\'s time; cars often wait to leave on time, so lateness is the reliable figure and the headline is the share that is not late.',
  leftOut: {
    /** Runs seen in the window under a trip number that is not in the timetable (unscheduled buses, extra moves). */
    noTimetableTrip: windowLimits.noTimetableTrip,
    /** Runs of the service left out on purpose (see `excludedLabel`). */
    excluded: windowLimits.excluded,
    excludedLabel: EXCLUDE_HEADSIGN ? 'replacement buses' : null,
    kept: windowLimits.kept,
    // The same over the good days (window.goodDates) only, which the pages show (CIV-910).
    goodNoTimetableTrip: goodLimits.noTimetableTrip, goodExcluded: goodLimits.excluded, goodKept: goodLimits.kept,
  },
  swaps: {
    reassigned: windowLimits.reassigned, dropped: windowLimits.dropped, rate: r3(windowLimits.swapRate),
    goodReassigned: goodLimits.reassigned, goodDropped: goodLimits.dropped, goodRate: r3(goodLimits.swapRate),
  },
  uncertainty: { nearCutoffShare: r3(nearCutoffShare), goodNearCutoffShare: r3(goodLimits.nearCutoffShare), withinMin: 0.75, note: 'Share of terminal departures within 0.75 min of an on-time cutoff; positions are about a minute apart, so those can land on either side.' },
  totals: {
    runs: windowRuns.length, stopPassages: windowRuns.reduce((n, r) => n + r.stops.length, 0), droppedOffTimetable: delaysExcluded,
    // The same over the good days (window.goodDates) only: what the pages show, so the counts match every figure (CIV-910).
    ...(({ runs, stopPassages }) => ({ goodRuns: runs, goodStopPassages: stopPassages }))(goodDayTotals(windowRuns, inGoodDays)),
  },
  directionLabels,
  // The headline adherence counts each trip's departure from the end of the line (its first stop), as the TTC does; the
  // key stays 'timepoints' for older readers. allStops counts every stop.
  adherence: bandsV3.all.adherence,
  // Everything above filtered to one time of day (keys: all, amPeak, midday, pmPeak, evening); `adherence`, `stops` and `buildup` are the 'all' entry.
  bands: bandsV3,
  runningTime: runningTimeV3,
  patterns: patternsV3,
  segmentLines: segmentLinesV3,
  stopHours: stopHoursV3,
  extraWait: extraWaitV3,
  serviceDelivered: serviceDeliveredV3,
  weekly: weeklyV3,
  daily: dailyV3,
  stops: stopStatsV3,
  buildup: buildupV3,
  bunching: bunchingV3,
};
// String-line data: for the last 3 service days, each trip's actual and timetable time at every stop on the direction's main pattern (index = place in the main pattern's order), in seconds after `base`.
if (STRINGS_DIR) {
  mkdirSync(STRINGS_DIR, { recursive: true });
  for (const date of windowDates.slice(-3)) {
    const runs = windowRuns.filter(r => r.date === date);
    const base = Math.min(...runs.flatMap(r => r.stops.map(x => x.t)));
    const trips = runs.map(r => ({
      id: rawTripId_(r.tripId), dir: r.directionId,
      s: r.stops.flatMap(x => { const i = orderIndex(r.directionId, x.stopId); return i >= 0 ? [[i, Math.round(x.t - base), Math.round(x.t - x.delaySec - base)]] : []; }),
    })).filter(t => t.s.length > 1);
    const dirs = [...stopOrder.keys()].sort((a, b) => a - b);
    writeFileSync(join(STRINGS_DIR, `${ROUTE}-${date}.json`), JSON.stringify({
      schema: 1, agency: AGENCY, route: ROUTE, date, base, timeZone: TZ, directionLabels,
      stops: Object.fromEntries(dirs.map(d => [String(d), stopOrder.get(d)!.map(stopInfo).map(x => ({ stopId: x.stopId, name: x.name }))])),
      trips,
    }));
  }
}
if (OBS_OUT) writeFileSync(OBS_OUT, JSON.stringify(windowRuns.map(r => ({ ...r, tripId: rawTripId_(r.tripId) }))));
if (SPEED_OUT || SPEED_SUMMARY_OUT) {
  // The same days and feed checks as every other window figure.
  const kept = speedRuns.filter(t => inGoodDays.has(t.date) && !feedDown(t.departT) && !feedDown(t.departT + t.sec));
  if (SPEED_OUT) writeFileSync(SPEED_OUT, JSON.stringify(kept.map(({ key, departT, sec, date }) => [key, departT, sec, date])));
  if (SPEED_SUMMARY_OUT) writeFileSync(SPEED_SUMMARY_OUT, JSON.stringify(summarizeSpeed([...speedStretchesByPattern.values()].flat(), kept, hourOf)));
}
if (STUCK_OPTIONS_OUT) {
  const nameOf = (id: string) => stopsById.get(id)?.stop_name ?? id;
  // A stop counts as a line end when it is a terminal or turn-back stop, a station or loop stop, near a carhouse, or
  // shares its name with, or is within LINE_END_M of, a terminal or turn-back stop: a short-turn's own stop often
  // isn't the main pattern's (501 at Kingston Rd has two stops of that name). Kept tight: a 300 m radius took in
  // downtown Queen St, whose nearby stops on York, Richmond and Adelaide end other 501 patterns.
  const LINE_END_M = 75;
  const latLon = (id: string): [number, number] | null => {
    const s = stopsById.get(id);
    return s ? [Number(s.stop_lat), Number(s.stop_lon)] : null;
  };
  const endPoints = [...terminalStops, ...turnbackStops].map(latLon).filter((p): p is [number, number] => !!p);
  const endNames = new Set([...terminalStops, ...turnbackStops].map(id => nameOf(id).toLowerCase()));
  const metres = ([a, b]: [number, number], [c, d]: [number, number]) => {
    const x = (d - b) * Math.cos(((a + c) / 2) * Math.PI / 180), y = c - a;
    return Math.sqrt(x * x + y * y) * 111_320;
  };
  const lineEndMemo = new Map<string, boolean>();
  const atLineEnd = (id: string): boolean => {
    let v = lineEndMemo.get(id);
    if (v === undefined) {
      const p = latLon(id);
      v = terminalStops.has(id) || turnbackStops.has(id) || !!stationOrLoop(nameOf(id)) || endNames.has(nameOf(id).toLowerCase())
        || (!!p && (nearCarhouse(p[0], p[1]) || endPoints.some(e => metres(p, e) <= LINE_END_M)));
      lineEndMemo.set(id, v);
    }
    return v;
  };
  const gaps = [...sampleGaps].sort((a, b) => a - b);
  writeFileSync(STUCK_OPTIONS_OUT, JSON.stringify({
    options: STUCK_DRAFT_OPTIONS, medianSampleGapSec: gaps[Math.floor(gaps.length / 2)] ?? null,
    lineEnds: { terminal: [...terminalStops].map(nameOf), turnback: [...turnbackStops].map(nameOf) },
    runs: stuckRuns.filter(r => inGoodDays.has(r.date) && !feedDown(r.t)).map(r => ({
      date: r.date, weekday: ![0, 6].includes(new Date(`${r.date}T12:00:00Z`).getUTCDay()), band: bandForHour(hourOf(r.t)), dir: r.dir,
      // End-of-line layovers are left out: a spell before the first stop, past the last, or next to a line end
      // (atLineEnd above) is a planned wait, not a holdup.
      byOption: r.byOption.map(spells => spells.flatMap(s => {
        const before = [...r.stops].reverse().find(x => x.along <= s.along), after = r.stops.find(x => x.along > s.along);
        if (!before || !after) return [];
        if (atLineEnd(before.stopId) || atLineEnd(after.stopId)) return [];
        return [{ ...s, between: `${nameOf(before.stopId)} → ${nameOf(after.stopId)}` }];
      })),
    })),
  }));
}
if (RUNTIMES_OUT) writeFileSync(RUNTIMES_OUT, JSON.stringify(windowRunTimes.map(r => { const x = r as typeof r & { tripId: string; patternId: string }; return { ...r, tripId: rawTripId_(x.tripId), patternId: rawShapeIdOf(x.patternId) }; })));
console.log(`v3: window ${windowDates.length} days (${windowDates[0]}..${windowDates[windowDates.length - 1]}), runs ${windowRuns.length}, stop passages ${v3.totals.stopPassages}, dropped off-timetable ${delaysExcluded}`);

/** A stop pair as the output writes it: its figures, whether it touches a pattern end, its stop names and its line. */
const segmentOut = (s: (typeof stats)[number]) => ({
  ...s,
  terminal: terminalStops.has(s.fromStopId) || terminalStops.has(s.toStopId),
  fromName: stopsById.get(s.fromStopId)?.stop_name ?? s.fromStopId,
  toName: stopsById.get(s.toStopId)?.stop_name ?? s.toStopId,
  coordinates: segGeom.get(segmentKey(s.fromStopId, s.toStopId)) ?? [],
});
const usedDates = dates;
const result = {
  agency: AGENCY,
  route: ROUTE,
  generatedAt: new Date().toISOString(),
  gtfs: MULTI ? FEEDS.map(f => f.version ?? f.key).join('+') : existsSync(join(GTFS, 'feed_info.txt')) ? readCsv(join(GTFS, 'feed_info.txt'))[0]?.feed_version ?? null : null,
  ...(MULTI ? { gtfsFeeds: FEEDS.map(f => ({ version: f.version, from: f.start, to: f.end })) } : {}),
  dates: usedDates,
  directionLabels,
  // The timetable runs this route entirely as replacement buses (e.g. 503, 507 in fall 2026).
  replacementBuses: trips.length > 0 && trips.every(t => /replacement bus/i.test(t.trip_headsign)),
  // Trip number -> direction, so the live card can place current vehicles (the live feed's trip IDs match this timetable).
  // The position feed's own trip numbers (not the feed-prefixed ids used inside this script), once each.
  tripDirections: Object.fromEntries([...new Set(trips.map(t => t.direction_id))].map(d => [d, [...new Set(trips.filter(t => t.direction_id === d).map(rawTripIdOf))]])),
  runsTotal,
  runsMatched,
  runsUnmatched,
  runsExcluded,
  observations: observations.length,
  headwayWindows: { total: windowsTotal, kept: windowsKept },
  segments: stats.map(segmentOut),
  // CIV-1828: the same stop pairs over the last LIVE_WINDOW_DAYS service dates, good days only (Studio's Live page).
  recent: { dates: recentDates, goodDates: [...recentGood].sort(), segments: recentSegments.map(segmentOut) },
  v2: {
    tripInstances, tripsNotSeen, tripsUnlistedCover, tripsFeedGap, tripsShortExcluded, tripsShortTurned,
    notSeenLabel: 'No vehicle reported under this trip\'s number: N of M scheduled trips. Not a count of cancellations; trips cut short aren\'t included.',
    degradedSnapshots: { empty: degradedEmpty, stale: degradedStale, thin: degradedThin },
    standingStillDroppedForFeed: standingStillDegraded,
    statusLabels: TRIP_STOP_STATUS_LABELS,
    standingStillLabel: 'Stood still 2+ min near this stop (terminals, turn-back points, carhouses, layovers and operator changes left out)',
    missed, shortTurns, standingStill: holdStats,
  },
  sharedSection: sharedSectionStats(terminalStops),
  v3,
  headways: headways.map(h => {
    const to = nextStop.get(`${h.stopId}|${h.directionId}`);
    return { ...h, terminal: terminalStops.has(h.stopId), coordinates: to ? segGeom.get(segmentKey(h.stopId, to)) ?? [] : [] };
  }),
};
writeFileSync(OUT, JSON.stringify(result));

// Gaps through the day (B4 chart): every measured gap at each stop with enough gaps, on the window's good days only
// (CIV-318). A separate file beside the analysis, loaded only when the chart is shown. Per stop: m = minutes after the
// service day's start (GTFS style, so 1 am is 1500), g = the gap in seconds, s = the timetable's typical gap in that stretch of service, seconds.
const gapsOut: Record<string, Record<string, StopGapsRow>> = {};
for (const [key, m] of headwayByStop) {
  const [stopId, dir] = key.split('|');
  const row = stopGapsRow(m.get('all') ?? [], inGoodDays, serviceDayStart);
  if (row) (gapsOut[dir] ??= {})[stopId] = row;
}
writeFileSync(OUT.replace(/-segments\.json$/, '-gaps.json'), JSON.stringify({ schema: 1, agency: AGENCY, route: ROUTE, dates: goodWindowDates, directions: gapsOut }));
console.log(`dates ${usedDates.length} (${usedDates[0]}..${usedDates[usedDates.length - 1]}), runs matched ${runsMatched}/${runsTotal} (no timetable trip: ${runsUnmatched}${runsExcluded ? `, left out on purpose: ${runsExcluded}` : ""}), passes ${observations.length}, segments ${stats.length}, headway windows ${windowsKept}/${windowsTotal}, outages ${outages.length}`);

// The agency page reads one summary of every route's analysis. Any run of this script rebuilds it, and drops it if the
// rebuild fails, so a summary can never be older than the route files beside it (CIV-305).
{
  const dir = dirname(OUT);
  try {
    const { writeAgencySummary } = await import('./live-agency-summary');
    console.log(writeAgencySummary(AGENCY, GTFS, dir));
  } catch (e) {
    rmSync(join(dir, `${AGENCY}-agency.json`), { force: true });
    console.error(`live-segment-delay: could not rebuild the agency summary (${(e as Error).message}); removed the old one so it cannot go stale. Run "npx tsx scripts/live/live-agency-summary.ts ${AGENCY}".`);
  }
}
