import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { convergingOriginKeys, convergingOriginShapeKeys, labelConvergingOrigins, stampOriginRowOwnTrips, type ConvergingOriginRow } from '../convergingOrigins';
import { buildShapeSelectionContext } from '../shape-selection';
import type { GtfsData, GtfsRoute } from '../../types/gtfs';

/**
 * CIV-3808 (agency-only, rule CIV-2889): RIPTA 20 inbound has two origins (Job Lot, 27 stops; TF Green Airport, 50) that run one
 * line to Kennedy Plaza under one headsign. The Job Lot line is 54% of the Airport's, under MIN_STOP_SHARE, so only the Airport
 * pattern drew. A named direction in convergingOriginRows judges its origins without that floor; every other direction keeps it.
 */
function feed(patterns: Array<{ shape: string; stops: string[]; trips: number; dir: string }>, stopIds: string[]): GtfsData {
  const trips: any[] = []; const stopTimes: any[] = [];
  for (const p of patterns) for (let i = 0; i < p.trips; i++) {
    const id = `${p.shape}-${i}`;
    trips.push({ trip_id: id, route_id: 'R', service_id: 'S', direction_id: p.dir, trip_headsign: 'Kennedy Plaza via Elmwood Ave', shape_id: p.shape });
    p.stops.forEach((stopId, seq) => stopTimes.push({ trip_id: id, stop_id: stopId, stop_sequence: String(seq + 1), arrival_time: '08:00:00', departure_time: '08:00:00' }));
  }
  return { agencies: [], routes: [{ route_id: 'R', route_short_name: '20', route_type: '3' }], trips, stopTimes, calendar: [], calendarDates: [], shapes: [],
    stops: stopIds.map((id, i) => ({ stop_id: id, stop_name: `Stop ${id}`, stop_lat: String(41.8 + i * 0.0036), stop_lon: '-71.4' })) } as unknown as GtfsData;
}

const ids = (n: number, prefix: string) => Array.from({ length: n }, (_, i) => `${prefix}${i}`);

function ripta20(): GtfsData {
  const trunk = ids(25, 't');
  const airport = ids(25, 'a');
  const jobLot = ['j0', 'j1'];
  // 50 stops from the Airport, 27 from Job Lot: 54%, under the 0.75 floor.
  return feed([
    { shape: 'AIR', stops: [...airport, ...trunk], trips: 49, dir: '1' },
    { shape: 'JOB', stops: [...jobLot, ...trunk], trips: 31, dir: '1' },
  ], [...airport, ...jobLot, ...trunk]);
}

describe('convergingOriginRows (CIV-3808): a named direction waives the stop-share floor', () => {
  it('without the setting the shorter origin is a short turn and nothing is labelled', () => {
    expect(labelConvergingOrigins(ripta20())).toBe(0);
    expect(labelConvergingOrigins(ripta20(), null, { waiveStopShare: convergingOriginKeys([]) })).toBe(0);
  });

  it('the named direction gives each origin its own row label', () => {
    const g = ripta20();
    const keys = convergingOriginKeys([{ routeShortName: '20', directionId: 1, reason: 'test' }]);
    expect(labelConvergingOrigins(g, null, { waiveStopShare: keys })).toBe(80);
    expect(new Set(g.trips.map(t => t.route_variant))).toEqual(new Set(['from Stop a0', 'from Stop j0']));
  });

  it('a key for another direction or route changes nothing', () => {
    const keys = convergingOriginKeys([{ routeShortName: '20', directionId: 0, reason: 'x' }, { routeShortName: '21', directionId: 1, reason: 'x' }]);
    expect(labelConvergingOrigins(ripta20(), null, { waiveStopShare: keys })).toBe(0);
  });

  it('the trip floors still apply in a named direction (a thin origin is not a starting branch)', () => {
    const trunk = ids(25, 't'); const airport = ids(25, 'a');
    const g = feed([{ shape: 'AIR', stops: [...airport, ...trunk], trips: 49, dir: '1' }, { shape: 'JOB', stops: ['j0', 'j1', ...trunk], trips: 7, dir: '1' }], [...airport, 'j0', 'j1', ...trunk]);
    const keys = convergingOriginKeys([{ routeShortName: '20', directionId: 1, reason: 'test' }]);
    expect(labelConvergingOrigins(g, null, { waiveStopShare: keys })).toBe(0);
  });

  it('trips that start before an origin and run through its first stop count in that origin (New England Tech via the Airport), not as an origin of their own', () => {
    const trunk = ids(25, 't'); const airport = ids(25, 'a'); const net = ['n0', 'n1', 'n2'];
    // The 17 trips that start at n0 and pass a0 read in the Airport's row beside its own 20.
    const g = feed([
      { shape: 'NET', stops: [...net, ...airport, ...trunk], trips: 17, dir: '1' },
      { shape: 'AIR', stops: [...airport, ...trunk], trips: 20, dir: '1' },
      { shape: 'JOB', stops: ['j0', 'j1', ...trunk], trips: 31, dir: '1' },
    ], [...net, ...airport, 'j0', 'j1', ...trunk]);
    const keys = convergingOriginKeys([{ routeShortName: '20', directionId: 1, reason: 'test' }]);
    expect(labelConvergingOrigins(g, null, { waiveStopShare: keys })).toBe(68);
    expect(new Set(g.trips.map(t => t.route_variant))).toEqual(new Set(['from Stop a0', 'from Stop j0']));
    expect(g.trips.filter(t => t.shape_id === 'NET').every(t => t.route_variant === 'from Stop a0')).toBe(true);
  });

  it('RIPTA names only route 20 direction 0, inbound (agency-only: a shared change moves routes in other agencies)', () => {
    const config = JSON.parse(readFileSync(new URL('../../config/agencies/ripta.json', import.meta.url), 'utf8')) as { convergingOriginRows?: ConvergingOriginRow[] };
    expect([...convergingOriginKeys(config.convergingOriginRows)]).toEqual(['20::0']);
  });

  it('names the direction for shape selection by route_id and direction_id', () => {
    const rows = [{ routeShortName: '20', directionId: 0, reason: 'x' }];
    expect([...convergingOriginShapeKeys([{ route_id: '20', route_short_name: '20' }, { route_id: '21', route_short_name: '21' }], rows)]).toEqual(['20::0']);
    expect(convergingOriginShapeKeys([{ route_id: '20', route_short_name: '20' }], undefined).size).toBe(0);
  });

  it('stamps only the origin rows of a named direction (a plain row, another direction and a stop feature keep nothing)', () => {
    const f = (routeVariant: string | null, directionId: number, extra: Record<string, unknown> = {}) => ({ properties: { routeShortName: '20', routeId: '20', directionId, routeVariant, ...extra } });
    const features = [f('from Job Lot', 0), f('from Airport', 0), f(null, 0), f('from Job Lot', 1), f('from Job Lot', 0, { stopId: 's1' }), { properties: { routeShortName: '21', routeId: '21', directionId: 0, routeVariant: 'from X' } }];
    expect(stampOriginRowOwnTrips(features, convergingOriginKeys([{ routeShortName: '20', directionId: 0, reason: 'x' }]))).toBe(2);
    expect(features.map(x => x.properties.originRowOwnTrips === true)).toEqual([true, true, false, false, false, false]);
    expect(stampOriginRowOwnTrips([f('from Job Lot', 0)], new Set())).toBe(0);
  });

  it('shape selection keeps the short origin line of a named direction, and drops it everywhere else (a 30-stop line beside a 50-stop one is a short turn)', () => {
    const route: GtfsRoute = { route_id: 'r', route_short_name: '20', route_type: '3' };
    const long = { id: 'long', points: [[43, -79], [43.2, -79.2]] }; const short = { id: 'short', points: [[43, -79], [43.1, -79.1]] };
    const trips = [
      ...Array.from({ length: 49 }, (_, i) => ({ route_id: 'r', service_id: 'S', trip_id: `l${i}`, trip_headsign: 'K', direction_id: '0', shape_id: 'long' })),
      ...Array.from({ length: 31 }, (_, i) => ({ route_id: 'r', service_id: 'S', trip_id: `s${i}`, trip_headsign: 'K', direction_id: '0', shape_id: 'short' })),
      ...Array.from({ length: 3 }, (_, i) => ({ route_id: 'r', service_id: 'S', trip_id: `t${i}`, trip_headsign: 'K', direction_id: '0', shape_id: 'tiny' })),
    ];
    const gtfs = { agencies: [], routes: [route], trips, stops: [], stopTimes: [], calendar: [], calendarDates: [], shapes: [long, short, { id: 'tiny', points: [[43, -79], [43.05, -79.05]] }] } as unknown as GtfsData;
    const days = new Map([['Weekday', new Set(['S'])], ['Saturday', new Set<string>()], ['Sunday', new Set<string>()]] as const);
    const plain = buildShapeSelectionContext(gtfs, new Map([['r', route]]), new Set(['S']), days, 'x');
    expect([...plain.routeDirToAnalysisShapes.get('r::0')!]).toEqual(['long']);
    const named = buildShapeSelectionContext(gtfs, new Map([['r', route]]), new Set(['S']), days, 'x', new Set(['r::0']));
    // The 3-trip shape is under MIN_TRIPS and stays out.
    expect([...named.routeDirToAnalysisShapes.get('r::0')!].sort()).toEqual(['long', 'short']);
    expect([...named.shapeFilterForPhase1.get('r::0::K')!].sort()).toEqual(['long', 'short']);
  });
});
