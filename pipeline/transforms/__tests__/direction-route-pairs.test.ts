import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { pairDirectionRoutes, type DirectionRoutePairs } from '../direction-route-pairs';
import type { GtfsData } from '../../../types/gtfs';

const gtfs = (routes: Array<[string, string, string]>, trips: Array<[string, string, string?]>) => ({
  routes: routes.map(([route_id, route_short_name, route_long_name]) => ({ route_id, route_short_name, route_long_name, route_type: 3 })),
  trips: trips.map(([trip_id, route_id, direction_id]) => ({ trip_id, route_id, service_id: 'S', ...(direction_id != null ? { direction_id } : {}) })),
}) as unknown as GtfsData;
const stl = JSON.parse(readFileSync(new URL('../../../config/agencies/stl.json', import.meta.url), 'utf8')) as { directionRoutePairs: DirectionRoutePairs };

describe('one route_id per direction (CIV-3788)', () => {
  it("joins STL 12's two route_ids into one route with two directions", () => {
    const out = pairDirectionRoutes(gtfs(
      [['OCTO2612E', '12', 'Pont-Viau'], ['OCTO2612O', '12', 'Métro Cartier'], ['OCTO26151N', '151', 'Nord'], ['OCTO26151S', '151', 'Sud']],
      [['a', 'OCTO2612E'], ['b', 'OCTO2612O'], ['c', 'OCTO26151N'], ['d', 'OCTO26151S']],
    ), stl.directionRoutePairs);
    expect(out.paired).toBe(2);
    expect(out.unpaired).toEqual([]);
    expect(out.gtfs.routes!.map(r => [r.route_id, r.route_long_name])).toEqual([['OCTO2612E', 'Pont-Viau – Métro Cartier'], ['OCTO26151N', 'Nord – Sud']]);
    expect(out.gtfs.trips!.map(t => [t.trip_id, t.route_id, t.direction_id])).toEqual([
      ['a', 'OCTO2612E', '0'], ['b', 'OCTO2612E', '1'], ['c', 'OCTO26151N', '0'], ['d', 'OCTO26151N', '1'],
    ]);
  });

  it('leaves a route_id with no partner, a different short name, or published directions as it is', () => {
    const input = gtfs(
      [['A1E', '1', 'x'], ['A2E', '2', 'x'], ['A2O', '3', 'y'], ['A4E', '4', 'x'], ['A4O', '4', 'y']],
      [['a', 'A1E'], ['b', 'A2E'], ['c', 'A2O'], ['d', 'A4E', '0'], ['e', 'A4O']],
    );
    const out = pairDirectionRoutes(input, { suffixes: [['E', 'O']] });
    expect(out.paired).toBe(0);
    expect(out.unpaired).toEqual(['A1E', 'A2E', 'A2O', 'A4E', 'A4O']);
    expect(out.gtfs).toBe(input);
  });
});
