/**
 * CIV-4870: the two archive picks, each written once. reprocessArchivePick is the pick reprocess-derived-artifacts makes
 * (moved here unchanged); restoreArchiveOrder is the order restore-active-feeds sorts by. The read-only probe
 * (pipeline/ops/archivePickProbe.ts) lists where the two differ before restore is moved onto the reprocess pick.
 */
import { peekFeedDates, selectArchiveForAgency, selectByFeedDates, type ArchiveObject, type PeekedArchive } from './archiveSelection.js';
import { futureFeedHoldUntil, startedArchiveInstead } from './futureFeedHold.js';

export interface ArchivePickAgency {
  lastFeedExpiry?: string | null;
  lastRawArchiveKey?: string | null;
  excludeRouteShortNames?: string[];
}

export type ReprocessPick = { key: string; reason: string; uploaded: string | null } | { refuse: string } | null;

/** The zip reprocess builds from: the listing's pick (#859 date fallback, #1144 a not-yet-started zip never replaces one in service). */
export async function reprocessArchivePick(
  objects: ArchiveObject[],
  agency: ArchivePickAgency,
  todayYmd: string,
  getArchive: (key: string) => Promise<Buffer | null>,
): Promise<ReprocessPick> {
  // When the picked zip was archived: Atlas's first copy of that file (the listing-end safeguard).
  const withUploaded = (p: { key: string; reason: string }) => {
    const at = objects.find(o => o.key === p.key)?.lastModified;
    return { ...p, uploaded: at ? at.toISOString().slice(0, 10).replace(/-/g, '') : null };
  };
  const selection = selectArchiveForAgency(objects, agency, todayYmd);
  if (!selection.ok && selection.noArchive) return null;
  const zips = objects.filter(obj => obj.key.endsWith('.zip'));
  const peekAll = () => Promise.all(zips.map(async obj => {
    const buf = await getArchive(obj.key);
    return { obj, dates: buf ? await peekFeedDates(buf, agency.excludeRouteShortNames) : { feedStart: null, feedExpiry: null, feedVersion: null, feedInfoEnd: null } };
  })) as Promise<PeekedArchive[]>;
  let picked: { key: string; reason: string };
  let peeked: PeekedArchive[] | null = null;
  if (selection.ok) {
    picked = { key: selection.key, reason: selection.reason };
  } else {
    // Key dates and upload order disagree: read each zip's own service dates instead (#859).
    const prior = selection.reason.replace(/^cannot tell which archived zip is newest: /, '');
    peeked = await peekAll();
    const byDates = selectByFeedDates(peeked, todayYmd, prior, agency.lastFeedExpiry);
    if (!byDates.ok) return { refuse: byDates.reason };
    picked = { key: byDates.key, reason: byDates.reason };
  }
  // #1144: a zip whose timetable hasn't started never replaces one still in service.
  if (zips.length > 1) {
    const pickedBuf = peeked ? null : await getArchive(picked.key);
    const pickedStart = peeked
      ? peeked.find(p => p.obj.key === picked.key)?.dates.feedStart
      : pickedBuf ? (await peekFeedDates(pickedBuf, agency.excludeRouteShortNames)).feedStart : null;
    if (futureFeedHoldUntil({ feedStart: pickedStart, todayYmd, liveFeedExpiry: agency.lastFeedExpiry })) {
      const instead = startedArchiveInstead({ pickedKey: picked.key, peeked: peeked ?? await peekAll(), todayYmd, liveFeedExpiry: agency.lastFeedExpiry });
      if (instead && 'refuse' in instead) return instead;
      if (instead) return withUploaded(instead);
    }
  }
  return withUploaded(picked);
}

export interface RestoreCandidateInfo { key: string; info: { expiry: string | null; version: string | null } }

/** restore-active-feeds' order: latest service end, then feed_version, then key; the last one wins. */
export function restoreArchiveOrder(a: RestoreCandidateInfo, b: RestoreCandidateInfo): number {
  const expiry = (a.info.expiry ?? '').localeCompare(b.info.expiry ?? '');
  if (expiry !== 0) return expiry;
  const version = (a.info.version ?? '').localeCompare(b.info.version ?? '');
  if (version !== 0) return version;
  return a.key.localeCompare(b.key);
}
