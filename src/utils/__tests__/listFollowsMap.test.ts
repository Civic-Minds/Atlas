import { describe, expect, it } from 'vitest';
import { routeReading } from '../../../shared/routeReading';
import fixture from './fixtures/listFollowsMap-3210.json';
import type { ShapeProperties } from '../../hooks/useIntervalStats';

/**
 * CIV-3210 (#1954, Ryan 2026-11-28, "1"): the route list follows the map's tier tolerance. Where the map grades a route in a
 * faster tier than the list's own reading, or the card shows no number while the map colours the route in a tier, the list
 * reads the map's number. Rows from the published release.
 */
const rows = (k: string) => (fixture as Record<string, unknown[]>)[k] as unknown as ShapeProperties[];

describe('the route list follows the map grade (CIV-3210)', () => {
  it('MBTA 23 weekday midday: map 10, list "every 10 min" (was "every 11 min")', () => {
    const r = routeReading(rows('mbta-23-Weekday'), 'midday');
    expect(r.wait).toBe(10);
    expect(r.text()).toBe('every 10 min');
  });
  it('TTC 87 Sunday evening: map 10, list "every 10 min" (was "Irregular", from a branch that runs 7–8 PM)', () => {
    const r = routeReading(rows('ttc-87-Sunday'), 'evening');
    expect(r.wait).toBe(10);
    expect(r.text()).toBe('every 10 min');
  });
  it('legitimate: KCM 119 weekday midday keeps "Irregular" where the map grade is past the last tier (CIV-1300)', () => {
    const r = routeReading(rows('kingcountymetro-119-Weekday'), 'midday');
    expect(r.list.noRegular).toBe(true);
  });
});
