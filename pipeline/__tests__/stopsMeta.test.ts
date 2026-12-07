import { describe, it, expect } from 'vitest';
import { buildStopsMeta, headsignDirection, nameSuffixDirection } from '../stopsMeta.js';
import type { GtfsData } from '../../types/gtfs.js';
import { compareStopSnapshots, formatStopAuditLog } from '../stopAudit.js';

function feed(partial: Partial<GtfsData>): GtfsData {
  return {
    agencies: [], routes: [], trips: [], stops: [], stopTimes: [],
    calendar: [], calendarDates: [], shapes: [],
    ...partial,
  } as GtfsData;
}

const stop = (id: string, name: string, code = id) => ({
  stop_id: id, stop_code: code, stop_name: name, stop_lat: '43.65', stop_lon: '-79.38',
});
const st = (trip_id: string, stop_id: string) => ({
  trip_id, stop_id, arrival_time: '08:00:00', departure_time: '08:00:00', stop_sequence: '1',
});

describe('headsignDirection', () => {
  it('parses TTC-style prefixes', () => {
    expect(headsignDirection('East - 10 Van Horne towards Victoria Park')).toBe('Eastbound');
    expect(headsignDirection('North - 510 Spadina')).toBe('Northbound');
  });
  it('parses Xbound and NB/SB/EB/WB forms', () => {
    expect(headsignDirection('Northbound to Finch Station')).toBe('Northbound');
    expect(headsignDirection('WB via King')).toBe('Westbound');
  });
  it('returns null for destination-only headsigns', () => {
    expect(headsignDirection('Finch Station')).toBeNull();
    expect(headsignDirection(undefined)).toBeNull();
  });
  // #2226 (CIV-4357): RTC Southern Nevada, Citilink and Windsor headsigns that are place names, not directions.
  it('reads a place name starting with a compass word as no direction', () => {
    expect(headsignDirection('South Strip Transit Terminal')).toBeNull();
    expect(headsignDirection('West Wind Apartments')).toBeNull();
    expect(headsignDirection('East End Terminal')).toBeNull();
    expect(headsignDirection('Northgate Mall')).toBeNull();
  });
  it('still reads a bare compass word used as a prefix', () => {
    expect(headsignDirection('North 510')).toBe('Northbound');
    expect(headsignDirection('South: Union Station')).toBe('Southbound');
    expect(headsignDirection('West to Kipling Station')).toBe('Westbound');
    expect(headsignDirection('East')).toBe('Eastbound');
    expect(headsignDirection('Southbound')).toBe('Southbound');
    expect(headsignDirection('SB')).toBe('Southbound');
  });
});

describe('nameSuffixDirection', () => {
  it('parses side-of-street suffixes', () => {
    expect(nameSuffixDirection('Spadina Ave at Dundas St West South Side')).toBe('Southbound');
    expect(nameSuffixDirection('Spadina Ave at Nassau St')).toBeNull();
  });
});

describe('buildStopsMeta', () => {
  it('derives routes and direction per stop from stop_times joins', () => {
    const gtfs = feed({
      routes: [
        { route_id: 'r510', route_short_name: '510', route_type: '0' },
        { route_id: 'r505', route_short_name: '505', route_type: '0' },
      ],
      trips: [
        { route_id: 'r510', service_id: 's', trip_id: 't1', trip_headsign: 'North - 510 Spadina' },
        { route_id: 'r510', service_id: 's', trip_id: 't2', trip_headsign: 'North - 510 Spadina' },
        { route_id: 'r505', service_id: 's', trip_id: 't3', trip_headsign: 'West - 505 Dundas' },
      ],
      stops: [stop('A', 'Spadina Ave at Dundas St West North Side'), stop('B', 'Dundas St West at Spadina Ave')],
      stopTimes: [st('t1', 'A'), st('t2', 'A'), st('t3', 'B')],
    });
    const meta = buildStopsMeta(gtfs);
    const a = meta.stops.find(s => s.id === 'A')!;
    expect(a.routes).toEqual(['510']);
    expect(a.direction).toBe('Northbound');
    const b = meta.stops.find(s => s.id === 'B')!;
    expect(b.routes).toEqual(['505']);
    expect(b.direction).toBe('Westbound');
  });

  it('omits direction below 90% agreement', () => {
    const gtfs = feed({
      routes: [{ route_id: 'r', route_short_name: '29', route_type: '3' }],
      trips: [
        { route_id: 'r', service_id: 's', trip_id: 'n1', trip_headsign: 'North - 29' },
        { route_id: 'r', service_id: 's', trip_id: 'n2', trip_headsign: 'North - 29' },
        { route_id: 'r', service_id: 's', trip_id: 'e1', trip_headsign: 'East - 29' },
      ],
      stops: [stop('C', 'Dufferin Gate Loop')],
      stopTimes: [st('n1', 'C'), st('n2', 'C'), st('e1', 'C')],
    });
    const c = buildStopsMeta(gtfs).stops.find(s => s.id === 'C')!;
    expect(c.direction).toBeUndefined();
    expect(c.routes).toEqual(['29']);
  });

  it('name suffix vetoes a contradicting headsign majority', () => {
    const gtfs = feed({
      routes: [{ route_id: 'r', route_short_name: '6', route_type: '3' }],
      trips: [{ route_id: 'r', service_id: 's', trip_id: 't', trip_headsign: 'South - 6 Bay' }],
      stops: [stop('D', 'Bay St at Queens Quay North Side')],
      stopTimes: [st('t', 'D')],
    });
    expect(buildStopsMeta(gtfs).stops.find(s => s.id === 'D')!.direction).toBeUndefined();
  });

  it('falls back to name suffix when headsigns carry no direction', () => {
    const gtfs = feed({
      routes: [{ route_id: 'r', route_short_name: '7', route_type: '3' }],
      trips: [{ route_id: 'r', service_id: 's', trip_id: 't', trip_headsign: 'Finch Station' }],
      stops: [stop('E', 'Bathurst St at Steeles Ave East Side')],
      stopTimes: [st('t', 'E')],
    });
    expect(buildStopsMeta(gtfs).stops.find(s => s.id === 'E')!.direction).toBe('Eastbound');
  });

  it('reads a renamed trip\'s direction from the feed\'s headsign, not a last stop that starts with a compass word (CIV-4020)', () => {
    // RTC "Deuce on The Strip Southbound" renamed "South Strip Transit Terminal"; Citilink "91" renamed "West Wind Apartments (SB)".
    const gtfs = feed({
      routes: [{ route_id: 'r', route_short_name: '91', route_type: '3' }],
      trips: [
        { route_id: 'r', service_id: 's', trip_id: 't1', trip_headsign: 'West Wind Apartments (SB)', feed_headsign: '91' },
        { route_id: 'r', service_id: 's', trip_id: 't2', trip_headsign: 'South Strip Transit Terminal', feed_headsign: 'Southbound' },
      ],
      stops: [stop('H', 'Leesburg after tracks (NB)'), stop('I', 'Las Vegas at Caesars Palace')],
      stopTimes: [st('t1', 'H'), st('t2', 'I')],
    });
    const meta = buildStopsMeta(gtfs);
    expect(meta.stops.find(s => s.id === 'H')!.direction).toBeUndefined();
    expect(meta.stops.find(s => s.id === 'I')!.direction).toBe('Southbound');
  });

  it('exports official names verbatim and skips unserved stops', () => {
    const gtfs = feed({
      routes: [{ route_id: 'r', route_short_name: '1', route_type: '1' }],
      trips: [{ route_id: 'r', service_id: 's', trip_id: 't' }],
      stops: [stop('F', '  Weird   Official-Name (Platform 2)'), stop('G', 'Never Served')],
      stopTimes: [st('t', 'F')],
    });
    const meta = buildStopsMeta(gtfs);
    expect(meta.stops.map(s => s.id)).toEqual(['F']);
    expect(meta.stops[0].name).toBe('  Weird   Official-Name (Platform 2)');
    expect(meta.stopCount).toBe(1);
  });
});

describe('compareStopSnapshots', () => {
  it('counts stop churn without treating small GPS noise as a move', () => {
    const previous = [
      { id: 'a', name: 'Old Name', lat: 43.65, lon: -79.38, routes: ['1'] },
      { id: 'b', name: 'B', lat: 43.66, lon: -79.38, routes: ['2'] },
    ];
    const current = [
      { id: 'a', name: 'New Name', lat: 43.6501, lon: -79.38, routes: ['1', '3'] },
      { id: 'c', name: 'C', lat: 43.67, lon: -79.38, routes: ['4'] },
    ];
    expect(compareStopSnapshots(previous, current)).toEqual({
      added: 1, removed: 1, renamed: 1, moved: 0, routeChanges: 1,
      totalPrevious: 2, totalCurrent: 2,
    });
  });

  it('formats a compact refresh log line', () => {
    expect(formatStopAuditLog('demo', { added: 1, removed: 2, renamed: 3, moved: 4, routeChanges: 5, totalPrevious: 10, totalCurrent: 9 }))
      .toContain('[stops] demo: 9 current vs 10 previous');
  });
});
