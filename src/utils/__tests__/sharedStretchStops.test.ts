import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// CIV-3491 (Ryan, 2026-12-01, "1"): the route card's Shared stretch row reads like its stops. The stop values come from the
// stop card's own reader, mocked here so the test pins only the card's rule: a range from the row's number to the slowest
// stop, only where every stop on the stretch reads slower.
const stopValues: Array<number | null> = [];
vi.mock('../../../shared/stopRoutes', () => ({
  buildStopRoutes: () => [{ noNumber: false, branches: [{ directionId: 0 }] }],
  stopRouteLineHeadway: () => stopValues.shift() ?? null,
}));

const { sharedStretchStopsTop } = await import('../../../shared/sharedStretchStops');

const feature = (routeId: string) => ({ type: 'Feature', geometry: null, properties: { routeId, day: 'Weekday' } }) as unknown as GeoJSON.Feature;
const group = {
  dirId: 0,
  realTier: [{ routeId: '97', day: 'Weekday', stopOrder: ['a', 'b', 'c', 'd'], sharedStretches: [{ from: 1, to: 3 }] }],
} as never;

describe('sharedStretchStopsTop (CIV-3491)', () => {
  beforeEach(() => { stopValues.length = 0; });

  it('reads the range to the slowest stop where every stop on the stretch is slower (TTC 97 midday: every 15–28)', () => {
    stopValues.push(27, 28, 27);
    expect(sharedStretchStopsTop([feature('97')], group, 'midday', 15)).toBe(28);
  });

  it('keeps one number where any stop reads as fast as the row', () => {
    stopValues.push(15, 28, 27);
    expect(sharedStretchStopsTop([feature('97')], group, 'midday', 15)).toBeNull();
  });

  it('keeps one number where the range rule shows no range (under 5 minutes apart)', () => {
    stopValues.push(17, 18, 17);
    expect(sharedStretchStopsTop([feature('97')], group, 'midday', 15)).toBeNull();
  });

  it('reads nothing for All day or without the agency features', () => {
    expect(sharedStretchStopsTop([feature('97')], group, 'all', 15)).toBeNull();
    expect(sharedStretchStopsTop(undefined, group, 'midday', 15)).toBeNull();
  });
});

describe('one source for the Shared stretch range (CIV-3491 guard)', () => {
  const src = (p: string) => readFileSync(resolve(__dirname, '../../../shared', p), 'utf8');
  it('reads the stops through the stop card reader, never a copy of the evenness test', () => {
    const text = src('sharedStretchStops.ts');
    expect(text).toMatch(/from '\.\/stopRoutes'/);
    expect(text).not.toMatch(/pooledListIsEven|gapFitsValue|gapFitsMean/);
  });
  it('the card sets unevenTop only from sharedStretchStopsTop', () => {
    const rows = src('routeCardModel.ts');
    for (const m of rows.matchAll(/unevenTop: ([\w.]+)/g)) expect(['unevenTop', 'top']).toContain(m[1]);
    expect(rows.match(/sharedStretchStopsTop\(/g)?.length).toBe(2);
  });
});
