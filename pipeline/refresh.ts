#!/usr/bin/env npx tsx
/**
 * refresh.ts — re-download every agency feed and rebuild its artifacts on R2.
 * Usage:
 *   npm run refresh              → all agencies with a feedUrl
 *   npm run refresh -- ttc yrt   → specific slugs only
 *
 * Agencies in a country with zero production-visible agencies (France, Mexico,
 * …) are skipped unless --i-am-launching-country is passed — weekly refresh
 * must not keep rewriting unlaunched-country R2 data by accident. See
 * AGENTS.md § Production Data Rules / pipeline/countryLaunchGate.ts.
 *
 * Release diff gate (releaseDiff.ts, shared with reprocess-derived-artifacts and
 * publish-data-release): an agency is refused when its rebuilt data would lose
 * more than 20% of its live stops, stop points or routes, lose a mode, match
 * another agency's output, become empty, shift headways broadly, or is already
 * expired. Nothing is written for it, its live data and metadata stay as they
 * are, and the rest of the run continues. Pass --allow-drop (with specific
 * slugs) to accept reviewed drops, or --allow <slug>:<flag> to accept one
 * reviewed flag for one agency. The report is written to tmp/release-diff/.
 *
 * The index.json stores feed sources + metadata. Artifact URLs are derived from slug.
 */
import { appendFileSync, readFileSync, writeFileSync, renameSync } from 'fs';
import { pipelineRunDateYmd } from './pipelineTimeZone.js';
import { serviceAnchor } from './serviceDays.js';
import { resolve } from 'path';
import { canRebuildPmtilesAfterRefresh, clearDataRefreshHandoff, writeDataRefreshMarker, writeRefreshRunResult, type RefreshAgencyStatus } from './dataRefreshMarker.js';
// loadEnv first so shared/config sees staging R2_PUBLIC_URL
import { LOADED_ENV_FILE, isProductionPublicR2Bucket } from './loadEnv.js';
import { r2Put, r2Get, r2PutArchive, r2PutArchiveJson, r2GetArchive, r2GetArchiveBuffer, r2ListArchiveObjects, rawFeedArchiveKey, rawFeedDigest } from './r2.js';
import { GtfsValidationError, type GtfsPreprocessSetting } from './process-core.js';
import { validationErrorLines } from './validation.js';
import { loadSupplementalFeeds, processAgencyFeeds, supplementalArchiveStem, type SupplementalFeed } from './agencyFeeds.js';
import { serviceWeekKey } from './serviceWeekKey.js';
import { watchKeyForSlug } from './watchedTripFlags.js';
import { buildAgencyIndex } from './agencyIndex.js';
import { extractNightServiceRoutes, mergeNightServiceIndex, type NightServiceIndexFile, type NightServiceRouteEntry } from './nightServiceIndex.js';
import type { HeadwayByPeriod } from '../shared/config.js';
import { loadFareOverrides, manualBaseFareFor } from './fareOverrides.js';
import { configFromIndexEntry } from '../shared/agencyRegistryName.js';
import { downloadFeed, feedSetSha256, peekAgencyNames, peekFeedInfo, pickFeedSource, timetableContentKey, zipContentKey } from './feedPeek.js';
import { runWithConcurrency, todayUtcIsoDate } from './utils.js';
import {
  clearOverrideUserFacingOnFeedChange,
  formatOverrideUserFacingClearedLog,
  formatOverrideResolvedLog,
  reconcileExcludeRouteShortNames,
  routeShortNamesInGtfsZip,
  upstreamFeedChanged,
} from './overrideAudit.js';
import { logGateRun } from './gateHoldLog.js';
import { configNames } from './agencyIdentity.js';
import type { AgencyIdPick } from './filterGtfs.js';
import { readFeedReviewHistory, reviewStatusForNewFeed } from './feedReview.js';
import { compareStopSnapshots, formatStopAuditLog, type AuditedStop } from './stopAudit.js';
import { feedContentsChanged, feedFileDate, feedPeriodStart, isNewFeedFile, lowerStoredFeedExpiry, candidateIsOlderThanActive, shouldClearStaged, decideRefreshSkipUnchanged, rawArchiveKeyDigest, isFeedExpired, markFeedStale, shouldSkipAllExpiredFeeds, shouldStampFeedMeta, stampFeedMeta, refreshedFeedExpiry, routeLineCount, stampSupplementalFeedMeta, isPlaceholderFeedEnd, stampNoFeedEnd, stampTimetableChange, stampReplacedTimetable } from './refreshMeta.js';
import {
  COUNTRY_LAUNCH_FLAG,
  isCountryLaunchBlocked,
  resolveAgencyCountry,
  type AgencyCountrySource,
} from './countryLaunchGate.js';
import { buildHiddenRoutesForAgency, mergeHiddenRoutes, type HiddenRoutesFile, type HiddenRouteRecord } from './hiddenRoutes.js';
import { rescoreFeedQuality, type FeedQuality } from '../shared/feedQuality.js';
import { historyHeadlineWins } from './historyHeadlinePick.js';
import { historyNoTripPeriods, type NoTripPeriodsByRoute } from './noTripPeriods.js';
import { historyRouteKey } from './historyRouteKey.js';
import { baselineFingerprint, buildV2Routes, fingerprintChanged, fingerprintOf, historyV2Enabled, r2ArchiveSink, historyListLowEnd, historyListLowEndByPeriod, type LatestRouteEntry } from './historyV2.js';
import { historyV2InputFor, writeRefreshSidecar, type HistoryV2Input } from './historyRefreshSidecar.js';
import { historySupersedeEnabled } from './historyV2Flag.js';
import { historyGeometryForRoute } from './historyGeometry.js';
import { agencyTodayYmd, type SupplementalFeedMeta } from '../shared/feedAvailability.js';
import { recordFeedCheck, type FeedCheckFields } from './feedCheckTracking.js';
import { buildFeedCandidates, type FeedCandidate } from './feedSourceCandidates.js';
import { resolveFeedUrl } from './feedUrl.js';
import { ROUTE_ARTIFACT_SCHEMA_VERSION } from '../shared/artifactSchema.js';
import { newestArchivedZipStem, peekFeedDates, zipFileDate } from './archiveSelection.js';
import { tryArchiveUnchangedFeed } from './archiveIfMissing.js';
import { futureFeedHoldUntil, heldFeedSummary } from './futureFeedHold.js';
import { resolveAgencyTimezone } from '../shared/agencyTimezone.js';
import {
  acceptSameSeason,
  applyOverrides,
  blockReason,
  buildGateReport,
  evaluateRun,
  formatGateSummary,
  gateRunId,
  hasRedHeadwayShift,
  parseGateOverrides,
  releaseBaselineReader,
  sameSeasonMatch,
  summarizeArtifact,
  unknownOverrideSlugs,
  writeGateReport,
  ALLOW_DROP_FLAG,
  type GateFlag,
  type ArtifactSummary,
  type GatePeer,
  type RegistryAgency,
  type SameSeasonSource,
} from './releaseDiff.js';
import { coversDate, sameDateLastYear, sameSeasonCandidates } from './sameSeasonFeed.js';
import { assertKnownFlags } from './cliFlags.js';
import { timetableUploadOn } from './runArtifacts.js';

console.log(`  env: ${LOADED_ENV_FILE} (bucket=${process.env.R2_BUCKET_NAME ?? '?'}${isProductionPublicR2Bucket() ? ' [PRODUCTION]' : ' [non-prod]'})`);

if (!process.env.R2_ACCESS_KEY_ID) {
  console.error('Missing R2 credentials. Add R2_* vars to .env.local or .env.staging');
  process.exit(1);
}

const FLAG_ARGS = new Set(['--force', COUNTRY_LAUNCH_FLAG]);
// --allow <slug>:<flag> and --allow-drop are pulled out first so they are never read as slugs.
assertKnownFlags(process.argv.slice(2), { '--force': 'flag', '--i-am-launching-country': 'flag', '--allow-drop': 'flag', '--allow': 'value' }); // CIV-3017: a mistyped flag must not turn into a real write
const gateOverrides = parseGateOverrides(process.argv.slice(2));
const rawArgs = gateOverrides.rest;
const forceRefresh = rawArgs.includes('--force');
const forceCountryLaunch = rawArgs.includes(COUNTRY_LAUNCH_FLAG);
const onlySlugs = rawArgs.filter(a => !FLAG_ARGS.has(a));

// Release diff gate state for this run: registry for duplicate peers, outputs
// already gated (their new data is what peers will see), cached live summaries
// and every flag raised, for the report.
let gateRegistry: RegistryAgency[] = [];
const gateRunPeers: GatePeer[] = [];
const gateFlags: GateFlag[] = [];
const gateChecked: string[] = [];
// The baseline is the public release's copy, never a top-level file a failed run may have rewritten (CIV-522).
const readRefreshLive = releaseBaselineReader(r2Get);

function writeJsonAtomically(filePath: string, value: unknown): void {
  const tempPath = `${filePath}.tmp-${process.pid}`;
  writeFileSync(tempPath, `${JSON.stringify(value, null, 2)}\n`);
  renameSync(tempPath, filePath);
}

// All agencies with a feedUrl get history snapshots — no manual opt-in needed.

interface RouteSummary {
  headway: number;
  tier: string | null;
  routeLongName?: string;
  headwayByPeriod?: HeadwayByPeriod;
  /** CIV-555: the route's shared-stretch value (historyListLowEnd), when better than the headway, and per period. */
  trunkHeadway?: number;
  trunkHeadwayByPeriod?: HeadwayByPeriod;
}

interface RefreshAgencyResult {
  summary: string;
  processed?: boolean;
  stale?: boolean;
  refused?: boolean;
  /** #1251: every source was rejected (failed, empty or invalid); the run summary names these loudly. */
  noUsableSource?: string;
  hiddenRoutes?: HiddenRouteRecord[];
}

/**
 * History v2 is an explicit opt-in (ATLAS_HISTORY_V2=1): it writes an immutable sidecar
 * history-v2/{slug}/{periodKey}.json to the archive bucket and adds weekday/sat/sun
 * fingerprints to latest.json. Off by default, so a normal refresh writes exactly what it did.
 */
async function writeHistorySnapshot(slug: string, geojson: string, feedExpiry: string | null, feedVersion: string | null, v2Input?: HistoryV2Input, noTripPeriodsByRoute?: NoTripPeriodsByRoute): Promise<string> {
  const fc = JSON.parse(geojson) as { features: Array<{ properties: Record<string, unknown> }> };
  // CIV-471: the weekday periods each route runs no trip at all; History reads them for "No midday buses".
  const noTrips = historyNoTripPeriods(fc.features, p => historyRouteKey(p), noTripPeriodsByRoute);
  const current: Record<string, RouteSummary> = {};
  for (const f of fc.features) {
    const p = f.properties;
    if (p.day !== 'Weekday' || p.directionId !== 0) continue;
    const sn = historyRouteKey(p);
    if (!sn) continue;
    const h = p.headway != null ? Number(p.headway) : null;
    if (h == null) continue;
    const t = p.tier != null ? String(p.tier) : null;
    const ln = p.routeLongName ? String(p.routeLongName) : undefined;
    const byp = p.headwayByPeriod as HeadwayByPeriod | undefined;
    // CIV-1081: a feature with period values beats one with none (historyHeadlinePick.ts).
    if (historyHeadlineWins({ headway: h, headwayByPeriod: byp }, current[sn])) {
      current[sn] = {
        headway: h, tier: t,
        routeLongName: ln ?? current[sn]?.routeLongName,
        headwayByPeriod: byp ?? undefined,
      };
    }
  }
  // CIV-555: each route's shared-stretch value from all its Weekday features, for History's "every 8–60".
  const weekdayByRoute = new Map<string, Array<Record<string, unknown>>>();
  for (const f of fc.features) {
    if (f.properties.day !== 'Weekday') continue;
    const sn = historyRouteKey(f.properties);
    if (sn && current[sn]) (weekdayByRoute.get(sn) ?? weekdayByRoute.set(sn, []).get(sn)!).push(f.properties);
  }
  for (const [sn, route] of Object.entries(current)) {
    const t = historyListLowEnd(weekdayByRoute.get(sn) ?? []);
    if (t != null && t < route.headway) route.trunkHeadway = t;
    const tp = historyListLowEndByPeriod(weekdayByRoute.get(sn) ?? [], route.headwayByPeriod);
    if (tp) route.trunkHeadwayByPeriod = tp;
  }

  // Load previous headways from agency-level latest.json (compact baseline for diffing).
  const latestKey = `history/${slug}/latest.json`;
  let prev: Record<string, LatestRouteEntry & { headway: number }> = {};
  try {
    const raw = await r2GetArchive(latestKey);
    if (raw) prev = JSON.parse(raw).routes ?? {};
  } catch { /* first run for this agency */ }

  // Key by feed_end_date (distinct service period). Fallback to feed_version, then today.
  const periodKey = feedExpiry ?? feedVersion ?? new Date().toISOString().slice(0, 10);
  const processedAt = new Date().toISOString();
  const changed: string[] = [];

  let v2Routes: ReturnType<typeof buildV2Routes>['routes'] | undefined;
  let collisionNote = '';
  if (v2Input) {
    const r2 = await import('./r2.js');
    const written = await writeRefreshSidecar(slug, periodKey, fc.features, v2Input, { sink: await r2ArchiveSink(), peek: key => r2.r2GetArchive(key), list: prefix => r2.r2ListArchive(prefix), supersede: historySupersedeEnabled() });
    v2Routes = written.routes;
    collisionNote = written.note;
  }

  // Collect per-route writes — only for routes whose headway changed.
  const routeWrites: Array<() => Promise<void>> = [];
  for (const [routeShortName, route] of Object.entries(current)) {
    const prevHeadway = prev[routeShortName]?.headway ?? null;
    // v2: a change is a different weekday/sat/sun headline; unknown (including any old
    // baseline) is a wildcard, so old -> new is not a change by itself.
    const unchanged = v2Routes && v2Routes[routeShortName]
      ? prev[routeShortName] !== undefined && !fingerprintChanged(baselineFingerprint(prev[routeShortName]), fingerprintOf(v2Routes[routeShortName]))
      : prevHeadway !== null && prevHeadway === route.headway;
    if (unchanged) continue;
    changed.push(routeShortName);
    const key = `history/${slug}/${routeShortName}/${periodKey}.json`;
    // Capture the route's geometry at this historical period for map rendering in History app (AI-162, AI-161)
    // Only a real line is stored; routes with no map shape (Point features) store null.
    const geometry = historyGeometryForRoute(fc.features, routeShortName);
    const body = JSON.stringify({ headway: route.headway, prevHeadway, tier: route.tier, routeLongName: route.routeLongName ?? null, headwayByPeriod: route.headwayByPeriod ?? null, ...(route.trunkHeadway != null ? { trunkHeadway: route.trunkHeadway } : {}), ...(route.trunkHeadwayByPeriod ? { trunkHeadwayByPeriod: route.trunkHeadwayByPeriod } : {}), noTripPeriods: noTrips[routeShortName] ?? null, geometry, processedAt });
    routeWrites.push(() => r2PutArchiveJson(key, body));
  }

  // Flush in chunks of 20 to avoid overwhelming R2 on first run for large agencies (e.g. TTC).
  const CHUNK = 20;
  for (let i = 0; i < routeWrites.length; i += CHUNK) {
    await Promise.all(routeWrites.slice(i, i + CHUNK).map(fn => fn()));
  }

  // Always update latest.json as the baseline for the next diff.
  await r2PutArchiveJson(latestKey, JSON.stringify({
    processedAt,
    routes: Object.fromEntries(Object.entries(current).map(([sn, r]) => {
      const rec = v2Routes?.[sn];
      if (!rec) return [sn, { headway: r.headway }];
      const fp = fingerprintOf(rec);
      return [sn, { headway: r.headway, v: 2, wk: fp.wk, sat: fp.sat, sun: fp.sun }];
    })),
  }));

  if (changed.length === 0) return `unchanged${collisionNote}`;
  return `${changed.length} route${changed.length !== 1 ? 's' : ''} changed (${changed.slice(0, 4).join(', ')}${changed.length > 4 ? '…' : ''})${collisionNote}`;
}

interface AgencyEntry {
  slug: string;
  name: string;
  region?: string | null;
  center: [number, number];
  timezone?: string | null;
  timezoneOverride?: string;
  url: string;
  stopsUrl: string;
  corridorsUrl?: string;
  feedUrl: string | null;
  feedFallbackUrls?: string[];
  feedApiKeyEnvVar?: string;
  feedApiKeyParam?: string;
  mdbFeedUrl?: string | null;
  supplementalFeedUrls?: string[];
  /** CIV-1485: the History sidecar keeps route_desc for routes with no long name (historyRefreshSidecar). */
  historyNameFromDesc?: boolean;
  lastSupplementalFeeds?: SupplementalFeedMeta[];
  lastFeedExpiry?: string | null;
  lastPeekedExpiry?: string | null;
  lastFeedStart?: string | null;
  lastFeedVersion?: string | null;
  /** Archive key of the zip the live artifacts came from; its hash decides "unchanged" (#1423). */
  lastRawArchiveKey?: string | null;
  /** The processed zip's content key (zipContentKey), compared before the byte hash (#1423). */
  lastFeedContentKey?: string | null;
  lastRefreshedAt?: string | null;
  lastFeedCheckAt?: string | null;
  /** A fetched timetable starting on this date waits until then (#1144). */
  heldFeedStart?: string | null;
  /** CIV-1223: the zips the release gate last refused, so the daily check doesn't start the same refresh again. */
  refusedFeedSha256?: string | null;
  /**
   * CIV-2335: the refresh on `refreshedAt` let a red headway-shift through because the output matched the
   * feed from the same date last year; publish-data-release accepts that flag while lastRefreshedAt matches.
   */
  sameSeasonMatch?: (SameSeasonSource & { refreshedAt: string }) | null;
  /** CIV-1011 stage 4: the picked week's key at the last refresh (serviceWeekKey). */
  lastServiceWeek?: string | null;
  /** When Atlas first obtained the current main feed file (YYYYMMDD). */
  feedObtainedAt?: string | null;
  /** CIV-3115: no real end date, the timetable's key and when it last changed (refreshMeta FeedMetaFields). */
  noFeedEnd?: boolean;
  lastTimetableKey?: string | null;
  timetableChangedAt?: string | null;
  expiredFeedCheckCount?: number;
  expiredFeedCheckSince?: string | null;
  expiredFeedCheckExpiry?: string | null;
  agencyId?: AgencyIdPick;
  routeTypes?: number[];
  agencyName?: string;
  preprocess?: GtfsPreprocessSetting;
  excludeRouteShortNames?: string[];
  excludeTripHeadsigns?: string[];
  skipLetterSuffixMerge?: boolean;
  mergeEquivalentShapeVariants?: boolean;
  mergeEquivalentShapeVariantsAllModes?: boolean;
  mergeEquivalentShapeVariantsRouteTypes?: string[];
  keepLongShapeJumps?: boolean;
  skipClusteredJumpRepair?: boolean;
  poolSingleTripShapes?: boolean;
  mergeIdenticalShapeIds?: boolean;
  referenceDateFromRunDate?: boolean;
  skipBlockTripHeadways?: boolean;
  nextServiceDatesFeedUrls?: string[];
  nextServiceDatesSkipWeekendEvents?: boolean;
  staged?: boolean;
  hiddenInProduction?: boolean;
  fare?: number;
  issueUrl?: string;
  issueUrls?: string[];
  overrideNote?: string;
  overrideNoteRoutes?: string[];
  feedReviewStatus?: 'review' | 'verified';
  /** CIV-828: a hand-set feed_version whose file shows the "still being verified" notice; any other file retires it. */
  reviewFeedVersion?: string;
  lastFeedSourceKind?: FeedCandidate['kind'] | null;
  lastFeedSourceUrl?: string | null;
  feedQuality?: FeedQuality;
}

type GeoJsonFc = { type: string; features: unknown[] };

/** #1423: the newest archived zip's stem for an agency with no recorded key; null when the archive is empty or unreadable. */
async function newestArchivedRawKey(agency: AgencyEntry, todayYmd: string): Promise<string | null> {
  try {
    return newestArchivedZipStem(await r2ListArchiveObjects(`gtfs/archive/${agency.slug}/`), agency, todayYmd);
  } catch {
    return null;
  }
}

/**
 * CIV-2335: read the agency's archived feed from the same date last year and compare it with the new
 * output (sameSeasonMatch). Returns the feed it matched, or null (no live output, no archived zip for
 * that date, or no match). Read-only; any failure leaves the hold as it was.
 */
async function sameSeasonCheck(agency: AgencyEntry, next: ArtifactSummary, writeLog: (msg: string) => void): Promise<SameSeasonSource | null> {
  try {
    const live = await readRefreshLive(agency.slug);
    if (!live) return null;
    const target = sameDateLastYear(serviceAnchor());
    const keys = sameSeasonCandidates(agency.slug, await r2ListArchiveObjects(`gtfs/archive/${agency.slug}/`), target);
    // Of the zips in force that day, the latest issued (latest first service date): a fall timetable
    // and the winter one that replaced it can both list the date.
    let best: { key: string; buf: Buffer; start: string } | null = null;
    for (const key of keys) {
      const buf = await r2GetArchiveBuffer(key);
      if (!buf) continue;
      const dates = await peekFeedDates(buf, agency.excludeRouteShortNames);
      if (coversDate(dates, target) && (!best || dates.feedStart! > best.start)) best = { key, buf, start: dates.feedStart! };
    }
    if (best) {
      const { key, buf } = best;
      // The main feed alone, read at last year's date: supplemental zips are not archived by date.
      const old = await processAgencyFeeds(buf, [], { ...agency, supplementalFeedUrls: [] }, { serviceAnchor: target, force: false });
      const match = sameSeasonMatch(live, summarizeArtifact(old.geojson, old.stopsJson, agency.slug), next);
      writeLog(`\n  [info] same season last year (${key}, read at ${target}): ${match.matched
        ? `all ${match.checked} shifted cells match`
        : `${match.unmatched.length} of ${match.checked} shifted cells differ (${match.unmatched.slice(0, 3).join('; ')}${match.unmatched.length > 3 ? '; ...' : ''})`}\n  `);
      return match.matched ? { feed: key, readAt: target } : null;
    }
    writeLog(`\n  [info] same season last year: no archived feed covers ${target}\n  `);
  } catch (err) {
    writeLog(`\n  [warn] same season last year: check failed (${err instanceof Error ? err.message : err})\n  `);
  }
  return null;
}

async function refreshAgency(
  agency: AgencyEntry,
  manualBaseFareOverride?: number,
  logger?: { log: (msg: string) => void },
  nightServiceCollector?: NightServiceRouteEntry[],
): Promise<RefreshAgencyResult> {
  if (!agency.feedUrl) {
    return { summary: 'skipped (no feedUrl)' };
  }

  const writeLog = (msg: string) => {
    if (logger) {
      logger.log(msg);
    } else {
      process.stdout.write(msg);
    }
  };

  // Skip processing if the feed hasn't changed since last refresh.
  // Primary key: feed_end_date. Fallback: feed_version (for agencies without feed_info expiry).
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  // Whether a feed has ended is read in the agency's local date (agencyTodayYmd); `today` stays the record date.
  const expiryToday = agencyTodayYmd(agency);
  const configuredFeedUrl = resolveFeedUrl(agency.feedUrl, agency.feedApiKeyEnvVar, agency.feedApiKeyParam);
  const feedCandidates = buildFeedCandidates(configuredFeedUrl, agency.mdbFeedUrl, agency.feedFallbackUrls);
  const picked = await pickFeedSource(feedCandidates, { download: downloadFeed, expiryToday, log: writeLog });
  let buf = picked.buf;
  let peekedExpiry = picked.peekedExpiry;
  let peekedVersion = picked.peekedVersion;
  const selectedCandidate = picked.selectedCandidate;
  const firstCandidateError = picked.firstCandidateError;

  if (!buf || !selectedCandidate) {
    const reason = firstCandidateError?.message ?? `no usable feed source for ${agency.slug}`;
    markFeedStale(agency, { reason, todayYmd: today });
    writeLog(`\n  [warn] refresh unavailable (${reason}) — retaining the last good artifact\n`);
    return { summary: `stale (feed unavailable: ${reason})`, stale: true, noUsableSource: reason };
  }
  if (selectedCandidate.kind !== 'configured' || selectedCandidate.url !== configuredFeedUrl) {
    writeLog(`\n  [info] using ${selectedCandidate.kind} source: ${selectedCandidate.url}\n`);
  }

  agency.lastFeedSourceKind = selectedCandidate.kind;
  try {
    const sourceUrl = new URL(selectedCandidate.url);
    if (agency.feedApiKeyEnvVar) sourceUrl.searchParams.delete(agency.feedApiKeyParam ?? 'api_key');
    agency.lastFeedSourceUrl = sourceUrl.toString();
  } catch {
    agency.lastFeedSourceUrl = selectedCandidate.url;
  }

  recordFeedCheck(agency as FeedCheckFields, { feedExpiry: peekedExpiry, todayYmd: today, expiryTodayYmd: expiryToday });

  if (peekedExpiry && isFeedExpired(peekedExpiry, expiryToday)) {
    const expDate = `${peekedExpiry.slice(0, 4)}-${peekedExpiry.slice(4, 6)}-${peekedExpiry.slice(6, 8)}`;
    const daysAgo = Math.round((Date.now() - new Date(expDate).getTime()) / 86_400_000);
    writeLog(`\n  [warn] feed expired ${daysAgo}d ago (${expDate}) — update the feedUrl\n  `);
  }

  // #1144: a timetable that hasn't started waits while the current one still runs. The zip is
  // archived and the agency marked, so the run on its start date (heldFeedsDue) processes it.
  const peekedDates = await peekFeedDates(buf, agency.excludeRouteShortNames);
  const { feedStart: peekedStart, feedExpiry: peekedCalendarEnd, feedInfoEnd: peekedFeedInfoEnd, calendarOnlyEnd: peekedCalendarOnlyEnd } = peekedDates;
  const peekedPeriodStart = feedPeriodStart(peekedDates);
  const heldUntil = futureFeedHoldUntil({ feedStart: peekedStart, todayYmd: expiryToday, liveFeedExpiry: agency.lastFeedExpiry });
  if (heldUntil) {
    agency.heldFeedStart = heldUntil;
    await tryArchiveUnchangedFeed(agency.slug, buf, peekedExpiry, peekedVersion, writeLog);
    writeLog(`\n  [info] ${heldFeedSummary(heldUntil)}\n  `);
    return { summary: heldFeedSummary(heldUntil) };
  }

  const hasSupplementals = (agency.supplementalFeedUrls?.length ?? 0) > 0;
  const supplementalFeeds: Array<SupplementalFeed & {
    feedExpiry: string | null;
    feedVersion: string | null;
  }> = [];

  // Download and inspect every part before rebuilding anything. A primary feed
  // can be expired while a supplemental feed is still current, so only skip
  // when all dated parts have ended.
  if (hasSupplementals) {
    let loaded: SupplementalFeed[];
    try {
      loaded = await loadSupplementalFeeds(agency, downloadFeed);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      markFeedStale(agency, { reason, todayYmd: today });
      writeLog(`\n  [warn] ${reason} — retaining the last good artifact\n`);
      return { summary: `stale (${reason})`, stale: true };
    }
    for (const feed of loaded) {
      const { feedExpiry, feedVersion } = await peekFeedInfo(feed.buf);
      supplementalFeeds.push({ ...feed, feedExpiry, feedVersion });
    }
  }

  if (!forceRefresh && shouldSkipAllExpiredFeeds(
    [peekedExpiry, ...supplementalFeeds.map(feed => feed.feedExpiry)],
    expiryToday,
  )) {
    const reason = `all available feeds expired (latest ${peekedExpiry ?? 'unknown'})`;
    markFeedStale(agency, { reason, todayYmd: today });
    // CIV-3926: an ended feed newer than the timetable on show ends that timetable too.
    if (!hasSupplementals && stampReplacedTimetable(agency, { candidateExpiry: peekedExpiry, candidateStart: peekedPeriodStart })) {
      writeLog(`\n  [warn] the timetable on show was replaced by one that ended ${peekedExpiry}; recorded as ended\n`);
    }
    writeLog(`\n  [warn] ${reason} — retaining the last good artifact\n`);
    return { summary: `stale (${reason})`, stale: true };
  }

  if (!forceRefresh && candidateIsOlderThanActive({
    candidateExpiry: peekedExpiry, candidateStart: peekedPeriodStart, existingExpiry: agency.lastFeedExpiry,
    existingStart: agency.lastFeedStart, existingObtainedAt: agency.feedObtainedAt,
    existingPeekedExpiry: agency.lastPeekedExpiry, recordedAt: agency.lastRefreshedAt, todayYmd: today,
  })) {
    writeLog(`\n  [warn] downloaded feed is older than the active snapshot (${peekedExpiry ?? 'unknown'} < ${agency.lastFeedExpiry}); keeping the active snapshot\n  `);
    return { summary: `skipped (older feed: ${peekedExpiry ?? 'unknown'})` };
  }

  // #1429: one "did the feed change" answer, from the zip's contents when recorded, for the obtained
  // date, the review flag and the override note below (the skip check reads the same keys).
  const feedContentKey = zipContentKey(buf);
  // CIV-3115: the timetable's own key (trips and stop times), for when it last changed.
  const timetableKey = timetableContentKey(buf);
  const feedDigest = rawFeedDigest(buf);
  const contentsChanged = feedContentsChanged({
    contentKey: feedContentKey, lastFeedContentKey: agency.lastFeedContentKey,
    zipDigest: feedDigest, lastRawArchiveKey: agency.lastRawArchiveKey,
  })?.changed ?? null;
  // CIV-1011 safeguard: when Atlas first obtained this file. A new file is obtained today; an
  // unchanged one keeps its recorded date, else the zip's own date (#1253).
  const newFile = isNewFeedFile(agency, peekedExpiry, peekedVersion, contentsChanged);
  // The run date in the pipeline's time zone, as the picker's anchor reads it (CIV-1101), not UTC `today`.
  const runDate = pipelineRunDateYmd();
  const feedObtainedAt = feedFileDate({
    newFile, runDate, feedObtainedAt: agency.feedObtainedAt,
    zipDate: newFile || agency.feedObtainedAt ? null : await zipFileDate(buf, runDate),
  });
  // CIV-1011 stage 4: the week the map reads moves with the run date, so an unchanged zip whose
  // picked week moved is reprocessed.
  // #2127: an agency named in a watched-speed entry also reprocesses when its entries changed, so the warning marks reach it.
  const baseWeek = await serviceWeekKey(buf);
  const watchKey = watchKeyForSlug(agency.slug);
  const serviceWeek = baseWeek && watchKey ? `${baseWeek}+w${watchKey}` : baseWeek;
  const skipDecision = decideRefreshSkipUnchanged({
    forceRefresh,
    hasSupplementals,
    feedExpired: isFeedExpired(peekedExpiry, expiryToday),
    peekedExpiry,
    peekedVersion,
    lastFeedExpiry: agency.lastFeedExpiry,
    lastPeekedExpiry: agency.lastPeekedExpiry,
    lastFeedVersion: agency.lastFeedVersion,
    referenceDateFromRunDate: agency.referenceDateFromRunDate,
    serviceWeek,
    lastServiceWeek: agency.lastServiceWeek,
    zipDigest: feedDigest,
    lastRawArchiveKey: agency.lastRawArchiveKey,
    archivedRawKey: rawArchiveKeyDigest(agency.lastRawArchiveKey) ? null : await newestArchivedRawKey(agency, expiryToday),
    contentKey: feedContentKey,
    lastFeedContentKey: agency.lastFeedContentKey,
  });
  if (skipDecision.skip) {
    // A current feed can still have a legacy processed artifact. Do not let
    // skip-if-unchanged preserve an artifact that the PMTiles builder cannot
    // safely consume.
    let artifactNeedsReprocess = false;
    try {
      const artifact = await r2Get(`atlas/${agency.slug}.json`);
      if (!artifact) {
        artifactNeedsReprocess = true;
      } else {
        const parsed = JSON.parse(artifact) as { atlasSchemaVersion?: number };
        artifactNeedsReprocess = parsed.atlasSchemaVersion !== ROUTE_ARTIFACT_SCHEMA_VERSION;
      }
    } catch {
      artifactNeedsReprocess = true;
    }
    if (!artifactNeedsReprocess) {
      await tryArchiveUnchangedFeed(agency.slug, buf, peekedExpiry, peekedVersion, writeLog);
      // The feed is unchanged, but the expiry rule may not be (CIV-443): record what it gives now.
      const previousExpiry = lowerStoredFeedExpiry(agency, {
        feedInfoEnd: peekedFeedInfoEnd ?? null, calendarEnd: peekedCalendarEnd ?? null, calendarOnlyEnd: peekedCalendarOnlyEnd ?? null, todayYmd: todayUtcIsoDate(),
      });
      if (previousExpiry) writeLog(`\n  [info] recorded expiry ${previousExpiry} -> ${agency.lastFeedExpiry} (the feed's own end date under today's rule)\n  `);
      // CIV-3115: an unchanged feed still records whether it gives an end date and when its timetable last changed.
      stampNoFeedEnd(agency, isPlaceholderFeedEnd(peekedFeedInfoEnd ?? null, peekedCalendarEnd ?? null, todayUtcIsoDate(), peekedCalendarOnlyEnd ?? null));
      stampTimetableChange(agency, timetableKey, runDate, feedObtainedAt);
      return { summary: skipDecision.reason };
    }
    writeLog(`\n  ${agency.slug.padEnd(12)} ... reprocessing (current feed, legacy or missing route artifact)\n`);
  }

  // A drop-guard refusal must leave the agency's metadata exactly as it was.
  const agencyBeforeRebuild = structuredClone(agency);
  const clearedOverrideNote = clearOverrideUserFacingOnFeedChange(agency, peekedExpiry, peekedVersion, contentsChanged);
  const feedChanged = upstreamFeedChanged(agency, peekedExpiry, peekedVersion, contentsChanged);
  if (feedChanged) {
    agency.feedReviewStatus = reviewStatusForNewFeed(readFeedReviewHistory().agencies[agency.slug] ?? [], agency.reviewFeedVersion, peekedVersion);
    // CIV-828: the hand-set version is for one file; a different file retires it.
    if (agency.reviewFeedVersion && agency.reviewFeedVersion !== peekedVersion) delete agency.reviewFeedVersion;
  }
  if (clearedOverrideNote) {
    writeLog(`\n  ${formatOverrideUserFacingClearedLog(agency.slug)}\n  `);
  }

  // When the feed file changed, warn if excluded routes may no longer need overrides.
  if (agency.excludeRouteShortNames?.length) {
    const present = await routeShortNamesInGtfsZip(buf);
    const { resolved } = reconcileExcludeRouteShortNames(present, agency.excludeRouteShortNames);
    if (resolved.length > 0) {
      writeLog(`\n  ${formatOverrideResolvedLog(agency.slug, resolved, agency.issueUrl)}\n  `);
    }
  }

  let primary;
  try {
    // Main feed plus every supplemental (e.g. a separate rail zip), merged and
    // schema-stamped in one shared place. Skip-if-unchanged only checks the
    // primary feed; supplemental feeds always reprocess.
    primary = await processAgencyFeeds(buf, supplementalFeeds, agency, {
      manualBaseFare: manualBaseFareOverride,
      fileDate: feedObtainedAt,
      // Soft: skip this agency rather than aborting the whole weekly refresh.
      // process CLI fails hard unless --force.
      force: false,
    });
  } catch (err) {
    if (err instanceof GtfsValidationError) {
      writeLog(`  [warn] GTFS validation failed (${err.report.errors} error(s)) — skipping update\n`);
      // CIV-3620 (#2047): name each error, so a stale agency's cause can be read from the run log (Duluth failed 7 runs with no detail).
      for (const line of validationErrorLines(err.report)) writeLog(`    ${line}\n`);
      // Do not stamp lastFeed* — leave previous metadata so a later good feed can run.
      markFeedStale(agency, { reason: `GTFS validation failed (${err.report.errors} error(s))`, todayYmd: today });
      return { summary: 'stale (GTFS validation failed)', stale: true };
    }
    throw err;
  }
  for (const { url, featureCount: suppCount } of primary.supplementalFeatureCounts) {
    writeLog(`\n    ↳ ${url.slice(url.lastIndexOf('/') + 1)} +${suppCount} features`);
  }
  if (primary.supplementalFeatureCounts.length) writeLog('\n    ');

  const { geojson, corridorsGeojson, stopsJson, tripsJson, stopsMetaJson, timetableJson, sectionsJson, featureCount } = primary;
  const { feedExpiry, feedVersion, timezone } = primary;
  agency.feedQuality = primary.feedQuality;
  agency.timezone = resolveAgencyTimezone(timezone, agency);

  // Stop points count as features, so check route lines too: a stops-only result was
  // stamped "current" with 0 routes (#634).
  const noRoutes = featureCount === 0 || routeLineCount(geojson) === 0;
  if (noRoutes) {
    // Do not stamp lastFeedExpiry / lastFeedVersion / lastRefreshedAt — that made
    // skip-if-unchanged treat a permanently-empty extract as "healthy" and never retry.
    const reason = featureCount === 0 ? 'pipeline produced 0 features' : 'pipeline produced 0 route lines';
    writeLog(`  [warn] ${reason} — retaining the last good artifact (flex/microtransit feed?)\n`);
    markFeedStale(agency, { reason, todayYmd: today });
    return { summary: `stale (${reason})`, stale: true };
  }

  // Release diff gate (shared with reprocess and publish): checked before
  // anything is written, so a refused agency keeps its live artifacts, archive
  // and metadata unchanged.
  const next = summarizeArtifact(geojson, stopsJson, agency.slug);
  // Dates of the routes Atlas keeps (excluded routes' services left out, #1140), for the gate and the
  // recorded expiry. lastPeekedExpiry stays the raw zip's, which the next refresh compares against.
  const { feedStart, feedExpiry: keptCalendarExpiry, calendarOnlyEnd, feedContact } = await peekFeedDates(buf, agency.excludeRouteShortNames);
  // The end this refresh records (#1304): an expired feed is refused here and keeps its live file.
  const serviceEnd = refreshedFeedExpiry({ feedExpiry, peekedExpiry, todayYmd: todayUtcIsoDate(), calendarExpiry: keptCalendarExpiry, calendarOnlyEnd });
  let agencyFlags = await evaluateRun({
    candidates: [{
      slug: agency.slug,
      next,
      service: { start: feedStart, end: serviceEnd, calendarEnd: keptCalendarExpiry, liveFeedExpiry: agencyBeforeRebuild.lastFeedExpiry, contact: feedContact },
      // CIV-3282: the feed must be this agency's (its stops around the configured center, its agency_name one of ours).
      home: { center: agency.center, names: configNames(agency as unknown as Record<string, unknown>), feedAgencyNames: await peekAgencyNames(buf, agency.agencyId) },
    }],
    getLive: readRefreshLive,
    registry: gateRegistry,
    todayYmd: expiryToday,
    allowMissingLive: true,
    extraPeers: [...gateRunPeers],
  });
  // CIV-2335: a red headway-shift that matches the agency's feed from the same date last year is the
  // season changing (ski, school terms), so it goes through as yellow; with no such feed it stays held.
  let sameSeason: SameSeasonSource | null = null;
  if (hasRedHeadwayShift(agencyFlags, agency.slug)) {
    sameSeason = await sameSeasonCheck(agency, next, writeLog);
    if (sameSeason) agencyFlags = acceptSameSeason(agencyFlags, agency.slug, sameSeason);
  }
  gateChecked.push(agency.slug);
  gateFlags.push(...agencyFlags);
  const dropRefusal = blockReason(agency.slug, applyOverrides(agencyFlags, gateOverrides));
  if (dropRefusal) {
    for (const key of Object.keys(agency)) delete (agency as unknown as Record<string, unknown>)[key];
    Object.assign(agency, agencyBeforeRebuild);
    agency.refusedFeedSha256 = feedSetSha256([buf, ...supplementalFeeds.map(feed => feed.buf)]);
    writeLog(`  [warn] refused: ${dropRefusal} — retaining the live artifact\n`);
    return { summary: `refused (${dropRefusal})`, refused: true };
  }
  gateRunPeers.push({ slug: agency.slug, summary: next });
  // publish-data-release reads this to let the same release through (it has no archive access).
  if (sameSeason) agency.sameSeasonMatch = { ...sameSeason, refreshedAt: todayUtcIsoDate() };
  else delete agency.sameSeasonMatch;

  const currentStops = (JSON.parse(stopsMetaJson) as { stops?: AuditedStop[] }).stops ?? [];
  const stopBaselineKey = `stops-meta/${agency.slug}/latest.json`;
  let previousStops: AuditedStop[] | null = null;
  try {
    const raw = await r2GetArchive(stopBaselineKey);
    if (raw) previousStops = (JSON.parse(raw) as { stops?: AuditedStop[] }).stops ?? null;
  } catch { /* first audit run for this agency */ }
  if (previousStops) writeLog(`  ${formatStopAuditLog(agency.slug, compareStopSnapshots(previousStops, currentStops))}\n`);

  const uploads: Promise<any>[] = [
    r2Put(`atlas/${agency.slug}.json`, geojson),
    r2Put(`atlas/${agency.slug}-stops.json`, stopsJson),
    r2Put(`atlas/${agency.slug}-corridors.json`, corridorsGeojson),
    r2Put(`atlas/${agency.slug}-trips.json`, tripsJson),
    r2Put(`atlas/${agency.slug}-stops-meta.json`, stopsMetaJson),
    r2Put(`atlas/${agency.slug}-sections.json`, sectionsJson),
  ];
  // CIV-3205: off until the CIV-3213 rebuild (ATLAS_TIMETABLE_UPLOAD, runArtifacts.ts).
  if (timetableUploadOn()) uploads.push(r2Put(`atlas/${agency.slug}-timetable.json`, timetableJson));
  if (primary.livePollingSidecar) {
    uploads.push(r2Put(`atlas/live-polling/${agency.slug}.json`, JSON.stringify(primary.livePollingSidecar, null, 2)));
  }
  // We no longer store the full artifact URLs in index.json (they are derived from slug + R2_PUBLIC_URL).
  // The uploads still happen so the files exist on R2.
  await Promise.all(uploads);
  const stopsSnapshot = JSON.stringify({ generatedAt: new Date().toISOString(), stops: currentStops });
  const stopSnapshotKey = `stops-meta/${agency.slug}/${feedExpiry ?? feedVersion ?? peekedExpiry ?? peekedVersion ?? today}.json`;
  await Promise.all([
    r2PutArchiveJson(stopSnapshotKey, stopsSnapshot),
    r2PutArchiveJson(stopBaselineKey, stopsSnapshot),
  ]);

  // Archive the raw zip to the private atlas-archive bucket, keyed by service end date.
  const archiveStem = rawFeedArchiveKey(feedExpiry ?? peekedExpiry, feedVersion ?? peekedVersion, buf);
  const archiveKey = archiveStem;
  if (archiveKey) {
    await r2PutArchive(`gtfs/archive/${agency.slug}/${archiveKey}.zip`, buf, 'application/zip');
  }
  // Archive each supplemental zip too, so reprocess can rebuild from the exact inputs (#630).
  const supplementalMeta = await Promise.all(supplementalFeeds.map(async (feed, index) => {
    const rawArchiveKey = rawFeedArchiveKey(feed.feedExpiry, feed.feedVersion, feed.buf);
    await r2PutArchive(`gtfs/archive/${supplementalArchiveStem(agency.slug, index)}/${rawArchiveKey}.zip`, feed.buf, 'application/zip');
    return { feedExpiry: feed.feedExpiry, feedVersion: feed.feedVersion, rawArchiveKey };
  }));
  if (shouldStampFeedMeta(featureCount)) {
    stampFeedMeta(agency, {
      feedExpiry,
      feedVersion,
      peekedExpiry,
      peekedVersion,
      todayYmd: todayUtcIsoDate(),
      calendarExpiry: keptCalendarExpiry,
      calendarOnlyEnd,
      listingEnd: primary.listingEnd,
      serviceWeek,
      feedObtainedAt,
      feedStart: peekedPeriodStart,
      timetableKey,
      runDate,
      rawArchiveKey: archiveKey,
      contentKey: feedContentKey,
    });
    stampSupplementalFeedMeta(agency, supplementalMeta);
  }

  // Write a compact headway snapshot for history tracking (all agencies with a feedUrl).
  const histResult = await writeHistorySnapshot(agency.slug, geojson, feedExpiry, feedVersion, historyV2Enabled(process.env.ATLAS_HISTORY_V2) ? historyV2InputFor(primary, buf, supplementalFeeds, agency) : undefined, primary.noTripPeriodsByRoute);
  writeLog(`  history: ${histResult}\n`);

  if (nightServiceCollector) {
    const parsedFeatures = (JSON.parse(geojson) as GeoJsonFc).features as
      Parameters<typeof extractNightServiceRoutes>[3];
    nightServiceCollector.push(
      ...extractNightServiceRoutes(agency.slug, agency.name, agency.region ?? null, parsedFeatures),
    );
  }

  const kb = Math.round(Buffer.byteLength(geojson) / 1024);
  return {
    summary: `${featureCount} features, ${kb} KB`,
    processed: true,
    hiddenRoutes: buildHiddenRoutesForAgency(agency, geojson),
  };
}

function bumpCacheBuild(): void {
  const cachePath = resolve('shared/cacheBuild.ts');
  const content = readFileSync(cachePath, 'utf8');
  const match = content.match(/export const CACHE_BUILD = (\d+)/);
  if (!match) return;
  const next = parseInt(match[1], 10) + 1;
  writeFileSync(
    cachePath,
    `/** Bumped by pipeline refresh when R2 artifacts change (busts browser IDB cache). */\nexport const CACHE_BUILD = ${next};\n`,
  );
}

function writeAgencySource(agency: AgencyEntry): void {
  const sourcePath = resolve('config/agencies', `${agency.slug}.json`);
  // The config keeps the name fields; index.json's `name` is built from them (#1245).
  writeFileSync(sourcePath, JSON.stringify(configFromIndexEntry(agency as unknown as Record<string, unknown>), null, 2) + '\n');
}

async function main() {
  clearDataRefreshHandoff();
  const indexPath = resolve('public/data/index.json');
  const index: { agencies: AgencyEntry[] } = JSON.parse(readFileSync(indexPath, 'utf8'));
  gateRegistry = index.agencies as unknown as RegistryAgency[];
  const overrideErrors = [...gateOverrides.errors, ...unknownOverrideSlugs(gateOverrides, index.agencies.map(a => a.slug))];
  if (overrideErrors.length) {
    console.error(overrideErrors.join('\n'));
    process.exit(1);
  }

  // Fare overrides take precedence over the legacy fare field in index.json. Read through R2;
  // a failed read stops the run instead of silently publishing legacy fares (#1367).
  const fareOverrides = await loadFareOverrides();

  const targets = onlySlugs.length > 0
    ? index.agencies.filter(a => onlySlugs.includes(a.slug))
    : index.agencies;

  if (targets.length === 0) {
    console.error(`No agencies matched: ${onlySlugs.join(', ')}`);
    process.exit(1);
  }

  // Full registry for country-live checks (not just the filtered target list —
  // otherwise "refresh only metz" would see France as empty of live peers and
  // block, which is correct, but "refresh only ttc" must still see Canada live).
  const countryRegistry = index.agencies as AgencyCountrySource[];

  let failures = 0;
  let stale = 0;
  let uploads = 0;
  let countryLaunchSkips = 0;
  const refused: string[] = [];
  const noUsableSource: string[] = [];
  const refreshStatuses: Record<string, RefreshAgencyStatus> = {};
  const allNightServiceRoutes: NightServiceRouteEntry[] = [];
  const refreshedNightServiceAgencySlugs = new Set<string>();
  let existingNightServiceIndex: NightServiceIndexFile | null = null;
  if (onlySlugs.length === 0) {
    try {
      const raw = await r2Get('atlas/night-service.json');
      if (raw) existingNightServiceIndex = JSON.parse(raw) as NightServiceIndexFile;
    } catch (e) {
      console.warn(`  [warn] existing night-service.json could not be loaded — ${e instanceof Error ? e.message : e}`);
    }
  }
  const refreshedHiddenRoutes = new Map<string, HiddenRouteRecord[]>();
  const tasks = targets.map(agency => async () => {
    let logBuffer = '';
    const logger = {
      log: (msg: string) => {
        logBuffer += msg;
      }
    };
    try {
      if (!forceCountryLaunch) {
        const country = resolveAgencyCountry(agency);
        if (isCountryLaunchBlocked(country, countryRegistry)) {
          countryLaunchSkips++;
          refreshStatuses[agency.slug] = 'skipped';
          console.log(
            `  ${agency.slug.padEnd(12)} ... skipped (unlaunched country: ${country} — ` +
              `pass ${COUNTRY_LAUNCH_FLAG} after explicit maintainer approval)`,
          );
          return;
        }
      }
      const result = await refreshAgency(agency, manualBaseFareFor(fareOverrides, agency.slug, agency.fare), logger, allNightServiceRoutes);
      const summary = result.summary;
      if (result.processed) refreshedNightServiceAgencySlugs.add(agency.slug);
      if (result.stale) stale++;
      if (result.refused) refused.push(agency.slug);
      if (result.noUsableSource) noUsableSource.push(`${agency.slug}: ${result.noUsableSource}`);
      refreshStatuses[agency.slug] = result.processed ? 'processed' : result.stale ? 'stale' : result.refused ? 'refused' : 'unchanged';
      // CIV-533: a feed this run did not process (unchanged, stale, refused) keeps its measured rating,
      // re-scored for today's date; a processed feed already has this run's rating.
      if (!result.processed && agency.feedQuality) {
        agency.feedQuality = rescoreFeedQuality(agency.feedQuality, agency.lastFeedExpiry, new Date().toISOString().slice(0, 10));
      }
      if (result.processed) {
        uploads++;
        if (result.hiddenRoutes) refreshedHiddenRoutes.set(agency.slug, result.hiddenRoutes);
      }
      console.log(`  ${agency.slug.padEnd(12)} ... ${summary}${logBuffer}`);
      // Clear staged flag once data is live so the next deploy shows the agency.
      if (agency.staged && shouldClearStaged(result)) delete agency.staged;
      // Write after each agency so a mid-run crash doesn't lose lastFeedExpiry for completed ones.
      writeJsonAtomically(indexPath, index);
      writeAgencySource(agency);
    } catch (e) {
      failures++;
      refreshStatuses[agency.slug] = 'failed';
      console.log(`  ${agency.slug.padEnd(12)} ... FAILED — ${e instanceof Error ? e.message : e}${logBuffer}`);
    }
  });

  console.log(`Refreshing ${targets.length} agencies in parallel (concurrency 5)...`);
  if (!forceCountryLaunch) {
    console.log(
      `  (agencies in unlaunched countries are skipped; pass ${COUNTRY_LAUNCH_FLAG} to include them)`,
    );
  }
  await runWithConcurrency(tasks, 5);

  const gateReport = buildGateReport(gateRunId('refresh'), 'refresh', gateChecked, gateOverrides, applyOverrides(gateFlags, gateOverrides));
  console.log(`\n${formatGateSummary(gateReport, writeGateReport(gateReport))}`);
  // CIV-2312: every hold, and how it turned out, in the committed log the refresh pull request carries.
  logGateRun(gateReport);

  const refreshResult = writeRefreshRunResult(targets.map(agency => agency.slug), refreshStatuses);

  console.log(`\n  index.json updated. ${targets.length - failures}/${targets.length} succeeded.`);
  if (countryLaunchSkips > 0) {
    console.log(
      `  ${countryLaunchSkips} skipped — unlaunched country (no production-visible agencies yet)`,
    );
  }
  // A full run always has agencies that kept their live data (country-gated,
  // stale, drop-refused); those still match the tiles, so only a failure
  // blocks the PMTiles rebuild. refresh-release still requires `complete`.
  if (canRebuildPmtilesAfterRefresh(refreshResult)) {
    if (uploads > 0) bumpCacheBuild();
    writeDataRefreshMarker('refresh', targets.map(agency => agency.slug));
    console.log(`  ${uploads > 0 ? `cache build bumped (${uploads} agencies uploaded)` : 'no agency data changed'}`);
  }
  if (!canRebuildPmtilesAfterRefresh(refreshResult)) {
    console.error('  Refresh failed for some agencies — PMTiles rebuild is blocked until none fail.');
  }
  if (refused.length > 0) {
    console.warn(`${refused.length} agencies refused by the release diff gate and kept their live data (review the report, then rerun with ${ALLOW_DROP_FLAG} or --allow <slug>:<flag>): ${refused.sort().join(', ')}`);
  }
  if (failures > 0) {
    console.warn(`${failures} agencies failed to refresh (see warnings above). Continuing so action succeeds.`);
    // Do not exit(1) — partial success is normal for weekly refresh (expired feeds etc.)
  }
  if (stale > 0) {
    console.warn(`${stale} agencies are stale and retained their last good artifact.`);
  }
  // #1251: an agency with no usable source at all must not fail quietly week after week (TTC, two months).
  if (noUsableSource.length > 0) {
    const lines = noUsableSource.sort();
    console.error(`\nNO USABLE FEED SOURCE for ${lines.length} agencies (every source failed, was empty or invalid):`);
    for (const line of lines) console.error(`::error title=No usable feed source::${line}`);
    if (process.env.GITHUB_STEP_SUMMARY) {
      appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\n### No usable feed source (${lines.length})\n\nEvery source failed, was empty or invalid; each kept its last timetable.\n\n${lines.map(l => `- ${l}`).join('\n')}\n`);
    }
  }

  try {
    let existing: HiddenRoutesFile | null = null;
    const raw = await r2Get('atlas/hidden-routes.json');
    if (raw) existing = JSON.parse(raw) as HiddenRoutesFile;
    const hiddenRoutes = mergeHiddenRoutes(
      existing,
      [...refreshedHiddenRoutes.entries()].map(([agencySlug, routes]) => ({ agencySlug, routes })),
      new Set(index.agencies.filter(a => !a.staged && !a.hiddenInProduction).map(a => a.slug)),
    );
    await r2Put('atlas/hidden-routes.json', JSON.stringify(hiddenRoutes));
    console.log(`  hidden-routes.json → R2 (${hiddenRoutes.routeCount} routes)`);
  } catch (e) {
    console.warn(`  [warn] hidden-routes.json write failed — ${e instanceof Error ? e.message : e}`);
  }

  // Public agency directory (slug/name/region/center/bbox only) — lets consumers
  // discover slugs instead of hardcoding a per-agency map. Reflects the full
  // index.json regardless of --only-slug scope, since it's cheap and index.json
  // barely changes between runs.
  try {
    const agencyIndex = buildAgencyIndex(index.agencies);
    await r2Put('atlas/agencies.json', JSON.stringify(agencyIndex));
    console.log(`  agencies.json → R2 (${agencyIndex.agencyCount} agencies)`);
  } catch (e) {
    console.warn(`  [warn] agencies.json R2 write failed — ${e instanceof Error ? e.message : e}`);
  }

  // Last-run timestamps on R2 only — avoids a git commit when feeds are unchanged.
  // Preserve the other timestamp so a targeted run does not erase the last
  // full-run date (or vice versa).
  try {
    const existingMetaRaw = await r2Get('atlas/feed-refresh-meta.json');
    const existingMeta = existingMetaRaw
      ? JSON.parse(existingMetaRaw) as { lastCompletedAt?: string; lastScopedAt?: string }
      : {};
    const refreshedAt = new Date().toISOString();
    const feedRefreshMeta = onlySlugs.length === 0
      ? { ...existingMeta, lastCompletedAt: refreshedAt }
      : { ...existingMeta, lastScopedAt: refreshedAt };
    await r2Put('atlas/feed-refresh-meta.json', JSON.stringify(feedRefreshMeta));
    console.log(`  feed-refresh-meta.json → R2 (${onlySlugs.length === 0 ? 'full' : 'targeted'} run)`);
  } catch (e) {
    console.warn(`  [warn] feed-refresh-meta R2 write failed — ${e instanceof Error ? e.message : e}`);
  }

  if (onlySlugs.length === 0) {

    // Only built from a full run (onlySlugs empty) — a --only-slug run only has fresh
    // night-service data for the agencies it actually touched, and uploading that partial
    // set here would clobber every other agency's entries with nothing.
    try {
      const nightServiceIndex = mergeNightServiceIndex(
        existingNightServiceIndex,
        allNightServiceRoutes,
        refreshedNightServiceAgencySlugs,
      );
      await r2Put('atlas/night-service.json', JSON.stringify(nightServiceIndex));
      console.log(`  night-service.json → R2 (${nightServiceIndex.routeCount} routes across ${nightServiceIndex.agencyCount} agencies)`);
    } catch (e) {
      console.warn(`  [warn] night-service.json R2 write failed — ${e instanceof Error ? e.message : e}`);
    }
  }
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
