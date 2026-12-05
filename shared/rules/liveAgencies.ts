/**
 * CIV-4112: the one table of the agencies the cloud recorder (atlas.live.v2) keeps, with what is true of each. The recorder
 * lists in shared/liveArchiveFeeds.ts (RECORDER_SLUGS, RECORDING_SLUGS, RECORDER_ANALYSIS_ONLY_SLUGS, the live-v2 shard's
 * v2Slugs) and LIVE_PRIVATE_SLUGS in shared/rules/live.ts are all derived from it, so adding or changing an agency is one
 * edit here. Row order is the recorder's order.
 *
 * Flags:
 * - `analysisOnly` (CIV-4076, from CIV-2914): kept for analysis, not on Live's map, so the public cloud reader never answers
 *   for it. Kingston is also kept private under CIV-1716.
 * - `private` (CIV-4071): recorded before the agency has agreed; off every public list and answer, and never listed as recording.
 *
 * The polled routes (LIVE_POLLING_ROUTES) are per-route settings, not per-agency, so they stay in shared/livePollingConfig.ts.
 * No imports, so the Workers can bundle it.
 */
export interface LiveAgencyFlags { analysisOnly?: true; private?: true }

export const LIVE_AGENCIES = {
  hamilton: {},
  ttc: {},
  kingston: { analysisOnly: true },
  mbta: { analysisOnly: true },
  yrt: {},
  drt: { analysisOnly: true },
  brampton: { analysisOnly: true },
  burlington: {},
  edmonton: {},
  halifax: {},
  sfmta: {},
  spokane: { private: true },
} as const satisfies Record<string, LiveAgencyFlags>;

/** The table's slugs in row order: every recorder agency, or only those carrying the flag. */
export const liveAgencySlugs = (flag?: keyof LiveAgencyFlags): readonly string[] =>
  Object.entries(LIVE_AGENCIES as Record<string, LiveAgencyFlags>).filter(([, flags]) => !flag || flags[flag]).map(([slug]) => slug);
