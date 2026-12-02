import { headwayAbout, headwayAboutRange, headwayEvery, headwayEveryRange, headwayRangeShown } from './headwayText.js';

/**
 * CIV-3746 (Ryan, 2026-12-01, picked 1: "Do we need to refactor shit like where we show ranges because I feel like I say
 * "do we need to show a range" a lot"): the one place a frequency becomes "one number or a range" for the screen.
 *
 * Each surface still decides its own slow end by its settled rule (the route card's slowest far end, the list's map number,
 * CIV-2967; the Shared stretch's slowest stop, CIV-3491; a stop's longest gap) and passes it here. Whether that slow end is
 * shown, and how the text reads, is decided only here: a range appears when headwayRangeShown allows it, or where the
 * surface names the settled rule that shows it regardless (`settledRule`). A guard (frequencyDisplayGuard.test.ts) counts
 * every screen that still builds the text itself; that count only shrinks.
 */

export type FrequencyWording = 'every' | 'about' | 'everyCompact';

export interface FrequencyShownOptions {
  /** headwayRangeShown's ratio cap; a list passes Infinity where its slow line has its own number (CIV-2909). */
  maxRatio?: number;
  /**
   * A settled rule that shows the range whenever the slow end is slower, without the 5-minute and ratio checks, named for
   * the record (e.g. "CIV-2232 rule D: evenly spaced trips over an hour apart"). Only for rules in DECISIONS.
   */
  settledRule?: string;
}

/** The figures a screen shows: the number, and the slow end when a range is shown (else null). */
export function frequencyShown(value: number | null | undefined, slowEnd?: number | null, options: FrequencyShownOptions = {}): { value: number; top: number | null } | null {
  if (value == null || !Number.isFinite(value)) return null;
  if (slowEnd == null || !Number.isFinite(slowEnd) || slowEnd <= value) return { value, top: null };
  const shown = options.settledRule ? true : headwayRangeShown(value, slowEnd, options.maxRatio);
  return { value, top: shown ? slowEnd : null };
}

/**
 * The text for a number with a faster low end beside it (a route list's shared stretch, History's trunk, a stop row's sparse
 * low end): "every 15–52 min" when frequencyShown shows the range, else the number alone, "every 52 min". frequencyText
 * reads the other way round (the number first, a slower end after it), so with no range it shows the faster number.
 */
export function frequencyWithLowText(value: number | null | undefined, low?: number | null, wording: FrequencyWording = 'every', options: FrequencyShownOptions = {}): string {
  const f = frequencyShown(low, value, options);
  if (f?.top != null) return frequencyText(low, value, wording, options);
  if (wording === 'about') return headwayAbout(value);
  if (wording === 'everyCompact') return headwayEveryRange(value, value, true);
  return headwayEvery(value);
}

/** The text for a frequency: "every 8 min", or "every 8–15 min" when frequencyShown shows the slow end. */
export function frequencyText(value: number | null | undefined, slowEnd?: number | null, wording: FrequencyWording = 'every', options: FrequencyShownOptions = {}): string {
  const f = frequencyShown(value, slowEnd, options);
  if (!f) return headwayEvery(null);
  if (wording === 'about') return f.top != null ? headwayAboutRange(f.value, f.top) : headwayAbout(f.value);
  if (wording === 'everyCompact') return headwayEveryRange(f.value, f.top ?? f.value, true);
  return f.top != null ? headwayEveryRange(f.value, f.top) : headwayEvery(f.value);
}
