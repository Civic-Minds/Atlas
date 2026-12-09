import '../loadEnv.js';
import { r2GetArchiveBuffer } from '../r2.js';
import { processAgencyFeeds } from '../agencyFeeds.js';
import { summarizeArtifact } from '../releaseDiff.js';
import type { SameWeekLive } from '../releaseDiffChecks.js';
import type { AgencyEntry } from './types.js';

/**
 * CIV-4814: the live feed (the agency's last archived raw zip) read on the new output's service week, for the drop guard
 * (releaseDiffChecks.acceptSameWeekDrop). The main feed alone, as the same-season check reads it: supplemental zips are
 * not archived by date, so an agency with supplemental feeds is not read again. Null when there is nothing to read or the
 * live feed can't be read on that week (it picks another), so the drop stays as the guard found it.
 */
export async function sameWeekLiveCounts(
  agency: AgencyEntry,
  liveArchiveStem: string | null | undefined,
  weekStart: string | null,
  writeLog: (msg: string) => void,
): Promise<SameWeekLive | null> {
  if (!liveArchiveStem || !weekStart || (agency.supplementalFeedUrls?.length ?? 0) > 0) return null;
  const feed = `gtfs/archive/${agency.slug}/${liveArchiveStem}.zip`;
  try {
    const buf = await r2GetArchiveBuffer(feed);
    if (!buf) {
      writeLog(`\n  [info] same week: live feed ${feed} not found\n  `);
      return null;
    }
    const old = await processAgencyFeeds(buf, [], { ...agency, supplementalFeedUrls: [] }, { serviceAnchor: weekStart, force: false });
    if (old.serviceWeekStart !== weekStart) {
      writeLog(`\n  [info] same week: the live feed reads the week from ${old.serviceWeekStart ?? '?'}, not ${weekStart}; drop left as found\n  `);
      return null;
    }
    const counts = summarizeArtifact(old.geojson, old.stopsJson, agency.slug).counts;
    writeLog(`\n  [info] same week (from ${weekStart}): live feed ${feed} reads departures ${JSON.stringify(counts.departures ?? {})}\n  `);
    return { feed, weekStart, counts };
  } catch (err) {
    writeLog(`\n  [warn] same week: check failed (${err instanceof Error ? err.message : err})\n  `);
    return null;
  }
}
