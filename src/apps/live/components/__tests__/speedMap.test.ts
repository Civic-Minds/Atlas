import { describe, expect, it } from 'vitest';
import { MAP_STEP_LIMITS, STUDIO_MAP_MEASURES, mapStep, speedSegments } from '../routeMapModel';
import { SPEED_MAP_STEPS_KMH_PENDING } from '../../../../../shared/rules/live';
import type { SpeedFile } from '../../../../../shared/liveSpeed';

const stretch = (from: string, directionId: number, kmh: number | null, extra: Partial<SpeedFile['stretches'][number]> = {}): SpeedFile['stretches'][number] => ({
  directionId, fromStopId: from, toStopId: `${from}2`, fromName: 'Main St', toName: 'Second Ave', metres: 600, weekdays: 8, totalTrips: 80,
  kmh: { amPeak: kmh, midday: kmh, pmPeak: kmh, evening: kmh }, trips: { amPeak: 20, midday: 20, pmPeak: 20, evening: 20 },
  coordinates: [[0, 0], [0.01, 0.01]], ...extra,
} as SpeedFile['stretches'][number]);
const file = (stretches: SpeedFile['stretches']): SpeedFile =>
  ({ schema: 1, agency: 'sta', route: '4', generatedAt: 'x', timeZone: 'America/Los_Angeles', dates: [], directionLabels: { 0: 'North', 1: 'South' }, stretches });

describe("Studio's Speed map (CIV-4074)", () => {
  it('is a Studio measure whose steps come from the one pending set of km/h limits', () => {
    expect(STUDIO_MAP_MEASURES.map(([k]) => k)).toContain('speed');
    expect(MAP_STEP_LIMITS.speed).toEqual([SPEED_MAP_STEPS_KMH_PENDING.red, SPEED_MAP_STEPS_KMH_PENDING.amber]);
  });

  it('colours slower stretches worse', () => {
    const { red, amber } = SPEED_MAP_STEPS_KMH_PENDING;
    expect(mapStep('speed', red - 1)).toBe(2);
    expect(mapStep('speed', red)).toBe(1);
    expect(mapStep('speed', amber)).toBe(0);
    expect(mapStep('speed', null)).toBeNull();
    // Other measures still count up.
    expect(mapStep('late', 0.5)).toBe(2);
  });

  it("draws one direction's stretches with their own lines; one with no figure has no step (dashed)", () => {
    const f = file([stretch('a', 0, 8), stretch('b', 0, null, { notMeasured: 'trips' }), stretch('c', 1, 30), stretch('d', 0, 12, { coordinates: [] })]);
    const segs = speedSegments(f, 0, 'midday');
    expect(segs.map(s => [s.fromStopId, s.value, s.step])).toEqual([['a', 8, 2], ['b', null, null]]);
    expect(segs[0].coordinates).toEqual([[0, 0], [0.01, 0.01]]);
    expect(segs[0].label).toContain('Main St');
  });

  it('a slot with too few trips has no figure in that part of the day only', () => {
    const s = stretch('a', 0, 20);
    const f = file([{ ...s, kmh: { ...s.kmh, evening: null } }]);
    expect(speedSegments(f, 0, 'evening')[0].step).toBeNull();
    expect(speedSegments(f, 0, 'midday')[0].value).toBe(20);
  });
});
