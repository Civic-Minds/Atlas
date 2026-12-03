import { describe, expect, it } from 'vitest';
import type { NearbyRoute } from '../../hooks/useNearbyRoutes';
import { mergeNearbyRouteReading, sortNearbyRoutes, type NearbyRouteReading } from '../nearbyRouteMerge';

// CIV-3946: today's Nearby routes merge, pinned before any rule change touches it.
const row = (routeShortName: string, headway: number | null, extra: Partial<NearbyRoute> = {}): NearbyRoute => ({
  rKey: `ttc::${routeShortName}`,
  routeShortName,
  displayShortName: null,
  routeLongName: null,
  agencyName: 'TTC',
  agencySlug: 'ttc',
  headway,
  limited: false,
  tier: null,
  nearestStopName: 'King St West at Bathurst St',
  distanceMeters: 120,
  ...extra,
});
const reading = (headway: number | null, extra: Partial<NearbyRouteReading> = {}): NearbyRouteReading => ({ headway, limited: false, ...extra });
const far = { stopName: 'Far stop', distanceMeters: 180 };

describe('mergeNearbyRouteReading (CIV-3946)', () => {
  it('takes the most frequent row\'s number and everything read with it', () => {
    const merged = mergeNearbyRouteReading(
      row('504', 12, { sharedHeadway: 10, edgeText: 'until 9 PM', colorHeadway: 15 }),
      reading(6, { sharedHeadway: 4, wideRange: true, edgeText: 'from 7 AM', colorHeadway: 8 }),
      far,
    );
    expect(merged).toMatchObject({ headway: 6, sharedHeadway: 4, wideRange: true, edgeText: 'from 7 AM', colorHeadway: 8 });
  });

  it('keeps the row already there on a tie or a slower row', () => {
    const first = row('504', 6, { edgeText: 'until 9 PM' });
    expect(mergeNearbyRouteReading(first, reading(6, { edgeText: 'from 7 AM' }), far)).toMatchObject({ headway: 6, edgeText: 'until 9 PM' });
    expect(mergeNearbyRouteReading(first, reading(10, { edgeText: 'from 7 AM' }), far)).toMatchObject({ headway: 6, edgeText: 'until 9 PM' });
  });

  it('takes a number over a row with none', () => {
    expect(mergeNearbyRouteReading(row('504', null, { limited: true }), reading(15), far)).toMatchObject({ headway: 15, limited: false, noRegular: false });
  });

  it('keeps "limited" and "Irregular" only while no row has a number', () => {
    expect(mergeNearbyRouteReading(row('97', null), reading(null, { limited: true }), far)).toMatchObject({ limited: true, noRegular: false });
    expect(mergeNearbyRouteReading(row('97', null), reading(null, { noRegular: true }), far)).toMatchObject({ limited: false, noRegular: true });
    expect(mergeNearbyRouteReading(row('97', 20), reading(null, { limited: true, noRegular: true }), far)).toMatchObject({ headway: 20, limited: false, noRegular: false });
  });

  it('keeps the nearest stop', () => {
    expect(mergeNearbyRouteReading(row('504', 6), reading(null), { stopName: 'Near stop', distanceMeters: 40 }))
      .toMatchObject({ nearestStopName: 'Near stop', distanceMeters: 40 });
    expect(mergeNearbyRouteReading(row('504', 6), reading(null), far))
      .toMatchObject({ nearestStopName: 'King St West at Bathurst St', distanceMeters: 120 });
  });

  it('leaves the row it was given as it was', () => {
    const first = row('504', 12);
    mergeNearbyRouteReading(first, reading(6), { stopName: 'Near stop', distanceMeters: 40 });
    expect(first).toEqual(row('504', 12));
  });
});

describe('sortNearbyRoutes (CIV-3946)', () => {
  it('lists the most frequent first, then by route number, routes with no number last', () => {
    const sorted = sortNearbyRoutes([row('97', null), row('504', 10), row('29', 10), row('510', 4)]);
    expect(sorted.map(r => r.routeShortName)).toEqual(['510', '29', '504', '97']);
  });
});
