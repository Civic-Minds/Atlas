/** Holds and standing-still spells near stops. Split from segmentDelay.ts (CIV-4113). */
import { SEGMENT_DEFAULTS, type Pattern, type PatternStop, type Projected } from './segmentProjection.js';

export interface HoldEvent {
  stopId: string;
  start: number;
  end: number;
}

/**
 * Times a vehicle sat still (moved under `stillM` along the shape) for at
 * least `minSec`, within `nearM` of a stop. Reported per stop, not folded into
 * running time. With ~1-minute positions, 2+ minutes means 3+ samples in place.
 * This can't tell a deliberate hold from a breakdown or blocked track ahead.
 */
export function detectHolds(
  projected: Projected[],
  pattern: Pattern,
  opts = { minSec: 120, stillM: 25, nearM: 60, maxPerpM: SEGMENT_DEFAULTS.maxPerpM, maxGapSec: SEGMENT_DEFAULTS.maxBracketGapSec },
): HoldEvent[] {
  const pts = projected.filter(p => p.perpM <= opts.maxPerpM);
  const out: HoldEvent[] = [];
  let i = 0;
  while (i < pts.length) {
    let j = i;
    while (
      j + 1 < pts.length
      && Math.abs(pts[j + 1].along - pts[i].along) <= opts.stillM
      && pts[j + 1].t - pts[j].t <= opts.maxGapSec
    ) j++;
    if (pts[j].t - pts[i].t >= opts.minSec) {
      const at = (pts[i].along + pts[j].along) / 2;
      let best: PatternStop | null = null;
      for (const s of pattern.stops) {
        if (Math.abs(s.along - at) <= opts.nearM && (!best || Math.abs(s.along - at) < Math.abs(best.along - at))) best = s;
      }
      if (best) out.push({ stopId: best.stopId, start: pts[i].t, end: pts[j].t });
      i = j + 1;
    } else {
      i++;
    }
  }
  return out;
}

/**
 * Whether a stationary spell counts as "stood still near this stop": not
 * within 10 min of a trip-number change or the car leaving the feed, not at
 * either end of the pattern, not near a carhouse, inside the trip's scheduled
 * span, and longer than the timetable's own dwell there by 2+ min. Returns the
 * excess seconds, or null.
 */
export function standingStillExcess(input: {
  start: number;
  end: number;
  runFirst: number;
  runLast: number;
  stopIndex: number;
  patternStops: number;
  nearCarhouse: boolean;
  scheduledStart: number;
  scheduledEnd: number;
  scheduledDwellSec: number;
}): number | null {
  if (input.start - input.runFirst < 600 || input.runLast - input.end < 600) return null;
  if (input.stopIndex < 2 || input.stopIndex > input.patternStops - 3) return null;
  if (input.nearCarhouse) return null;
  if (input.start < input.scheduledStart || input.end > input.scheduledEnd) return null;
  const excess = (input.end - input.start) - input.scheduledDwellSec;
  return excess >= 120 ? excess : null;
}
