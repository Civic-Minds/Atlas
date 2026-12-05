/**
 * CIV-4070 M4 / CIV-4075: stuck time, the time a vehicle stood still between stops on a Speed stretch. Every threshold is
 * STUCK_TIME's (shared/rules/live.ts). A run's spells are found as its traversals are built (shared/liveSpeed.ts
 * speedTraversals), each kept with the pattern stops either side of it; which stops are line ends is known only once every
 * run has been read, so dropLineEndSpells then leaves out the spells next to one and sets each traversal's stuckSec.
 */
import { STUCK_TIME } from './rules/live.js';
import { stationOrLoop } from './mainStretch.js';
import { haversineM } from './shapeProjection.js';
import { detectStandStills, SEGMENT_DEFAULTS, type Pattern, type Projected, type StandStill } from './segmentDelay.js';
import type { SpeedTraversal } from './liveSpeed.js';

/** The stuck-time thresholds: STUCK_TIME's, or another set in a test. */
export type StuckOpts = Pick<typeof STUCK_TIME, 'minSec' | 'stillM' | 'nearStopM' | 'weekends'>;

/** A stand-still away from any stop, with the pattern stops before and after it along the route. */
export interface StuckSpell extends StandStill {
  beforeStopId: string;
  afterStopId: string;
}

/**
 * A run's stand-stills away from any stop, each with its bracketing stops. A spell before the pattern's first stop or past
 * its last is an end-of-line wait and is left out here; spells next to other line ends are left out by dropLineEndSpells.
 */
export function stuckSpells(projected: Projected[], pattern: Pattern, opts: StuckOpts): StuckSpell[] {
  const found = detectStandStills(projected, pattern, {
    minSec: opts.minSec, stillM: opts.stillM, nearM: opts.nearStopM,
    maxPerpM: SEGMENT_DEFAULTS.maxPerpM, maxGapSec: SEGMENT_DEFAULTS.maxBracketGapSec,
  });
  return found.flatMap(s => {
    if (s.stopId != null) return [];
    const before = [...pattern.stops].reverse().find(x => x.along <= s.along), after = pattern.stops.find(x => x.along > s.along);
    return before && after ? [{ ...s, beforeStopId: before.stopId, afterStopId: after.stopId }] : [];
  });
}

/** Seconds of [a, b] covered by the spells. */
export function stuckSecIn(spells: readonly StandStill[], a: number, b: number): number {
  let sec = 0;
  for (const s of spells) sec += Math.max(0, Math.min(b, s.end) - Math.max(a, s.start));
  return Math.round(sec);
}

/** What the line-end test needs to know about a stop. */
export interface LineEndStop {
  name: string;
  lat: number;
  lon: number;
}

/**
 * The line-end test (CIV-4075): a stop is a line end when it is a terminal or turn-back stop, a station or loop stop, near a
 * carhouse, or shares its name with, or is within STUCK_TIME.lineEndM of, a terminal or turn-back stop. A short turn's own
 * stop often isn't the main pattern's (501 at Kingston Rd has two stops of that name). Kept tight: a 300 m radius took in
 * downtown Queen St, whose nearby stops on York, Richmond and Adelaide end other 501 patterns.
 */
export function lineEndStopTest(input: {
  /** The route's terminal and turn-back stops. */
  endStopIds: Iterable<string>;
  stop: (stopId: string) => LineEndStop | undefined;
  nearCarhouse: (lat: number, lon: number) => boolean;
  radiusM?: number;
}): (stopId: string) => boolean {
  const radiusM = input.radiusM ?? STUCK_TIME.lineEndM;
  const ends = new Set(input.endStopIds);
  const nameOf = (id: string) => (input.stop(id)?.name ?? id).toLowerCase();
  const endNames = new Set([...ends].map(nameOf));
  const endPoints = [...ends].flatMap(id => { const s = input.stop(id); return s ? [s] : []; });
  const memo = new Map<string, boolean>();
  return (stopId: string) => {
    let v = memo.get(stopId);
    if (v === undefined) {
      const s = input.stop(stopId);
      v = ends.has(stopId) || !!stationOrLoop(nameOf(stopId)) || endNames.has(nameOf(stopId))
        || (!!s && (input.nearCarhouse(s.lat, s.lon) || endPoints.some(e => haversineM(s.lat, s.lon, e.lat, e.lon) <= radiusM)));
      memo.set(stopId, v);
    }
    return v;
  };
}

/**
 * After every run is read: leaves out each traversal's spells next to a line end (either bracketing stop) and sets its
 * stuckSec from the rest. Traversals built without stuck time pass through unchanged.
 */
export function dropLineEndSpells(traversals: readonly SpeedTraversal[], isLineEnd: (stopId: string) => boolean): SpeedTraversal[] {
  return traversals.map(({ stuckSpells: spells, ...t }) => {
    if (!spells) return t;
    const kept = spells.filter(s => !isLineEnd(s.beforeStopId) && !isLineEnd(s.afterStopId));
    return { ...t, stuckSec: stuckSecIn(kept, -Infinity, Infinity) };
  });
}
