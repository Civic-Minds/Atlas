// Day names, the window and period constants, and the UTC date math every service-day module shares. Split out of serviceDays.ts (CIV-4132).
import { pipelineRunDateYmd } from '../pipelineTimeZone.js';
import { ALL_DAYS, type DayName } from '../../shared/rules/days.js';

export const DAY_NAMES: readonly DayName[] = ALL_DAYS;
export type { DayName };

/** Days before the anchor the table starts (so the anchor's own week is always whole). */
export const WINDOW_DAYS_BEFORE = 7;
/**
 * Days before the anchor read as history for a current period under two weeks long, only to tell
 * whether a thin day's services are the usual pattern or a one-off (Embark 302, stage 4). Never part
 * of the window: day selection and periods still read the 7 days before the anchor.
 */
export const HISTORY_DAYS_BEFORE = 28;
/** A current period with fewer table days than this reads the history above. */
export const SHORT_PERIOD_DAYS = 14;
/** Weeks from the anchor the table runs to: the anchor plus 55 days, 8 whole weeks. */
export const WINDOW_WEEKS_AFTER = 8;
/** Weeks a day's new pattern must hold before it counts as a new period, so a one- or two-week holiday, bridge or break is not one. */
export const MIN_NEW_PERIOD_WEEKS = 3;
/** Weeks of the old pattern needed before a change can be called. */
export const MIN_OLD_PERIOD_WEEKS = 2;
/** Share of the weeks looked at (up to 4 each side) that must carry the old and the new pattern. */
export const PERIOD_MAJORITY = 0.75;
/** A day seen on fewer weeks than this in its period has a thin vote, broken by the whole window (HSR 41, stage 4). */
export const MIN_VOTE_WEEKS = 3;
/** Weeks each of the two signatures of a two-week cycle must hold (Kingston 60's every-other-Sunday service, stage 4). */
export const MIN_CYCLE_WEEKS_EACH = 2;
/** Weeks looked at on each side of a possible period change. */
export const PERIOD_LOOK_WEEKS = 4;
/** #2093: the fewest weeks of the anchor's own calendar.txt rows that narrow a period's vote to them (anchorBlockWeeks). */
export const MIN_BLOCK_WEEKS = 2;


// Date math in UTC epoch days, so the result does not depend on the machine's time zone.
export function dayNumber(ymd: string): number {
  return Date.UTC(Number(ymd.slice(0, 4)), Number(ymd.slice(4, 6)) - 1, Number(ymd.slice(6, 8))) / 86400000;
}
export function ymdOf(day: number): string {
  const d = new Date(day * 86400000);
  return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
}
/** 0 = Monday ... 6 = Sunday. */
export function dayIndex(day: number): number {
  return (new Date(day * 86400000).getUTCDay() + 6) % 7;
}
export const isYmd = (s: string | null | undefined): s is string => !!s && /^\d{8}$/.test(s);

/**
 * The anchor every reading starts from: the day after the run, in the pipeline's time zone
 * (published data is in use from the next morning). Replaces the separate local and UTC
 * "today" copies (#1135).
 */
export function serviceAnchor(runDateYmd: string = pipelineRunDateYmd()): string {
  return ymdOf(dayNumber(runDateYmd) + 1);
}
