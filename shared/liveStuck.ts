/**
 * CIV-4070 M4 / CIV-4075: stuck time, the time a vehicle stood still between stops on a Speed stretch. Every threshold is
 * STUCK_TIME's (shared/rules/live.ts). A run's spells are found as its traversals are built (shared/liveSpeed.ts
 * speedTraversals), each kept with the pattern stops either side of it; which stops are line ends is known only once every
 * run has been read, so dropLineEndSpells then leaves out the spells next to one and sets each traversal's stuckSec.
 */
import { STUCK_TIME } from './rules/live.js';
import { stationOrLoop } from './mainStretch.js';
import { latDegreesFor } from './geoDistance.js';
import { haversineM, projectOntoShape, type Shape } from './shapeProjection.js';
import { detectStandStills, SEGMENT_DEFAULTS, type Pattern, type Projected, type StandStill } from './segmentDelay.js';
import type { SpeedTraversal } from './liveSpeed.js';

/** The stuck-time thresholds: STUCK_TIME's, or another set in a test. */
export type StuckOpts = Pick<typeof STUCK_TIME, 'minSec' | 'stillM' | 'nearStopM' | 'weekends'>;

/** A stand-still away from any stop, with the pattern stops before and after it along the route. */
export interface StuckSpell extends StandStill {
  beforeStopId: string;
  afterStopId: string;
  /** Where it stood, on the route's line. */
  lat: number;
  lon: number;
  /** CIV-4173: the traffic signal it waited at when it meets the red-light test (STUCK_TIME.redLight); still counted. */
  signal?: string;
}

/** A traffic signal (CIV-4173), from the agency's signal file (scripts/live/live-agency-config.ts loadTrafficSignals). */
export interface TrafficSignal {
  name: string;
  lat: number;
  lon: number;
}

/** The red-light test's distances: STUCK_TIME.redLight's, or another set in a test. */
export type RedLightOpts = Pick<typeof STUCK_TIME.redLight, 'beforeSignalM' | 'stopPastSignalM' | 'signalOnRouteM'>;

/** A signal projected onto a pattern's line: its distance along it. */
export interface SignalOnRoute {
  name: string;
  along: number;
}

/** The point `along` metres along a shape. */
export function pointAlong(shape: Shape, along: number): { lat: number; lon: number } {
  const { pts, cum } = shape;
  let i = 0;
  while (i < cum.length - 2 && cum[i + 1] < along) i++;
  const seg = cum[i + 1] - cum[i], f = seg > 0 ? Math.min(1, Math.max(0, (along - cum[i]) / seg)) : 0;
  const [lon0, lat0] = pts[i], [lon1, lat1] = pts[Math.min(i + 1, pts.length - 1)];
  return { lat: lat0 + (lat1 - lat0) * f, lon: lon0 + (lon1 - lon0) * f };
}

const onRouteMemo = new WeakMap<Shape, WeakMap<readonly TrafficSignal[], SignalOnRoute[]>>();

/** The signals within opts.signalOnRouteM of a shape's line, each with its distance along it (memoised per shape and list). */
export function signalsOnRoute(shape: Shape, signals: readonly TrafficSignal[], opts: RedLightOpts = STUCK_TIME.redLight): SignalOnRoute[] {
  const byList = onRouteMemo.get(shape) ?? onRouteMemo.set(shape, new WeakMap()).get(shape)!;
  const hit = byList.get(signals);
  if (hit) return hit;
  // A box around the line first, so only nearby signals are projected.
  const lats = shape.pts.map(p => p[1]), lons = shape.pts.map(p => p[0]);
  const padLat = latDegreesFor(opts.signalOnRouteM * 2);
  const padLon = padLat / Math.max(0.1, Math.cos((Math.max(...lats.map(Math.abs)) * Math.PI) / 180));
  const [s, n, w, e] = [Math.min(...lats) - padLat, Math.max(...lats) + padLat, Math.min(...lons) - padLon, Math.max(...lons) + padLon];
  const out: SignalOnRoute[] = [];
  for (const sig of signals) {
    if (sig.lat < s || sig.lat > n || sig.lon < w || sig.lon > e) continue;
    const p = projectOntoShape(shape, sig.lat, sig.lon);
    if (p && p.perpDistM <= opts.signalOnRouteM) out.push({ name: sig.name, along: p.along });
  }
  out.sort((a, b) => a.along - b.along);
  byList.set(signals, out);
  return out;
}

/**
 * The red-light test (CIV-4173): the nearest signal 0 to opts.beforeSignalM ahead of a spot, when the next stop after the
 * spot is 0 to opts.stopPastSignalM past that signal; null when none passes. A red light with the stop just past it: the
 * vehicle waits for the light, then stops again at the stop.
 */
export function redLightSignal(
  spotAlong: number, nextStopAlong: number, onRoute: readonly SignalOnRoute[], opts: RedLightOpts = STUCK_TIME.redLight,
): SignalOnRoute | null {
  for (const sig of onRoute) {
    const ahead = sig.along - spotAlong, stopPast = nextStopAlong - sig.along;
    if (ahead >= 0 && ahead <= opts.beforeSignalM && stopPast >= 0 && stopPast <= opts.stopPastSignalM) return sig;
  }
  return null;
}

/**
 * A run's stand-stills away from any stop, each with its bracketing stops. A spell before the pattern's first stop or past
 * its last is an end-of-line wait and is left out here; spells next to other line ends are left out by dropLineEndSpells.
 * With the agency's traffic signals, a spell that meets the red-light test carries the signal's name (CIV-4173).
 */
export function stuckSpells(
  projected: Projected[], pattern: Pattern, opts: StuckOpts, signals: readonly TrafficSignal[] | null = null,
): StuckSpell[] {
  const found = detectStandStills(projected, pattern, {
    minSec: opts.minSec, stillM: opts.stillM, nearM: opts.nearStopM,
    maxPerpM: SEGMENT_DEFAULTS.maxPerpM, maxGapSec: SEGMENT_DEFAULTS.maxBracketGapSec,
  });
  return found.flatMap(s => {
    if (s.stopId != null) return [];
    const before = [...pattern.stops].reverse().find(x => x.along <= s.along), after = pattern.stops.find(x => x.along > s.along);
    if (!before || !after) return [];
    const light = signals?.length ? redLightSignal(s.along, after.along, signalsOnRoute(pattern.shape, signals)) : null;
    return [{ ...s, beforeStopId: before.stopId, afterStopId: after.stopId, ...pointAlong(pattern.shape, s.along), ...(light ? { signal: light.name } : {}) }];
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
    const kept = spells.filter(s => notAtLineEnd(s, isLineEnd));
    return { ...t, stuckSec: stuckSecIn(kept, -Infinity, Infinity), redLightSec: stuckSecIn(kept.filter(s => s.signal), -Infinity, Infinity) };
  });
}

const notAtLineEnd = (s: StuckSpell, isLineEnd: (stopId: string) => boolean) => !isLineEnd(s.beforeStopId) && !isLineEnd(s.afterStopId);

/** The spells dropLineEndSpells counts, each with its traversal (CIV-4173's trial spots file); red-light ones included. */
export function countedSpells(
  traversals: readonly SpeedTraversal[], isLineEnd: (stopId: string) => boolean,
): { traversal: SpeedTraversal; spell: StuckSpell }[] {
  return traversals.flatMap(t => (t.stuckSpells ?? []).filter(s => notAtLineEnd(s, isLineEnd)).map(spell => ({ traversal: t, spell })));
}
