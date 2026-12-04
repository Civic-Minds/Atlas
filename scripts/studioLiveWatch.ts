/**
 * CIV-3866: the daily watch on Studio Live, run at the end of studio-live-refresh.yml's publish run so a stuck build or a
 * thin recording day shows up within a day instead of sitting unnoticed for a week (the one-week bar, CIV-3490).
 *
 * - **Stale builds.** An agency still being recorded whose pointer entry was built STUDIO_LIVE_STALE_DAYS or more days ago.
 * - **Thin recorder days.** A recorder agency whose minutes covered yesterday are under Live's good-day share of its usual
 *   day (dayHealth: HEALTHY_DAY_SHARE of the median of the other days of its type), or that recorded nothing yesterday.
 *
 * The repository is public, so the report is counts only (#1811): no agency, route or figure. The names go to the job's
 * private log.
 */
import { dayHealth } from '../shared/routeMetrics';
import { dayTypeOfDate } from '../shared/liveCoverage';
import type { StudioLivePointer } from './studioLiveRun';

/** A build this many days old (or older) is stale: the daily run should have replaced it. */
export const STUDIO_LIVE_STALE_DAYS = 2;
/** Days of recorder history before yesterday that yesterday is judged against. */
export const STUDIO_LIVE_WATCH_HISTORY_DAYS = 14;

const DAY_MS = 86_400_000;

/** Agencies (of those given) whose pointer entry was built STUDIO_LIVE_STALE_DAYS or more days before `now`. */
export function staleAgencies(pointer: StudioLivePointer | null, slugs: readonly string[], now: Date): string[] {
  return slugs.filter(slug => {
    const builtAt = pointer?.agencies[slug]?.builtAt;
    return builtAt != null && now.getTime() - Date.parse(builtAt) >= STUDIO_LIVE_STALE_DAYS * DAY_MS;
  });
}

/**
 * Agencies whose recording yesterday was thin, from minutes covered per UTC day (snapshotsPerDay). An agency with no
 * earlier days is new and isn't judged; one with earlier days but none yesterday is thin.
 */
export function thinRecorderDays(minutesBySlug: ReadonlyMap<string, ReadonlyMap<string, number>>, yesterday: string): string[] {
  const thin: string[] = [];
  for (const [slug, byDate] of minutesBySlug) {
    const days = new Map([...byDate].filter(([d]) => d <= yesterday));
    if (![...days.keys()].some(d => d < yesterday)) continue;
    if (!days.has(yesterday)) days.set(yesterday, 0);
    if (!dayHealth(days, dayTypeOfDate).find(h => h.date === yesterday)?.healthy) thin.push(slug);
  }
  return thin;
}

/** The UTC dates to list for the recorder check: the history days and yesterday, oldest first. */
export function watchDates(now: Date): { yesterday: string; dates: string[] } {
  const day = (n: number) => new Date(now.getTime() - n * DAY_MS).toISOString().slice(0, 10);
  const dates = Array.from({ length: STUDIO_LIVE_WATCH_HISTORY_DAYS + 1 }, (_, i) => day(STUDIO_LIVE_WATCH_HISTORY_DAYS + 1 - i));
  return { yesterday: day(1), dates };
}

/** The public issue body (counts only, #1811) and whether anything is wrong. */
export function watchReport(r: { stale: number; recording: number; thin: number; recorders: number; yesterday: string; runUrl?: string }): { problem: boolean; body: string } {
  const problem = r.stale > 0 || r.thin > 0;
  const body = [
    `Studio Live daily watch (CIV-3866), ${r.yesterday} recording.`,
    '',
    `- Builds ${STUDIO_LIVE_STALE_DAYS}+ days old: ${r.stale} of ${r.recording} agencies being recorded.`,
    `- Recorders thin yesterday (under the good-day share of a usual day, nothing recorded, or not readable): ${r.thin} of ${r.recorders}.`,
    '',
    problem
      ? 'Counts only (#1811): the builtAt dates in the private pointer (studio-live/current.json) name the stale agencies. A stale build means the agency failed the good-days check or its analysis failed; a thin day means the recorder or the agency\'s feed was down.'
      : 'All clear.',
    ...(r.runUrl ? ['', `Run: ${r.runUrl}`] : []),
  ].join('\n');
  return { problem, body };
}
