import { describe, expect, it } from 'vitest';
import { markRowPrefersRunningPattern } from '../rowPrefersRunningPattern';
import translink from '../../config/agencies/translink.json';

// CIV-4450: only TransLink 321 carries the flag; every TransLink route changed 46 rows on 13 routes.
describe('markRowPrefersRunningPattern (CIV-4450)', () => {
  const features = () => ['321', '320', '314', '3210', '32'].map(routeShortName => ({ properties: { routeShortName } as Record<string, unknown> }));
  const flagged = (fs: ReturnType<typeof features>) => fs.filter(f => f.properties.rowPrefersRunningPattern === true).map(f => f.properties.routeShortName);

  it("marks only TransLink's listed route 321, never 320, 314, 3210 or 32", () => {
    const fs = features();
    markRowPrefersRunningPattern(fs, translink.rowPrefersRunningPattern);
    expect(flagged(fs)).toEqual(['321']);
    expect(translink.rowPrefersRunningPattern).toEqual(['321']);
  });

  it('marks nothing without the setting or with an empty list', () => {
    const a = features(); markRowPrefersRunningPattern(a, undefined);
    const b = features(); markRowPrefersRunningPattern(b, []);
    expect(flagged(a)).toEqual([]);
    expect(flagged(b)).toEqual([]);
  });
});
