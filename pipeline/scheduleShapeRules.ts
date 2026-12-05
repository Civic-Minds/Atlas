import { MIN_SCHEDULE_DEPARTURES } from '../shared/rules/frequency.js';

/** Departures packed into this many minutes or fewer are a burst, not a schedule. */
export const BURST_MAX_SPAN_MINUTES = 90;
/** A rush-hour block needs this many departures to hold a tier of its own (#720). */
export const MIN_PEAK_BLOCK_DEPARTURES = 4;
/** #720: service spanning less than this share of the grading window is limited (time-limited), not all-day. */
export const ALL_DAY_MIN_COVERAGE = 0.4;
// #720: three repeated departures are the minimum evidence for a schedule (shared with the card, #773).
export { MIN_SCHEDULE_DEPARTURES };
/** ...and this many minutes from first to last departure, at least. */
export const MIN_PEAK_BLOCK_SPAN_MINUTES = 60;

/**
 * Whether a rush-hour block of `MIN_PEAK_BLOCK_DEPARTURES` or more departures over `span`
 * minutes holds `tier` (#720): the span covers an hour and at least two cycles of the tier, so a
 * tier is never read off less than one headway cycle's worth of service. An infrequent tier (no
 * upper bound) needs two of the block's median gaps.
 */
export function peakBlockHoldsTier(tier: string, gaps: readonly number[], span: number): boolean {
    if (tier === 'span' || gaps.length === 0) return false;
    const cycle = Number(tier);
    const sorted = [...gaps].sort((a, b) => a - b);
    // #1254: a block whose buses all come well inside the tier reads its own longest gap as the cycle, not the tier's
    // ceiling: OC Transpo 187 AM (06:38, 07:08, 07:36, 08:08) misses every 30 on one 32-minute gap, so it reads every 60,
    // and two cycles of 60 (two hours) would leave a steady 90-minute block one-off.
    const tierCycle = Number.isFinite(cycle) ? Math.min(cycle, sorted[sorted.length - 1]) : sorted[Math.floor(sorted.length / 2)];
    return span >= Math.max(MIN_PEAK_BLOCK_SPAN_MINUTES, 2 * tierCycle);
}
/** A burst is a variant only of a regular pattern running within this many minutes of it (#732). */
export const BURST_SIBLING_WINDOW_MINUTES = 60;
