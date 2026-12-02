#!/usr/bin/env npx tsx
/**
 * Restore the newest available snapshot for active agencies whose public
 * processed artifacts were removed by the old "current-only" cleanup.
 *
 * Archive snapshots are inspected by their actual GTFS service dates, then
 * processed and published as atlas/{slug}*.json. Raw zips live only in the
 * private archive bucket (no public gtfs/{slug}.zip any more); the archive
 * object is left in place, and a feed downloaded because no archive existed
 * is archived under its stamped key.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import './loadEnv.js';
import type { AgencyIdPick } from './filterGtfs.js';
import JSZip from 'jszip';
import { parseCsv } from './parseGtfs.js';
import { calendarWithTrips, latestAdvertisedServiceDate } from './feedFreshness.js';
import { type GtfsPreprocessSetting } from './process-core.js';
import { downloadFeedBuffer, loadSupplementalFeeds, processAgencyFeeds } from './agencyFeeds.js';
import { resolveFeedUrl } from './feedUrl.js';
import {
  rawFeedArchiveKey,
  r2Get,
  r2GetArchiveBuffer,
  r2ListArchive,
  r2Put,
  r2PutArchive,
} from './r2.js';
import { buildAgencyIndex } from './agencyIndex.js';
import { buildHiddenRoutesForAgency, mergeHiddenRoutes, type HiddenRoutesFile } from './hiddenRoutes.js';
import { recordedFeedExpiry } from './refreshMeta.js';
import { isActiveProductionFeed, isStalePrimaryProductionFeed, type FeedAvailabilityEntry, todayUtcYmd } from '../shared/feedAvailability.js';
import { bumpPublicDataVersion } from './dataVersion.js';
import { resolveAgencyTimezone } from '../shared/agencyTimezone.js';
import { configFromIndexEntry } from '../shared/agencyRegistryName.js';
import { assertKnownFlags } from './cliFlags.js';
import { timetableUploadOn } from './runArtifacts.js';

interface Agency extends FeedAvailabilityEntry {
  slug: string;
  name: string;
  center?: [number, number];
  timezone?: string | null;
  timezoneOverride?: string;
  feedUrl?: string | null;
  feedApiKeyEnvVar?: string;
  feedApiKeyParam?: string;
  supplementalFeedUrls?: string[];
  agencyId?: AgencyIdPick;
  routeTypes?: number[];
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
  fare?: number;
  lastFeedVersion?: string | null;
  lastRawArchiveKey?: string | null;
  [key: string]: unknown;
}

interface FeedInfo {
  expiry: string | null;
  version: string | null;
}

interface Candidate {
  key: string;
  stem: string;
  body: Buffer;
  info: FeedInfo;
}

const indexPath = resolve('public/data/index.json');
const today = todayUtcYmd().replace(/-/g, '');

async function readFeedInfo(body: Buffer): Promise<FeedInfo> {
  try {
    const zip = await JSZip.loadAsync(body);
    const findEntry = (name: string) => zip.file(name) ?? zip.file(
      Object.keys(zip.files).find(file => file.endsWith(`/${name}`) && !zip.files[file].dir) ?? '',
    );
    const rows = async (name: string): Promise<Array<Record<string, string>>> => {
      const entry = findEntry(name);
      return entry ? parseCsv<Record<string, string>>(await entry.async('text')) : [];
    };
    const feedInfo = (await rows('feed_info.txt'))[0] ?? {};
    // #1768: only services some trip runs on, as processing records them.
    const { calendar, calendarDates } = calendarWithTrips(await rows('calendar.txt'), await rows('calendar_dates.txt'), (await rows('trips.txt')).map(t => t.service_id));
    return {
      expiry: latestAdvertisedServiceDate({
        feedInfoEnd: feedInfo.feed_end_date,
        calendarEnds: calendar.map(row => row.end_date),
        calendarDates,
      }),
      version: feedInfo.feed_version || null,
    };
  } catch {
    return { expiry: null, version: null };
  }
}

function compareCandidates(a: Candidate, b: Candidate): number {
  const expiry = (a.info.expiry ?? '').localeCompare(b.info.expiry ?? '');
  if (expiry !== 0) return expiry;
  const version = (a.info.version ?? '').localeCompare(b.info.version ?? '');
  if (version !== 0) return version;
  return a.key.localeCompare(b.key);
}

async function newestArchiveCandidate(slug: string): Promise<Candidate | null> {
  const prefix = `gtfs/archive/${slug}/`;
  const keys = (await r2ListArchive(prefix)).filter(key => key.endsWith('.zip'));
  const candidates: Candidate[] = [];
  for (const key of keys) {
    const body = await r2GetArchiveBuffer(key);
    if (!body) continue;
    candidates.push({
      key,
      stem: key.slice(prefix.length, -'.zip'.length),
      body,
      info: await readFeedInfo(body),
    });
  }
  candidates.sort(compareCandidates);
  return candidates.at(-1) ?? null;
}

async function restoreAgency(agency: Agency, candidate: Candidate): Promise<{ agency: Agency; hiddenRoutes: ReturnType<typeof buildHiddenRoutesForAgency> }> {
  console.log(`\n${agency.slug}: ${candidate.stem} (service through ${candidate.info.expiry ?? 'unknown'})`);
  // Supplementals (e.g. a separate rail zip) are not archived, so they come from
  // their configured URLs; any failure fails this agency instead of restoring main-only data.
  const supplementalFeeds = await loadSupplementalFeeds(agency, downloadFeedBuffer);
  const result = await processAgencyFeeds(candidate.body, supplementalFeeds, agency, {}, message => console.log(`  ${message}`));
  if (result.featureCount === 0) throw new Error('processed feed produced 0 route features');

  const rawArchiveKey = candidate.stem || rawFeedArchiveKey(result.feedExpiry, result.feedVersion, candidate.body);
  // A feed fetched from its URL has no archive copy yet; keep it so the data can be rebuilt.
  if (!candidate.stem) {
    await r2PutArchive(`gtfs/archive/${agency.slug}/${rawArchiveKey}.zip`, candidate.body, 'application/zip');
  }
  await Promise.all([
    r2Put(`atlas/${agency.slug}.json`, result.geojson),
    r2Put(`atlas/${agency.slug}-stops.json`, result.stopsJson),
    r2Put(`atlas/${agency.slug}-corridors.json`, result.corridorsGeojson),
    r2Put(`atlas/${agency.slug}-trips.json`, result.tripsJson),
    r2Put(`atlas/${agency.slug}-stops-meta.json`, result.stopsMetaJson),
    r2Put(`atlas/${agency.slug}-sections.json`, result.sectionsJson),
    // CIV-3205: off until the CIV-3213 rebuild (ATLAS_TIMETABLE_UPLOAD, runArtifacts.ts).
    ...(timetableUploadOn() ? [r2Put(`atlas/${agency.slug}-timetable.json`, result.timetableJson)] : []),
  ]);

  // Same rule as refresh: the later of feed_info's end and the capped calendar end (#687).
  const lastFeedExpiry = recordedFeedExpiry(result.feedExpiry, result.calendarExpiry, today, result.calendarOnlyEnd);
  const updated: Agency = {
    ...agency,
    center: result.center ?? agency.center,
    timezone: resolveAgencyTimezone(result.timezone, agency),
    lastFeedExpiry,
    lastPeekedExpiry: result.calendarExpiry,
    lastFeedVersion: result.feedVersion,
    lastRawArchiveKey: rawArchiveKey,
    lastRefreshedAt: todayUtcYmd(),
  };
  return {
    agency: updated,
    hiddenRoutes: buildHiddenRoutesForAgency(updated, result.geojson),
  };
}

async function main(): Promise<void> {
  assertKnownFlags(process.argv.slice(2), {}); // CIV-3017: a mistyped flag must not turn into a real write
  const index = JSON.parse(readFileSync(indexPath, 'utf8')) as { agencies: Agency[] };
  // Stale in each agency's own local date (agencyTodayYmd, the default).
  const targets = index.agencies.filter(agency => isStalePrimaryProductionFeed(agency));
  const archiveKeys = await r2ListArchive('gtfs/archive/');
  console.log(`Restoring ${targets.length} stale active agencies from ${archiveKeys.length} archive objects.`);

  const restored: string[] = [];
  const failed: string[] = [];
  const hiddenUpdates: Array<{ agencySlug: string; routes: ReturnType<typeof buildHiddenRoutesForAgency> }> = [];
  for (const agency of targets) {
    try {
      let candidate = await newestArchiveCandidate(agency.slug);
      if (!candidate && agency.feedUrl) {
        console.log(`\n${agency.slug}: no archived ZIP; trying ${agency.feedUrl}`);
        const body = await downloadFeedBuffer(resolveFeedUrl(agency.feedUrl, agency.feedApiKeyEnvVar, agency.feedApiKeyParam)!);
        const info = await readFeedInfo(body);
        candidate = { key: '', stem: '', body, info };
      }
      if (!candidate) throw new Error('no archived ZIP and no feed URL');

      const result = await restoreAgency(agency, candidate);
      const updated = result.agency;
      const position = index.agencies.findIndex(item => item.slug === agency.slug);
      index.agencies[position] = updated;
      const configPath = resolve('config/agencies', `${agency.slug}.json`);
      if (existsSync(configPath)) writeFileSync(configPath, `${JSON.stringify(configFromIndexEntry(updated as unknown as Record<string, unknown>), null, 2)}\n`);
      hiddenUpdates.push({ agencySlug: agency.slug, routes: result.hiddenRoutes });
      restored.push(agency.slug);
    } catch (error) {
      failed.push(`${agency.slug}: ${error instanceof Error ? error.message : String(error)}`);
      console.error(`  FAILED ${agency.slug}: ${failed.at(-1)}`);
    }
  }

  writeFileSync(indexPath, `${JSON.stringify(index, null, 2)}\n`);

  const agencyIndex = buildAgencyIndex(index.agencies);
  await r2Put('atlas/agencies.json', JSON.stringify(agencyIndex));
  let hiddenRoutes: HiddenRoutesFile | null = null;
  const hiddenRaw = await r2Get('atlas/hidden-routes.json');
  if (hiddenRaw) hiddenRoutes = JSON.parse(hiddenRaw) as HiddenRoutesFile;
  const mergedHiddenRoutes = mergeHiddenRoutes(
    hiddenRoutes,
    hiddenUpdates,
    new Set(index.agencies.filter(agency => isActiveProductionFeed(agency)).map(agency => agency.slug)),
  );
  await r2Put('atlas/hidden-routes.json', JSON.stringify(mergedHiddenRoutes));
  await bumpPublicDataVersion(`restore active feeds (${restored.length})`);

  console.log(`\nRestored ${restored.length}/${targets.length} agencies.`);
  if (failed.length) {
    console.error(`Failed ${failed.length}:`);
    for (const message of failed) console.error(`  ${message}`);
    process.exitCode = 1;
  }
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
