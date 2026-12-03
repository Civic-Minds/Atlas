import { describe, expect, it } from 'vitest';
import { evaluateAgency, routeShifts, seasonalPause, summarizeArtifact, type ArtifactSummary, type GateFlag } from '../releaseDiff.js';

// CIV-3961 (Strategy, CIV-3962): every per-route gate check keys by line, not route id. STL publishes one route id per
// direction (OCTO2612E / OCTO2612O for line 12); since #2094 the two are paired under one id. Keyed by id, line 12's
// checks compared nothing across that change, so a real headway change on it passed unseen.
const TODAY = '20261203';
const feature = (routeId: string, routeShortName: string, directionId: number, tier: string, headway: number) => ({
  type: 'Feature',
  geometry: { type: 'LineString', coordinates: [[-73.7, 45.5 + directionId / 100], [-73.6, 45.6]] },
  properties: { routeId, routeShortName, directionId, day: 'Weekday', tier, headway, departuresInDay: 40 },
});
const artifact = (features: unknown[]) => JSON.stringify({ type: 'FeatureCollection', atlasSchemaVersion: 2, features });
const names = (flags: GateFlag[]) => flags.map(f => `${f.flag}:${f.level}`).sort();

describe('release diff gate keyed by line (CIV-3961)', () => {
  const live = summarizeArtifact(artifact([feature('OCTO2612E', '12', 0, '10', 10), feature('OCTO2612O', '12', 1, '10', 10)]), null);

  it('reads a line with one route id per direction as one line', () => {
    expect(live.weekdayTiers).toEqual({ 12: '10' });
    expect(Object.keys(live.weekdayDirectionHeadway).sort()).toEqual(['12|0', '12|1']);
    expect(live.lineRouteIds).toEqual({ 12: ['OCTO2612E', 'OCTO2612O'] });
    expect(live.counts).toMatchObject({ routes: 2, lines: 1 });
  });

  it('still sees a line whose headway changes when its ids are paired under a new one', () => {
    const next = summarizeArtifact(artifact([feature('OCTO2612', '12', 0, '60', 60), feature('OCTO2612', '12', 1, '60', 60)]), null);
    expect(routeShifts(live, next).shifted).toEqual([expect.stringMatching(/^12 tier 10->60/)]);
  });

  it('notes the route ids halving, without a red drop, when the pairing loses no service', () => {
    const next = summarizeArtifact(artifact([feature('OCTO2612E', '12', 0, '10', 10), feature('OCTO2612E', '12', 1, '10', 10)]), null);
    const flags = evaluateAgency({ slug: 'stl', live, next, allowMissingLive: false }, [], TODAY);
    expect(names(flags)).toEqual(['drop:yellow']);
    expect(flags[0].message).toMatch(/route ids 2 -> 1.*lines 1 -> 1/);
  });

  it('reads a seasonal pause per line, from any of its route ids', () => {
    const summary = (lines: string[], resumingRoutes?: Record<string, string>): ArtifactSummary => ({
      counts: { stops: 10, stopPoints: 10, routes: lines.length * 2, lines: lines.length },
      modes: ['Bus'], contentHash: lines.join(), routeSignatures: lines.map(l => `${l}|0,0|1,1`),
      lineRouteIds: Object.fromEntries(lines.map(l => [l, [`${l}E`, `${l}O`]])),
      ...(resumingRoutes ? { resumingRoutes } : {}),
      weekdayHeadways: {}, weekdayTiers: {}, weekdayDirectionHeadway: {}, centroid: null,
    });
    expect(seasonalPause(summary(['12', '33']), summary(['12'], { '33O': '20261220' }), '20270101', TODAY))
      .toMatch(/seasonal pause: 1 line run again later in this feed, first on 20261220 \(33 20261220\)/);
    expect(seasonalPause(summary(['12', '33']), summary(['12'], { '40E': '20261220' }), '20270101', TODAY)).toBeNull();
  });
});
