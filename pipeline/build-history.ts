#!/usr/bin/env npx tsx
/**
 * build-history.ts — compile generated and manual history configurations.
 * Usage: npm run build-history
 *
 * Data sources:
 *   atlas-archive  history/{slug}/{routeShortName}/{feed_end_date}.json
 *                  → written by refresh.ts only when a route's headway changes
 *   atlas (public) atlas/{slug}.json
 *                  → current headways; used as the final data point
 *
 * Agencies auto-appear once they have ≥1 route with a recorded change that
 * differs from current atlas data. Lightweight history/{slug}/coverage.json
 * metadata can add covered schedule years without duplicating unchanged route
 * snapshots. BASE_HISTORY handles manual case-study data (e.g. GCRTA
 * pre-pipeline snapshots).
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { config } from 'dotenv';
import { r2ListArchive, r2GetArchive, r2Get, r2Put } from './r2.js';
import { runWithConcurrency } from './utils.js';
import { resolveCurrentHistoryRoute, mergeAliasedRoutes, aliasedLineKey, foldDirectionTripDurations, currentRouteShortNamesFor, aliasesFor, aliasesFromDirectionSplits, weekendOnlyKeysFor, withGeneratedAliases, projectArchiveByDay, projectSidecarByDay, worseArchiveChange, worseSidecarEntry, type HistoryRouteAliases } from './historyIdentity.js';
import { representativeRep, historyListLowEnd, historyListLowEndByPeriod, latestSupersedingKeys, SUPERSEDING_PREFIX } from './historyV2.js';
import { buildRouteSnapshots, filterSnapshotsForPublish, isFlatRouteToSkip, joinCandidates, newBuildReport, visibilityCheck, type Candidate } from './historyV2Build.js';
import type { HistoryV2Sidecar } from '../shared/historyV2.js';
import { historyRouteKey } from './historyRouteKey.js';
import { holidayDropFor, repickedFor, type HolidayPeriodDrop, type RepickedPeriod } from './historyRefQuality.js';
import { historyV2FromEnv, v1OverV2Refusal } from './historyV2Flag.js';
import { segmentStarts, splitKey, splitRouteHistory, terminiOf } from './historyRouteIdentity.js';
import { compileAgencyShapes, formatShapeGap, shapeGaps, type ShapeRouteYear } from './historyShapes.js';
import type { HistoryPeriodShapes } from '../shared/historyV2.js';
import { yearsAvailable } from '../shared/historyV2Reader.js';
import { parsePeriodKey, getPeriodKeySortValue, isRefreshRunPeriodKey, labelFromRefDate, afterBuildMonth, yearMonthOf } from './historyPeriods.js';
import { writeHistoryAgencyList } from '../scripts/build/build-history-agency-list.js';
import { historyGeometryForRoute } from './historyGeometry.js';
import { identitySplitApplies, isPeriodExcluded, type HistoryIdentityKeys, type HistoryPeriodExcludes, type HistoryPeriodRemaps, remapKeysByPeriod, seedSidecarOnlyKeys } from './historyRouteConfig.js';
import { isDrawableLineCoordinates, lineStringCoordinatesOrNull } from '../shared/routeGeometry.js';
import type { HeadwayByPeriod, PeriodKey } from '../shared/config.js';
import { assertKnownFlags } from './cliFlags.js';

config({ path: resolve('.env.local') });

assertKnownFlags(process.argv.slice(2), { '--dry-run': 'flag', '--verify-only': 'flag', '--local-archive': 'value' }); // CIV-3017: a mistyped flag must not turn into a real write
const dryRun = process.argv.includes('--dry-run');
/**
 * CIV-415: --local-archive <dir> (dry runs only) reads v2 sidecars and shapes from <dir>/history-v2/{slug}/*.json and
 * <dir>/history-v2-shapes/{slug}/*.json as well as the archive, a local file winning over the archived one with the same
 * key, so a locally backfilled agency (backfill-history-v2.ts --out-dir <dir>) can be checked before any upload.
 */
const localArchiveArg = process.argv.indexOf('--local-archive');
const localArchive = localArchiveArg >= 0 ? resolve(process.argv[localArchiveArg + 1]) : null;
if (localArchive && !dryRun) throw new Error('--local-archive is for dry runs only');

/**
 * History v2 is opt-in: ATLAS_HISTORY_V2=1. Unset, this build produces exactly what origin/main
 * produced (the weekly refresh-feeds cron publishes history-config.json from here).
 */
const v2 = historyV2FromEnv();

// Manually seeded historical data for agencies with pre-pipeline snapshots.
// Each entry is written as if it came from atlas-archive: { headway, routeLongName, label? }.
const BASE_HISTORY: Array<{
  slug: string;
  routes: Array<{
      routeShortName: string;
      routeLongName: string;
      currentRouteShortNames?: string[];
      snapshots: Array<{ periodKey: string; headway: number; label?: string }>;
  }>;
}> = [
  {
    slug: 'gcrta',
    routes: [
      {
        routeShortName: 'HealthLine',
        routeLongName: 'Euclid Avenue BRT',
        currentRouteShortNames: ['HL'],
        snapshots: [
          { periodKey: '20080101', headway: 5 },
        ],
      },
    ],
  },
  {
    slug: 'nfta',
    routes: [
      {
        routeShortName: '45',
        routeLongName: 'METRO RAIL',
        currentRouteShortNames: ['145'],
        snapshots: [],
      },
    ],
  },
];

/** Pre-v2 loader (origin/main): the fastest weekday direction-0 pattern's value. Default path. */
async function loadCurrentHeadwaysLegacy(slug: string): Promise<Record<string, {
  headway: number | null;
  routeLongName?: string;
  routeType?: number | string;
  busSubType?: string;
  headwayByPeriod?: HeadwayByPeriod;
  trunkHeadway?: number;
  trunkHeadwayByPeriod?: HeadwayByPeriod;
  geometry?: number[][];
}>> {
  try {
    const raw = await r2Get(`atlas/${slug}.json`);
    if (!raw) return {};
    const fc = JSON.parse(raw) as { features?: Array<{ geometry?: { type?: string; coordinates?: unknown }; properties?: Record<string, unknown> }> };
    const current: Record<string, {
      headway: number;
      routeLongName?: string;
      routeType?: number | string;
      busSubType?: string;
      headwayByPeriod?: HeadwayByPeriod;
      trunkHeadway?: number;
      trunkHeadwayByPeriod?: HeadwayByPeriod;
      geometry?: number[][];
    }> = {};
    for (const feature of fc.features ?? []) {
      const p = feature.properties;
      if (p?.day !== 'Weekday' || p.directionId !== 0 || p.headway == null) continue;
      const routeShortName = historyRouteKey(p);
      if (!routeShortName) continue;
      const headway = Number(p.headway);
      if (!Number.isFinite(headway)) continue;
      if (!current[routeShortName] || headway < current[routeShortName].headway) {
        current[routeShortName] = {
          headway,
          routeLongName: p.routeLongName ? String(p.routeLongName) : undefined,
          routeType: p.routeType as number | string | undefined,
          busSubType: p.busSubType ? String(p.busSubType) : undefined,
          headwayByPeriod: p.headwayByPeriod as HeadwayByPeriod | undefined,
          geometry: lineStringCoordinatesOrNull(feature.geometry) ?? undefined,
        };
      }
    }
    // CIV-555: each route's shared-stretch value from all its Weekday features, for History's "every 8–60".
    const weekdayByRoute: Record<string, Array<Record<string, unknown>>> = {};
    for (const feature of fc.features ?? []) {
      const p = feature.properties;
      const key = p?.day === 'Weekday' ? historyRouteKey(p) : null;
      if (key && current[key]) (weekdayByRoute[key] ??= []).push(p!);
    }
    for (const [routeShortName, route] of Object.entries(current)) {
      const t = historyListLowEnd(weekdayByRoute[routeShortName] ?? []);
      if (t != null && t < route.headway) route.trunkHeadway = t;
      const tp = historyListLowEndByPeriod(weekdayByRoute[routeShortName] ?? [], route.headwayByPeriod);
      if (tp) route.trunkHeadwayByPeriod = tp;
    }
    // The most frequent pattern may be a route with no map shape (a Point). Its bare [lon, lat]
    // is never stored as a line; borrow another shaped pattern of the same route, or store none.
    for (const [routeShortName, route] of Object.entries(current)) {
      route.geometry ??= historyGeometryForRoute(fc.features ?? [], routeShortName) ?? undefined;
    }
    return current;
  } catch {
    return {};
  }
}

/** CIV-1275: each agency artifact's direction-split merges (#1285), read with its current headways. */
const artifactDirectionSplits: Record<string, Array<{ base: string; halves: [string, string] }>> = {};

/** v2 loader (ATLAS_HISTORY_V2=1): current route facts from the public Atlas artifact, not the archive baseline. */
async function loadCurrentHeadwaysV2(slug: string): Promise<Record<string, {
  headway: number | null;
  routeLongName?: string;
  routeType?: number | string;
  busSubType?: string;
  headwayByPeriod?: HeadwayByPeriod;
  trunkHeadway?: number;
  trunkHeadwayByPeriod?: HeadwayByPeriod;
  geometry?: number[][];
}>> {
  try {
    const raw = await r2Get(`atlas/${slug}.json`);
    if (!raw) return {};
    const fc = JSON.parse(raw) as { features?: Array<{ geometry?: { type?: string; coordinates?: unknown }; properties?: Record<string, unknown> }>; directionSplits?: Array<{ base: string; halves: [string, string] }> };
    artifactDirectionSplits[slug] = fc.directionSplits ?? [];
    const weekdayFeatures: Record<string, Array<Record<string, unknown>>> = {};
    const current: Record<string, {
      headway: number | null;
      routeLongName?: string;
      routeType?: number | string;
      busSubType?: string;
      headwayByPeriod?: HeadwayByPeriod;
      trunkHeadway?: number;
      trunkHeadwayByPeriod?: HeadwayByPeriod;
      geometry?: number[][];
    }> = {};
    for (const feature of fc.features ?? []) {
      const p = feature.properties;
      if (p?.day !== 'Weekday') continue;
      const routeShortName = historyRouteKey(p);
      if (!routeShortName) continue;
      (weekdayFeatures[routeShortName] ??= []).push(p);
      if (!current[routeShortName]) {
        current[routeShortName] = {
          headway: null,
          routeLongName: p.routeLongName ? String(p.routeLongName) : undefined,
          routeType: p.routeType as number | string | undefined,
          busSubType: p.busSubType ? String(p.busSubType) : undefined,
          geometry: lineStringCoordinatesOrNull(feature.geometry) ?? undefined,
        };
      } else {
        current[routeShortName].geometry ??= lineStringCoordinatesOrNull(feature.geometry) ?? undefined;
      }
    }
    // Representative all-day value (the map's), never the fastest pattern. No stamp = no value.
    for (const [key, props] of Object.entries(weekdayFeatures)) {
      const { rep } = representativeRep(props);
      current[key].headway = rep.h ?? null;
      current[key].headwayByPeriod = rep.p;
      if (rep.t != null) current[key].trunkHeadway = rep.t;
      if (rep.tp) current[key].trunkHeadwayByPeriod = rep.tp;
    }
    // The most frequent pattern may be a route with no map shape (a Point). Its bare [lon, lat]
    // is never stored as a line; borrow another shaped pattern of the same route, or store none.
    for (const [routeShortName, route] of Object.entries(current)) {
      route.geometry ??= historyGeometryForRoute(fc.features ?? [], routeShortName) ?? undefined;
    }
    return current;
  } catch {
    return {};
  }
}

async function main() {
  console.log('Compiling route history from R2 snapshots...');
  const verifyOnly = process.argv.includes('--verify-only');
  if (verifyOnly) console.log('Verify-only mode: production history will not be overwritten.');

  if (!process.env.R2_ACCESS_KEY_ID) {
    console.error('Missing R2 credentials. Add R2_* vars to .env.local');
    process.exit(1);
  }

  // #1703: never let a flag-off build overwrite a live v2 config (checked before any work, so nothing is written).
  if (!dryRun && !verifyOnly) {
    const refusal = v1OverV2Refusal(v2, await r2Get('atlas/history-config.json'));
    if (refusal) {
      console.error(refusal);
      process.exit(1);
    }
  }

  // Load index.json for name/region/center lookup
  const indexPath = resolve('public/data/index.json');
  const index: { agencies: Array<{ slug: string; name: string; region?: string; center: [number, number]; supplementalFeedUrls?: string[] }> } =
    JSON.parse(readFileSync(indexPath, 'utf8'));
  const registryBySlug = new Map(index.agencies.map(a => [a.slug, a]));

  // 1. List all per-route change files: history/{slug}/{routeShortName}/{periodKey}.json
  // CIV-1315: every listing below is sorted and every read returns its parsed record, which is folded
  // into the maps in listed-key order after the parallel download. Route order, agency order and the
  // first-name fallback all follow insertion order, so a build now reads the same bytes whatever order
  // the downloads finish in.
  const keys = (await r2ListArchive('history/')).sort();
  console.log(`Found ${keys.length} files in atlas-archive/history/`);

  // 1b. List trip-duration files: trip-duration/{slug}/{routeKey}/{periodKey}.json
  // (separate prefix from history/ so this can never collide with or overwrite
  // a headway snapshot file — see pipeline/backfill-bart-trip-duration.ts)
  const tripDurationKeys = (await r2ListArchive('trip-duration/')).sort();
  console.log(`Found ${tripDurationKeys.length} files in atlas-archive/trip-duration/`);
  type TripDurationEntry = { periodKey: string; durationMinutes: number; stopSequence: string[]; refDate?: string };
  const tripDurationRoutes: Record<string, Record<string, TripDurationEntry[]>> = {};
  const tripDurationTasks: (() => Promise<{ slug: string; routeKey: string; entry: TripDurationEntry } | undefined>)[] = [];
  for (const key of tripDurationKeys) {
    const parts = key.split('/');
    if (parts.length !== 4 || !parts[3].endsWith('.json')) continue;
    const [, slug, routeKey, filename] = parts;
    const periodKey = filename.replace('.json', '');
    tripDurationTasks.push(async () => {
      try {
        const raw = await r2GetArchive(key);
        if (!raw) return undefined;
        const data = JSON.parse(raw);
        if (typeof data.durationMinutes !== 'number' || !Array.isArray(data.stopSequence)) return undefined;
        return {
          slug,
          routeKey,
          entry: {
            periodKey,
            durationMinutes: data.durationMinutes,
            stopSequence: data.stopSequence,
            refDate: typeof data.refDate === 'string' ? data.refDate : undefined,
          },
        };
      } catch (err) {
        console.error(`Failed to parse: ${key}`, err);
        return undefined;
      }
    });
  }
  const tripDurationConcurrency = Number(process.env.HISTORY_TRIP_DURATION_CONCURRENCY ?? 10);
  for (const read of await runWithConcurrency(tripDurationTasks, Number.isInteger(tripDurationConcurrency) && tripDurationConcurrency > 0 ? tripDurationConcurrency : 10)) {
    if (read) ((tripDurationRoutes[read.slug] ??= {})[read.routeKey] ??= []).push(read.entry);
  }
  for (const routes of Object.values(tripDurationRoutes)) {
    for (const entries of Object.values(routes)) {
      entries.sort((a, b) => getPeriodKeySortValue(a.periodKey) - getPeriodKeySortValue(b.periodKey));
    }
  }

  // Map: slug → routeShortName → sorted array of change events
  type ArchiveChange = {
    periodKey: string; headway: number; routeLongName?: string; label?: string;
    headwayByPeriod?: HeadwayByPeriod; noTripPeriods?: PeriodKey[]; trunkHeadway?: number; trunkHeadwayByPeriod?: HeadwayByPeriod; geometry?: unknown; processedAt?: string;
  };
  type Coverage = { coverageYears: number[]; materializeAllPeriods?: boolean };
  type ArchiveRead =
    | { kind: 'coverage'; slug: string; coverage: Coverage }
    | { kind: 'change'; slug: string; routeShortName: string; change: ArchiveChange }
    | { kind: 'refresh-run' }
    | { kind: 'failed'; key: string }
    | undefined;
  const archiveRoutes: Record<string, Record<string, ArchiveChange[]>> = {};
  const coverageBySlug: Record<string, Coverage> = {};
  let failedFiles = 0;
  let refreshRunSkipped = 0;
  const failedKeys: string[] = [];
  const recordFailure = (key: string) => {
    failedFiles++;
    failedKeys.push(key);
  };

  const tasks: (() => Promise<ArchiveRead>)[] = [];
  for (const key of keys) {
    const parts = key.split('/');
    if (parts.length === 3 && parts[0] === 'history' && parts[2] === 'coverage.json') {
      tasks.push(async () => {
        try {
          const raw = await r2GetArchive(key);
          const metadata = JSON.parse(raw ?? '{}');
          const years = metadata.coverageYears;
          if (!Array.isArray(years)) return undefined;
          return {
            kind: 'coverage',
            slug: parts[1],
            coverage: {
              coverageYears: years.filter((year): year is number => Number.isInteger(year)),
              materializeAllPeriods: metadata.materializeAllPeriods === true,
            },
          };
        } catch (err) {
          console.error(`Failed to parse coverage metadata: ${key}`, err);
          return { kind: 'failed', key };
        }
      });
      continue;
    }
    // history/{slug}/{routeShortName}/{periodKey}.json. Route short names can
    // contain '/', so rejoin the middle path segments instead of requiring
    // exactly four segments.
    if (parts.length < 4) continue;
    const slug = parts[1];
    const filename = parts[parts.length - 1];
    const routeShortName = parts.slice(2, -1).join('/');
    if (!filename.endsWith('.json')) continue;
    const periodKey = filename.replace('.json', '');

    tasks.push(async () => {
      try {
        const raw = await r2GetArchive(key);
        if (!raw) {
          console.error(`Failed to read: ${key} (object missing)`);
          return { kind: 'failed', key };
        }
        const data = JSON.parse(raw);
        const h = data.headway;
        if (h == null) return undefined;
        // Rows named by a refresh run's date are hidden until History is rebuilt from archived feeds (#1114).
        if (isRefreshRunPeriodKey(periodKey, data.processedAt)) return { kind: 'refresh-run' };
        return {
          kind: 'change',
          slug,
          routeShortName,
          change: {
            periodKey,
            headway: h,
            routeLongName: data.routeLongName ?? undefined,
            headwayByPeriod: data.headwayByPeriod ?? undefined,
            // CIV-471: periods with no weekday trip at all; files written before it have none (unknown).
            ...(Array.isArray(data.noTripPeriods) ? { noTripPeriods: data.noTripPeriods as PeriodKey[] } : {}),
            ...(typeof data.trunkHeadway === 'number' ? { trunkHeadway: data.trunkHeadway } : {}),
            ...(data.trunkHeadwayByPeriod && typeof data.trunkHeadwayByPeriod === 'object' ? { trunkHeadwayByPeriod: data.trunkHeadwayByPeriod } : {}),
            // v2 dates a file keyed by a feed end date after this year by when it was read (CIV-394).
            processedAt: typeof data.processedAt === 'string' ? data.processedAt : undefined,
          },
        };
      } catch (err) {
        console.error(`Failed to parse: ${key}`, err);
        return { kind: 'failed', key };
      }
    });
  }

  const configuredConcurrency = Number(process.env.HISTORY_DOWNLOAD_CONCURRENCY ?? 4);
  const concurrency = Number.isInteger(configuredConcurrency) && configuredConcurrency > 0
    ? configuredConcurrency
    : 4;
  console.log(`Downloading ${tasks.length} history snapshot files in parallel (concurrency ${concurrency})...`);
  // CIV-1481: a route key left out of one archived period (another agency's route in an old feed).
  const periodExcludes = JSON.parse(readFileSync(resolve('config/history-period-excludes.json'), 'utf8')) as HistoryPeriodExcludes;
  for (const read of await runWithConcurrency(tasks, concurrency)) {
    if (!read) continue;
    if (read.kind === 'change' && isPeriodExcluded(periodExcludes, read.slug, read.change.periodKey, read.routeShortName)) continue;
    if (read.kind === 'failed') recordFailure(read.key);
    else if (read.kind === 'refresh-run') refreshRunSkipped++;
    else if (read.kind === 'coverage') coverageBySlug[read.slug] = read.coverage;
    else ((archiveRoutes[read.slug] ??= {})[read.routeShortName] ??= []).push(read.change);
  }
  console.log(`History archive summary: ${tasks.length - failedFiles}/${tasks.length} files read successfully; ${failedFiles} failed.`);
  console.log(`Hid ${refreshRunSkipped} change files named by a refresh run's date (#1114).`);
  if (failedFiles > 0) {
    console.log(`Failed history keys (first 20): ${failedKeys.slice(0, 20).join(', ')}`);
  }

  // 1c. v2 sidecars: history-v2/{slug}/{periodKey}.json (one per agency period, all routes).
  // Joined to the per-route change files by period key, never by label.
  const sidecarRoutes: Record<string, Record<string, Array<{ periodKey: string; v2: HistoryV2Sidecar['routes'][string] & { refDate: string } }>>> = {};
  const sidecarSupplementalPeriods: Record<string, Record<string, string[]>> = {};
  // v2: sidecar periods whose reference date is a holiday-week date are left out whole (and their
  // same-period change files with them: they were read from the same date).
  const holidayDrops: HolidayPeriodDrop[] = [];
  const repickedPeriods: RepickedPeriod[] = [];
  const holidayPeriods: Record<string, Set<string>> = {};
  // Each sidecar period's in-service date, so a trip-duration file with the same period key can be
  // dated by when its feed ran, not when it ends (CIV-1124).
  const sidecarRefDates: Record<string, Record<string, string>> = {};
  const sidecarKeys = !v2 ? [] : (await listV2Archive('history-v2/')).filter(k => k.split('/').length === 3 && k.endsWith('.json')).sort();
  if (v2) console.log(`Found ${sidecarKeys.length} v2 sidecar files in atlas-archive/history-v2/`);
  type SidecarRead = { key: string; sc?: HistoryV2Sidecar; failed?: boolean };
  const sidecarReads = await runWithConcurrency(sidecarKeys.map(key => async (): Promise<SidecarRead> => {
    try {
      const raw = await getV2Archive(key);
      if (!raw) return { key, failed: true };
      const sc = JSON.parse(raw) as HistoryV2Sidecar;
      return sc.version === 2 && sc.routes ? { key, sc } : { key };
    } catch (err) {
      console.error(`Failed to parse sidecar: ${key}`, err);
      return { key, failed: true };
    }
  }), concurrency);
  // CIV-3209: a period read again with different figures has superseding sidecars beside its first one; the latest
  // stands in for it (the first file is never changed). Flag-gated like the sidecars.
  const supersedingByPeriod = !v2 ? new Map<string, string>() : latestSupersedingKeys(await listV2Archive(SUPERSEDING_PREFIX));
  if (v2) console.log(`Found ${supersedingByPeriod.size} superseded v2 periods in atlas-archive/${SUPERSEDING_PREFIX}`);
  await runWithConcurrency(sidecarReads.map(read => async () => {
    if (!read.sc) return;
    const latest = supersedingByPeriod.get(`${read.key.split('/')[1]}/${read.key.split('/')[2].replace('.json', '')}`);
    if (!latest) return;
    try {
      const raw = await getV2Archive(latest);
      const sc = raw ? JSON.parse(raw) as HistoryV2Sidecar : null;
      if (sc?.version === 2 && sc.routes) read.sc = sc; else recordFailure(latest);
    } catch (err) {
      console.error(`Failed to parse superseding sidecar: ${latest}`, err);
      recordFailure(latest);
    }
  }), concurrency);
  for (const { key, sc, failed } of sidecarReads) {
    if (failed) recordFailure(key);
    if (!sc) continue;
    const slug = key.split('/')[1];
    const periodKey = key.split('/')[2].replace('.json', '');
    if (typeof sc.refDate === 'string') (sidecarRefDates[slug] ??= {})[periodKey] = sc.refDate;
    const holidayDrop = holidayDropFor(slug, periodKey, sc);
    if (holidayDrop) {
      holidayDrops.push(holidayDrop);
      (holidayPeriods[slug] ??= new Set()).add(periodKey);
      continue;
    }
    const repicked = repickedFor(slug, periodKey, sc);
    if (repicked) repickedPeriods.push(repicked);
    for (const url of Object.keys(sc.supplementalRoutes ?? {})) ((sidecarSupplementalPeriods[slug] ??= {})[url] ??= []).push(periodKey);
    for (const [routeKey, rec] of Object.entries(sc.routes)) {
      if (isPeriodExcluded(periodExcludes, slug, periodKey, routeKey)) continue;
      ((sidecarRoutes[slug] ??= {})[routeKey] ??= []).push({ periodKey, v2: { ...rec, refDate: sc.refDate } });
    }
  }
  // 1d. v2 route shapes: history-v2-shapes/{slug}/{periodKey}.json (written only by the v2 backfill with --shapes).
  // Flag-gated like the sidecars: unset, nothing is listed or read.
  const shapePeriods: Record<string, Map<string, HistoryPeriodShapes>> = {};
  const shapeKeys = !v2 ? [] : (await listV2Archive('history-v2-shapes/')).filter(k => k.split('/').length === 3 && k.endsWith('.json')).sort();
  if (v2) console.log(`Found ${shapeKeys.length} v2 shape files in atlas-archive/history-v2-shapes/`);
  type ShapeRead = { key: string; ps?: HistoryPeriodShapes; failed?: boolean };
  const shapeReads = await runWithConcurrency(shapeKeys.map(key => async (): Promise<ShapeRead> => {
    try {
      const raw = await getV2Archive(key);
      if (!raw) return { key, failed: true };
      const ps = JSON.parse(raw) as HistoryPeriodShapes;
      return ps.version === 1 && ps.routes ? { key, ps } : { key };
    } catch (err) {
      console.error(`Failed to parse shapes: ${key}`, err);
      return { key, failed: true };
    }
  }), 8);
  for (const { key, ps, failed } of shapeReads) {
    if (failed) recordFailure(key);
    if (ps) (shapePeriods[key.split('/')[1]] ??= new Map()).set(key.split('/')[2].replace('.json', ''), ps);
  }
  const routeAliases: HistoryRouteAliases = v2 ? JSON.parse(readFileSync(resolve('config/history-route-aliases.json'), 'utf8')) : {};
  // #1289: keys whose archived values mixed separate lines (Metro St Louis's Missouri and Illinois
  // routes shared numbers) are kept in the archive but not published; the lines start fresh under
  // their own names (Ryan, 2026-11-02).
  const retiredRoutes = JSON.parse(readFileSync(resolve('config/history-retired-routes.json'), 'utf8')) as Record<string, string[]>;
  const buildReport = newBuildReport();
  buildReport.droppedHolidayPeriods = holidayDrops.sort((a, b) => a.slug.localeCompare(b.slug) || a.periodKey.localeCompare(b.periodKey));
  buildReport.repickedPeriods = repickedPeriods.sort((a, b) => a.slug.localeCompare(b.slug) || a.periodKey.localeCompare(b.periodKey));
  const buildYear = new Date().getFullYear();
  const buildYm = yearMonthOf(new Date());
  let tripDurationUndated = 0;

  // 2. Merge BASE_HISTORY manual seeds into archiveRoutes
  for (const agency of BASE_HISTORY) {
    if (!archiveRoutes[agency.slug]) archiveRoutes[agency.slug] = {};
    for (const route of agency.routes) {
      if (!archiveRoutes[agency.slug][route.routeShortName]) {
        archiveRoutes[agency.slug][route.routeShortName] = [];
      }
      for (const snap of route.snapshots) {
        const exists = archiveRoutes[agency.slug][route.routeShortName].some(e => e.periodKey === snap.periodKey);
        if (!exists) {
          archiveRoutes[agency.slug][route.routeShortName].push({
            periodKey: snap.periodKey,
            headway: snap.headway,
            routeLongName: route.routeLongName,
            label: snap.label,
          });
        }
      }
    }
  }

  // Sidecar-only agencies and routes still get an entry, then aliases fold old keys into the
  // canonical key before the one-per-year rule.
  if (v2) for (const [slug, routes] of Object.entries(sidecarRoutes)) {
    archiveRoutes[slug] ??= {};
    for (const key of Object.keys(routes)) archiveRoutes[slug][key] ??= [];
  }
  // 3. Load current headways from the public Atlas artifact. This keeps the
  // history endpoint aligned with the current map after route redesigns or
  // refreshes, rather than trusting the archive diff baseline. Loaded before the
  // alias fold, which reads each artifact's direction-split merges (CIV-1275).
  const slugsWithData = Object.keys(archiveRoutes);
  console.log(`Loading latest headways for ${slugsWithData.length} agencies...`);

  const currentHeadways: Record<string, Record<string, Awaited<ReturnType<typeof loadCurrentHeadwaysV2>>[string]>> = {};
  const headwayTasks = slugsWithData.map(slug => async () => {
    currentHeadways[slug] = await (v2 ? loadCurrentHeadwaysV2(slug) : loadCurrentHeadwaysLegacy(slug));
  });
  const currentDataConcurrency = Number(process.env.HISTORY_CURRENT_DATA_CONCURRENCY ?? 8);
  await runWithConcurrency(
    headwayTasks,
    Number.isInteger(currentDataConcurrency) && currentDataConcurrency > 0 ? currentDataConcurrency : 8,
  );

  // CIV-1275: a line the feed publishes as one route per direction is merged in processing (#1285);
  // its halves' old keys fold into the merged key from the artifact's record, with no config entry.
  if (v2) for (const slug of Object.keys(archiveRoutes)) {
    const merged = withGeneratedAliases(routeAliases[slug], aliasesFromDirectionSplits(artifactDirectionSplits[slug] ?? []));
    if (merged) routeAliases[slug] = merged;
  }
  // CIV-437: a key a feed reuses for different lines over time is re-filed per period, before any alias or identity split.
  const periodRemaps = JSON.parse(readFileSync(resolve('config/history-period-remaps.json'), 'utf8')) as HistoryPeriodRemaps;
  let remapped = 0;
  if (v2) for (const slug of Object.keys(periodRemaps)) {
    if (archiveRoutes[slug]) { const r = remapKeysByPeriod(archiveRoutes[slug], periodRemaps[slug], c => c.periodKey); archiveRoutes[slug] = r.routes; remapped += r.moved; }
    if (sidecarRoutes[slug]) sidecarRoutes[slug] = remapKeysByPeriod(sidecarRoutes[slug], periodRemaps[slug], e => e.periodKey).routes;
    if (tripDurationRoutes[slug]) tripDurationRoutes[slug] = remapKeysByPeriod(tripDurationRoutes[slug], periodRemaps[slug], e => e.periodKey).routes;
    // A key the remap created only in the sidecars (L Gold) needs its entry here too, or the build never lists it.
    if (archiveRoutes[slug] && sidecarRoutes[slug]) seedSidecarOnlyKeys(archiveRoutes[slug], sidecarRoutes[slug]);
  }
  if (remapped > 0) console.log(`Re-filed ${remapped} route snapshots by period.`);
  // #1431: trip time files under the halves' old keys fold into the merged key too, or the merged line has none.
  if (v2) for (const [slug, routes] of Object.entries(tripDurationRoutes)) {
    const folded = foldDirectionTripDurations(routes, routeAliases[slug]);
    for (const entries of Object.values(folded)) entries.sort((a, b) => getPeriodKeySortValue(a.periodKey) - getPeriodKeySortValue(b.periodKey));
    tripDurationRoutes[slug] = folded;
  }
  let aliasMerged = 0;
  if (v2) for (const slug of Object.keys(archiveRoutes)) {
    const slugAliases = routeAliases[slug];
    const a = mergeAliasedRoutes(archiveRoutes[slug], slugAliases, projectArchiveByDay, { periodKey: c => c.periodKey, combine: worseArchiveChange });
    archiveRoutes[slug] = a.routes;
    if (sidecarRoutes[slug]) sidecarRoutes[slug] = mergeAliasedRoutes(sidecarRoutes[slug], slugAliases, projectSidecarByDay, { periodKey: e => e.periodKey, combine: worseSidecarEntry }).routes;
    aliasMerged += a.merged;
  }
  if (aliasMerged > 0) console.log(`Merged ${aliasMerged} aliased route keys.`);
  // CIV-1582: today's map as the last period of the identity test (a key no archived period uses).
  const TODAY_PERIOD_KEY = 'today';
  const buildDate = `${buildYear}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}`;
  // CIV-422: a reused route number becomes separate routes, by long name and how much of the line ran before.
  // Off unless ATLAS_HISTORY_ROUTE_IDENTITY=1; an earlier route is published as "<number> (<years>)".
  const splitOrigin: Record<string, Record<string, string>> = {};
  // CIV-1481: keys listed in config/history-route-identity.json get the same split while the flag is off.
  const identityFlag = process.env.ATLAS_HISTORY_ROUTE_IDENTITY === '1';
  const identityKeys = JSON.parse(readFileSync(resolve('config/history-route-identity.json'), 'utf8')) as HistoryIdentityKeys;
  if (v2 && (identityFlag || Object.keys(identityKeys).length > 0)) {
    let splitCount = 0;
    for (const [slug, routes] of Object.entries(sidecarRoutes)) {
      for (const [key, entries] of Object.entries({ ...routes })) {
        if (!identitySplitApplies(identityFlag, identityKeys, slug, key)) continue;
        // CIV-1582: today's map is the route's last period, so the test also runs across the boundary between the last
        // archived period and today (TriMet 10: Harold St until 2022, Steele today, 65% shared). Today's segment keeps
        // the key; an earlier route becomes "<number> (<years>)" and gets no current endpoint.
        const today = currentHeadways[slug]?.[key];
        const todayPeriod = today && (today.geometry || today.routeLongName)
          ? [{ periodKey: TODAY_PERIOD_KEY, sortKey: buildDate, year: buildYear, name: today.routeLongName, termini: terminiOf(today.geometry), line: today.geometry ?? null }]
          : [];
        // The line is stored under the key the feed used, which for an aliased route can be an old key (SEPTA T5 Bus ← 36B).
        const lineOf = (periodKey: string) => {
          const lines = shapePeriods[slug]?.get(periodKey)?.routes;
          const k = lines ? aliasedLineKey(x => !!lines[x]?.c, key, routeAliases[slug]) : undefined;
          return k ? lines![k].c : undefined;
        };
        const { segments, splits } = splitRouteHistory([...entries.map(e => ({
          periodKey: e.periodKey,
          sortKey: e.v2.refDate,
          year: Number(e.v2.refDate.slice(0, 4)),
          // CIV-1485: a route whose only name is its number reads the feed's description (historyNameFromDesc).
          name: e.v2.desc ?? e.v2.name,
          termini: terminiOf(lineOf(e.periodKey)),
          line: lineOf(e.periodKey) ?? null,
        })), ...todayPeriod], key);
        if (segments.length < 2) continue;
        splitCount++;
        for (const sp of splits) console.log(`  identity split ${slug}/${key}: ${sp.fromYear} "${sp.before}" -> ${sp.toYear} "${sp.after}" (${sp.verdict.reason})`);
        // Change files with no sidecar go to the segment their date falls in.
        const starts = segmentStarts(segments, getPeriodKeySortValue, TODAY_PERIOD_KEY);
        const segmentOf = (periodKey: string) => {
          const v = getPeriodKeySortValue(periodKey);
          let i = 0;
          while (i + 1 < starts.length && v >= starts[i + 1]) i++;
          return i;
        };
        const changes = archiveRoutes[slug]?.[key] ?? [];
        segments.slice(0, -1).forEach((seg, i) => {
          const newKey = splitKey(key, seg);
          const keys = new Set(seg.periodKeys);
          routes[newKey] = entries.filter(e => keys.has(e.periodKey));
          routes[key] = routes[key].filter(e => !keys.has(e.periodKey));
          if (archiveRoutes[slug]) {
            archiveRoutes[slug][newKey] = changes.filter(c => segmentOf(c.periodKey) === i);
            archiveRoutes[slug][key] = archiveRoutes[slug][key].filter(c => segmentOf(c.periodKey) !== i);
          }
          (splitOrigin[slug] ??= {})[newKey] = key;
        });
      }
    }
    console.log(`Route identity: ${splitCount} route keys split.`);
  }

  const currentYear = new Date().getFullYear();
  const historyData: any[] = [];
  const shapeRouteYears: Record<string, ShapeRouteYear[]> = {};

  // 4. Build per-agency history from per-route change events
  for (const [slug, routeMap] of Object.entries(archiveRoutes)) {
    const registryEntry = registryBySlug.get(slug);
    const current = currentHeadways[slug] ?? {};
    const agencyRoutes: any[] = [];
    const weekendOnlyKeys = weekendOnlyKeysFor(routeAliases[slug]);
    const keptByRoute: Record<string, Array<{ label: string; year: number; weekdayHeadwayMin: number | null }>> = {};

    const retired = new Set(retiredRoutes[slug] ?? []);
    for (const [routeShortName, changes] of Object.entries(routeMap)) {
      if (retired.has(routeShortName)) continue;
      let snapshots: Array<{ label: string; year: number; weekdayHeadwayMin: number | null; headwayByPeriod?: HeadwayByPeriod; noTripPeriods?: PeriodKey[]; geometry?: number[][] }>;
      if (v2) {
        // v2: join change files with sidecar entries by period key, drop invalid snapshots,
        // order by real date and keep one snapshot per year (see historyV2Build.ts).
        const candidates: Candidate[] = joinCandidates(holidayPeriods[slug] ? changes.filter(c => !holidayPeriods[slug].has(c.periodKey)) : changes, sidecarRoutes[slug]?.[routeShortName] ?? []);
        const built = buildRouteSnapshots(slug, routeShortName, candidates, buildYear, buildReport, { weekendOnlyRoute: weekendOnlyKeys.has(routeShortName), buildYm });
        for (const b of built) {
          (shapeRouteYears[slug] ??= []).push({ routeKey: routeShortName, year: b.year, periodKey: b.periodKey, lookupKeys: [routeShortName, ...(splitOrigin[slug]?.[routeShortName] ? [splitOrigin[slug][routeShortName]] : []), ...aliasesFor(routeAliases, slug, routeShortName)] });
        }
        snapshots = built
          .map(({ periodKey: _pk, processedAt: _pa, ...snap }) => ({
            ...snap,
            geometry: isDrawableLineCoordinates(snap.geometry) ? snap.geometry : undefined,
          }));
        keptByRoute[routeShortName] = snapshots;
      } else {
        // Default (origin/main): sort change events chronologically, one snapshot per archived change.
        changes.sort((a, b) => getPeriodKeySortValue(a.periodKey) - getPeriodKeySortValue(b.periodKey));
        snapshots = changes.map(c => {
          const { year, label } = parsePeriodKey(c.periodKey);
          return { label: c.label ?? label, year, weekdayHeadwayMin: c.headway, headwayByPeriod: c.headwayByPeriod, ...(c.noTripPeriods ? { noTripPeriods: c.noTripPeriods } : {}), ...(c.trunkHeadway != null ? { trunkHeadwayMin: c.trunkHeadway } : {}), ...(c.trunkHeadwayByPeriod ? { trunkHeadwayByPeriod: c.trunkHeadwayByPeriod } : {}), geometry: isDrawableLineCoordinates(c.geometry) ? c.geometry : undefined };
        });
      }

      const materializeAllPeriods = coverageBySlug[slug]?.materializeAllPeriods === true;
      // Normal history is change-only. The period-materialization experiment
      // deliberately keeps each archived period so the scrubber can land on
      // a documented schedule even when the route's headway is unchanged.
      // v2: a sidecar-backed snapshot is never dropped for being unchanged (every year the route ran
      // is listed); old change-file snapshots still follow the change-only rule.
      let deduped: any[] = filterSnapshotsForPublish(snapshots, { materializeAllPeriods, keepEveryV2Year: v2 });
      // Default: whether the live endpoint is appended is decided from the archive as origin/main saw it
      // (including any future-dated last point), then future-dated points are dropped: a period after the
      // build year is a feed that has not started, not a past year.
      const lastArchivedYear: number | undefined = deduped[deduped.length - 1]?.year;
      if (!v2) deduped = deduped.filter(s => s.year <= buildYear);

      // Add current Atlas data as the final point whenever it is newer than
      // the archive. Even an unchanged headway gets a current endpoint when
      // the route has a meaningful historical series.
      const manualRoute = BASE_HISTORY
        .find(a => a.slug === slug)?.routes
        .find(r => r.routeShortName === routeShortName);
      const currentRoute = resolveCurrentHistoryRoute(
        { routeShortName, currentRouteShortNames: v2 ? currentRouteShortNamesFor(routeShortName, manualRoute?.currentRouteShortNames, routeAliases[slug]) : manualRoute?.currentRouteShortNames },
        current,
      );
      // v2: a route with no all-day value now (limited, or no stamp) gets no current endpoint:
      // the old fastest-pattern value is never used in its place. Default: origin/main's rule.
      if (currentRoute && (!v2 || currentRoute.headway != null)) {
        const alreadyCurrentYear = v2 ? snapshots.some(s => s.year === currentYear) : lastArchivedYear === currentYear;
        if (!alreadyCurrentYear) {
          deduped.push({
            label: String(currentYear),
            year: currentYear,
            weekdayHeadwayMin: currentRoute.headway,
            headwayByPeriod: currentRoute.headwayByPeriod,
            ...(currentRoute.trunkHeadway != null ? { trunkHeadwayMin: currentRoute.trunkHeadway } : {}),
            ...(currentRoute.trunkHeadwayByPeriod ? { trunkHeadwayByPeriod: currentRoute.trunkHeadwayByPeriod } : {}),
            geometry: currentRoute.geometry,
          });
        }
      }

      // Independent trip-duration comparison: only attaches when the route's
      // stop sequence was identical across every archived period being
      // compared. Never a caveat when unstable -- just omitted, so a rider
      // never sees a comparison that might be comparing two different
      // physical alignments (see docs/roadmap/EXPERIMENT_IDEAS.md).
      // De-dupe by periodKey (routine weekly refreshes can archive the same
      // service period more than once) before looking for a stable run.
      // v2: a trip-duration file is keyed by its feed's END date, so the key is never its label: each
      // period is dated by when its feed ran (the file's refDate, else the same period's v2 sidecar),
      // a period with no such date is left out, and so is one dated after the build month (CIV-1124:
      // BART "Jan 2027"). Default: origin/main's period-key labels.
      const rawTripDurationEntries = tripDurationRoutes[slug]?.[routeShortName] ?? [];
      const uniqueTripDurationEntries = rawTripDurationEntries
        .filter((entry, i) => i === 0 || entry.periodKey !== rawTripDurationEntries[i - 1].periodKey);
      const tripDurationEntries = !v2
        ? uniqueTripDurationEntries.map(entry => ({ ...entry, label: parsePeriodKey(entry.periodKey).label }))
        : uniqueTripDurationEntries
          .flatMap(entry => {
            const refDate = entry.refDate ?? sidecarRefDates[slug]?.[entry.periodKey];
            const label = labelFromRefDate(refDate);
            if (!label) { tripDurationUndated++; return []; }
            return afterBuildMonth(label, Number(refDate!.slice(0, 4)), buildYm) ? [] : [{ ...entry, refDate: refDate!, label }];
          })
          .sort((a, b) => Number(a.refDate) - Number(b.refDate));

      let tripDuration: { firstLabel: string; firstMinutes: number; lastLabel: string; lastMinutes: number } | undefined;
      if (tripDurationEntries.length >= 2) {
        // Requiring the *entire* archive to match is unrealistic -- agencies
        // relabel stop/platform IDs over a decade+ of history (confirmed:
        // BART did this around Jan 2026) without the physical alignment
        // actually changing, and the conservative exact-match rule can't
        // tell that apart from a real change. So instead of the whole range,
        // use the longest trailing run of periods (ending at the newest)
        // that all share an identical stop sequence -- i.e. "how long has
        // today's alignment been unchanged," which is also the more useful
        // comparison for a rider than an arbitrary older baseline.
        let start = tripDurationEntries.length - 1;
        while (
          start > 0 &&
          JSON.stringify(tripDurationEntries[start - 1].stopSequence) === JSON.stringify(tripDurationEntries[start].stopSequence)
        ) {
          start--;
        }
        const stableRun = tripDurationEntries.slice(start);
        if (stableRun.length >= 2) {
          const firstEntry = stableRun[0];
          const lastEntry = stableRun[stableRun.length - 1];
          tripDuration = {
            firstLabel: firstEntry.label,
            firstMinutes: firstEntry.durationMinutes,
            lastLabel: lastEntry.label,
            lastMinutes: lastEntry.durationMinutes,
          };
        }
      }

      // Always require at least 2 snapshot points structurally -- the History
      // UI's oldest-vs-newest display needs a real range regardless of
      // whether a trip-duration comparison also exists for this route.
      // v2: a route with a sidecar-backed snapshot ran in that year, so a single point is listed
      // (every route that ran in a year is drawn). A v1-only single snapshot is still dropped.
      if (deduped.length < 2 && !(v2 && deduped.some(s => s.v2 !== undefined))) continue;

      // Only include if headway actually changed between first and last in
      // normal change-only mode. Materialized periods are intentionally kept
      // even when a route's value stayed constant across the archive. A
      // stable trip-duration comparison is also reason enough to keep a
      // route whose headway itself never changed.
      if (isFlatRouteToSkip(deduped, { materializeAllPeriods, hasTripDuration: !!tripDuration, keepEveryV2Year: v2 })) continue;

      const routeLongName = currentRoute?.routeLongName
        ?? changes.find(c => c.routeLongName)?.routeLongName
        ?? sidecarRoutes[slug]?.[routeShortName]?.find(e => e.v2.name)?.v2.name
        ?? routeShortName;

      agencyRoutes.push({
        routeShortName,
        routeName: routeLongName,
        currentRouteType: currentRoute?.routeType,
        currentBusSubType: currentRoute?.busSubType,
        snapshots: deduped,
        tripDuration,
      });
    }

    // Report-only visibility checks (nothing is dropped or changed).
    const currentKeys = v2 ? Object.keys(current) : [];
    if (v2) buildReport.visibility.push(visibilityCheck(slug, keptByRoute, currentKeys, buildYear, key =>
      resolveCurrentHistoryRoute({ routeShortName: key, currentRouteShortNames: currentRouteShortNamesFor(key, undefined, routeAliases[slug]) }, current) != null,
      { urls: registryEntry?.supplementalFeedUrls ?? [], sidecarPeriodsByUrl: sidecarSupplementalPeriods[slug] }));

    if (agencyRoutes.length === 0) continue;

    // Sort routes by magnitude of change (biggest % shift first)
    agencyRoutes.sort((a, b) => {
      // A weekend-only route has no weekday value to compare: it sorts as unchanged.
      const pct = (r: any[]) => r[0].weekdayHeadwayMin == null || r[r.length - 1].weekdayHeadwayMin == null ? 0 : Math.abs(r[r.length - 1].weekdayHeadwayMin / r[0].weekdayHeadwayMin - 1);
      return pct(b.snapshots) - pct(a.snapshots);
    });

    const name = registryEntry?.name ?? slug;
    const region = registryEntry?.region ?? '';
    const center = registryEntry?.center;

    historyData.push({
      slug,
      name,
      region,
      center,
      coverageYears: coverageBySlug[slug]?.coverageYears?.filter(y => y <= buildYear),
      routes: agencyRoutes,
    });
    console.log(`  ${name}: ${agencyRoutes.length} routes with changes`);
  }

  if (v2) {
    // CIV-843: years about to be published whose routes lose their real line (no shape_id, or one not in
    // shapes.txt). Only agencies with shape files are checked; one without any has no lines to lose.
    // CIV-2051 (#1659): never the agency's latest published year. History draws that year on today's map lines and
    // reads no year shape for it (historyYearMap.ts yearShape), so its change-file points warned as "not drawn" while
    // they draw (Kingston 2026: 28 of 28 warned, all drawn).
    for (const slug of Object.keys(shapeRouteYears).sort()) {
      const periods = shapePeriods[slug];
      const published = historyData.find(entry => entry.slug === slug);
      const latestYear = published ? yearsAvailable(published).at(-1) : undefined;
      if (periods?.size) buildReport.shapeGaps.push(...shapeGaps(slug, periods, shapeRouteYears[slug].filter(ry => ry.year !== latestYear)));
    }
    // Build report: every dropped snapshot (slug, route, label, reason) and the year rules' effects.
    const reportPath = resolve('tmp/history-build-report.json');
    mkdirSync(dirname(reportPath), { recursive: true });
    writeFileSync(reportPath, JSON.stringify(buildReport, null, 2));
    console.log(`Build report: ${buildReport.drops.length} snapshots dropped, ${buildReport.superseded} same-year superseded, ${buildReport.yearDisagreements.length} year disagreements >25%, ${buildReport.mixedMethodRoutes.length} routes mixing old and v2 values -> ${reportPath}`);
    for (const v of buildReport.visibility) {
      if (v.currentWithoutRecentSnapshot.length || v.oldKeysWithoutCurrentMatch.length || v.spikes.length) {
        console.log(`  visibility ${v.slug}: ${v.currentWithoutRecentSnapshot.length} current routes without a recent snapshot, ${v.oldKeysWithoutCurrentMatch.length} old keys without a current match, ${v.spikes.length} spikes`);
      }
    }
    for (const v of buildReport.visibility) for (const note of v.supplementalNotes) console.log(`  ${note}`);
    if (tripDurationUndated) console.log(`  left out ${tripDurationUndated} trip-duration periods with no in-service date`);
    for (const d of buildReport.droppedHolidayPeriods) console.log(`  dropped holiday period ${d.slug}/${d.periodKey} (refDate ${d.refDate}, ${d.routesAffected} routes): ${d.reason}`);
    for (const d of buildReport.repickedPeriods) console.log(`  re-picked ${d.slug}/${d.periodKey}: refDate ${d.from} -> ${d.to} (year ${d.fromYear} -> ${d.toYear}, ${d.routes} routes): ${d.reason}`);
    for (const d of buildReport.drops.slice(0, 50)) console.log(`  dropped ${d.slug}/${d.route} "${d.label}": ${d.reason}`);
    // Loud on purpose (CIV-843): a GitHub Actions annotation in CI, a warning line locally.
    for (const g of buildReport.shapeGaps) console.warn(`${process.env.GITHUB_ACTIONS ? '::warning title=History shape gap::' : ''}${formatShapeGap(g)}`);
    if (buildReport.shapeGaps.length) console.warn(`${buildReport.shapeGaps.length} History years would publish routes without their real line (see shapeGaps in ${reportPath}).`);
  }

  if (verifyOnly) {
    if (failedFiles > 0) process.exitCode = 1;
    return;
  }

  // 4b. v2 shapes: the deduped per-agency files (a separate, lazily loaded file; history-config.json is untouched).
  if (v2) {
    for (const entry of historyData) {
      const periods = shapePeriods[entry.slug];
      if (!periods || periods.size === 0) continue;
      const { file, stats } = compileAgencyShapes(entry.slug, periods, shapeRouteYears[entry.slug] ?? []);
      const body = JSON.stringify(file);
      console.log(`  shapes ${entry.slug}: ${stats.withShape}/${stats.routeYears} route-years with a shape, ${stats.distinctShapes} stored lines, ${(body.length / 1024).toFixed(0)} KB`);
      if (dryRun) {
        const outPath = resolve(`tmp/history-v2-shapes/${entry.slug}.json`);
        mkdirSync(dirname(outPath), { recursive: true });
        writeFileSync(outPath, body);
      } else {
        await r2Put(`atlas/history-v2-shapes/${entry.slug}.json`, body);
      }
    }
  }

  // 5. Write history-config.json to public R2 bucket
  if (dryRun) {
    const outPath = resolve('tmp/history-config.dry-run.json');
    writeFileSync(outPath, JSON.stringify(historyData, null, 2));
    console.log(`Dry run — wrote ${historyData.length} agencies to ${outPath} instead of R2.`);
    return;
  }
  await r2Put('atlas/history-config.json', JSON.stringify(historyData));
  console.log(`Generated ${historyData.length} agencies → atlas/history-config.json (R2)`);
  // Keep the UI's small eligible-agency list in step with what was just published (commit it).
  const eligible = writeHistoryAgencyList(historyData, { realYearsOnly: v2 });
  console.log(`Wrote shared/data/history-agencies.json (${eligible} agencies) — commit it`);
}

/** Archive keys under a v2 prefix, plus any local ones from --local-archive (CIV-415). */
async function listV2Archive(prefix: string): Promise<string[]> {
  const keys = new Set(await r2ListArchive(prefix));
  if (localArchive && existsSync(resolve(localArchive, prefix))) {
    for (const slug of readdirSync(resolve(localArchive, prefix))) {
      const dir = resolve(localArchive, prefix, slug);
      if (!statSync(dir).isDirectory()) continue;
      for (const f of readdirSync(dir)) if (f.endsWith('.json')) keys.add(`${prefix}${slug}/${f}`);
    }
  }
  return [...keys];
}
/** A v2 archive object, the local --local-archive copy first (CIV-415). */
async function getV2Archive(key: string): Promise<string | null> {
  if (localArchive && existsSync(resolve(localArchive, key))) return readFileSync(resolve(localArchive, key), 'utf8');
  return r2GetArchive(key);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
