import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { analysisNowDirections, gapExtremes, stopVerdictsNow, type RecentSnapshot } from './liveCore';
import { routeNow, gapKind, NOW_WINDOW_MIN } from './liveNow';
import { stopBunching, stopGapKind } from './bunching';
import { DEFAULT_CUTOFFS } from './liveCutoffs';
import type { SegmentDelayData } from './liveSegmentData';

// CIV-3735 (Ryan, 2026-11-18, OK'd for Live and Studio in CIV-3654 on 2026-12-01): the Live card's and Studio's "too far
// apart" and "bunched" are judged where vehicles pass stops, as the weekly figures count them, not from each car's spot.

// One direction east along six stops 400 m apart, every 5 min at each stop.
const lat = 43.65;
const M_LON = 111_320 * Math.cos((lat * Math.PI) / 180);
const at = (east: number): [number, number] => [-79.4 + east / M_LON, lat];
const ids = Array.from({ length: 6 }, (_, i) => `s${i}`);
const band = { trips: 100, gaps: 50, days: 5, scheduledMedianGapSec: 300, actualMedianGapSec: 300, withinShare: 1, excessWaitSec: 0 };
const data = {
  agency: 'x', route: '1', generatedAt: '', dates: [], observations: 0, directionLabels: { 0: 'East' },
  segments: ids.slice(1).map((to, i) => ({ fromStopId: ids[i], toStopId: to, fromName: `Stop ${i}`, toName: `Stop ${i + 1}`, directionId: 0, bands: { all: { ...band, actualMedianSec: 60 } }, coordinates: [at(i * 400), at((i + 1) * 400)] })),
  headways: ids.map((stopId, i) => ({ stopId, stopName: `Stop ${i}`, directionId: 0, bands: { all: band }, coordinates: [at(i * 400)] })),
  tripDirections: { 0: ['A-trip', 'B-trip', 'C-trip'] },
} as unknown as SegmentDelayData & { tripDirections: Record<string, string[]>; directionLabels: Record<string, string> };

const NOW = 1_800_000_000;
const SPEED = 400 / 60; // one stop a minute
/** A reading a minute for the half hour; each car leaves the first stop at its own time and stands at the last. */
function recent(runs: Array<[id: string, startSec: number]>): RecentSnapshot[] {
  const out: RecentSnapshot[] = [];
  for (let t = NOW - NOW_WINDOW_MIN * 60; t <= NOW; t += 60) {
    out.push({ capturedAt: t, v: runs.filter(([, s]) => t >= s).map(([id, s]) => { const [lon, la] = at(Math.min((t - s) * SPEED, 2000)); return [id, `${id}-trip`, la, lon, t] as [string, string, number, number, number]; }) });
  }
  return out;
}

describe('Live judges too far apart and bunched where vehicles pass stops (CIV-3735)', () => {
  it('calls two cars a minute apart through the stops bunched, with the closest pair as the shortest gap', () => {
    const v = stopVerdictsNow(data, recent([['A', NOW - 300], ['B', NOW - 240]]), NOW, 'all').get(0)!;
    expect(v.shortest).toEqual({ min: 1, tooClose: true });
  });

  it('calls a stop whose riders have waited over twice its timetable gap too far apart, with that wait as the longest gap', () => {
    // A went through about 25 minutes ago and stands at the end; nothing since.
    const v = stopVerdictsNow(data, recent([['A', NOW - 1500]]), NOW, 'all').get(0)!;
    expect(v.longest!.tooFar).toBe(true);
    expect(v.longest!.min).toBeGreaterThan(20);
  });

  it('is route_now\'s own calculation: the verdict matches routeNow\'s gappedNow and bunchedNow on the same line', () => {
    for (const runs of [[['A', NOW - 300], ['B', NOW - 240]], [['A', NOW - 1500]], [['A', NOW - 600], ['B', NOW - 300], ['C', NOW - 60]]] as Array<Array<[string, number]>>) {
      const rec = recent(runs);
      const v = stopVerdictsNow(data, rec, NOW, 'all').get(0)!;
      const d = routeNow({ snapshots: rec.map(s => ({ capturedAt: s.capturedAt, vehicles: s.v.map(([id, tripId, la, lon, t]) => ({ id, r: 'route', tripId, d: 0, lat: la, lon, t })) })), routeIds: ['route'], directions: analysisNowDirections(data, 'all'), nowSec: NOW }).directions[0];
      expect(v.longest?.tooFar ?? false).toBe(d.gappedNow.length > 0);
      expect(v.shortest?.tooClose ?? false).toBe(d.bunchedNow.length > 0);
    }
  });

  it('right now and the weekly figures give every gap the same verdict (one source: stopGapKind)', () => {
    for (const sched of [60, 240, 300, 600]) {
      for (const gap of [30, 119, 120, 121, 480, 600, 601, 1201]) {
        const week = stopBunching('s', [{ actualGaps: [gap], scheduledGaps: [sched] }]);
        const weekKind = week.bunchedShare ? 'bunched' : week.gappedShare ? 'gapped' : 'even';
        expect(weekKind).toBe(stopGapKind(gap, sched));
        expect(gapKind(gap, sched / 60, DEFAULT_CUTOFFS)).toBe(weekKind);
      }
    }
  });

  it('leaves no car-spot verdict for a reader to use', () => {
    const ext = gapExtremes({ gapsMin: [20, 1], scheduledSec: 300 })!;
    expect(Object.keys(ext.longest)).toEqual(['min']);
    expect(Object.keys(ext.shortest)).toEqual(['min']);
    // The Live core and the card judge no gap themselves: the verdict comes from stopVerdictsNow (routeNow, stopGapKind).
    for (const f of ['shared/liveCore.ts', 'src/apps/live/components/LiveRoutePerformance.tsx']) {
      expect(readFileSync(f, 'utf8'), f).not.toMatch(/\bis(?:Long|Bunched)Gap\(/);
    }
  });
});
