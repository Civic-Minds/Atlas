/** CIV-3224: the realtime vs static direction_id check (scripts/live/rt-direction-check.ts). */
import { describe, expect, it } from 'vitest';
import { compareDirections, reportMarkdown, type StaticTrip } from '../live/rt-direction-check';

// Burlington route 371's shape (measured 2026-11-28): every realtime trip says 0, the static feed has both directions.
const staticTrips = new Map<string, StaticTrip>([
  ['743726', { routeId: '371', directionId: 1 }], ['743727', { routeId: '371', directionId: 1 }],
  ['743826', { routeId: '371', directionId: 0 }], ['900', { routeId: '1', directionId: 1 }], ['901', { routeId: '1', directionId: null }],
]);

describe('rt-direction-check (CIV-3224)', () => {
  it('counts per route the trips whose realtime direction differs, with examples, each trip once', () => {
    const rows = compareDirections(staticTrips, [
      { tripId: '743726', routeId: '371', directionId: 0 }, { tripId: '743726', routeId: '371', directionId: 0 },
      { tripId: '743727', routeId: '371', directionId: 0 }, { tripId: '743826', routeId: '371', directionId: 0 },
      { tripId: '900', routeId: '1', directionId: 1 }, { tripId: '901', routeId: '1', directionId: 0 },
      { tripId: 'unknown', routeId: '1', directionId: 0 }, { tripId: '900x', routeId: null, directionId: null },
    ]);
    const r371 = rows.find(r => r.routeId === '371')!;
    expect(r371).toMatchObject({ seen: 3, compared: 3, mismatched: 2, rtValues: { 0: 3 }, notCompared: 0 });
    expect(r371.examples.map(e => e.tripId)).toEqual(['743726', '743727']);
    expect(rows.find(r => r.routeId === '1')).toMatchObject({ seen: 3, compared: 1, mismatched: 0, notCompared: 2 });
    expect(rows[0].routeId).toBe('371');
  });

  it('reports only the routes with a mismatch, saying when every trip carries one value', () => {
    const md = reportMarkdown('burlington', 'trip updates', compareDirections(staticTrips, [
      { tripId: '743726', routeId: '371', directionId: 0 }, { tripId: '743826', routeId: '371', directionId: 0 }, { tripId: '900', routeId: '1', directionId: 1 },
    ]));
    expect(md).toContain('1 of 2 routes');
    expect(md).toContain('route 371: 1 of 2 trips differ; realtime values 0: 2 (the same value on every trip). Examples: 743726 (realtime 0, static 1).');
    expect(md).not.toContain('route 1:');
  });
});
