import { describe, expect, it } from 'vitest';
import { agencyIdPickFrom, filterGtfsByAgencyId } from '../filterGtfs';
import { filterGtfsByAgencyName } from '../filterGtfs';
import type { GtfsData } from '../../types/gtfs';

describe('filterGtfsByAgencyId', () => {
  it('keeps only the selected agency and its dependent schedule data', () => {
    const gtfs = {
      agencies: [
        { agency_id: '23', agency_name: 'Seattle Streetcar' },
        { agency_id: '1', agency_name: 'King County Metro' },
      ],
      routes: [
        { route_id: 'streetcar', agency_id: '23', route_type: '0' },
        { route_id: 'metro', agency_id: '1', route_type: '3' },
      ],
      trips: [
        { trip_id: 'streetcar-trip', route_id: 'streetcar', service_id: 'weekday', shape_id: 'streetcar-shape' },
        { trip_id: 'metro-trip', route_id: 'metro', service_id: 'weekday', shape_id: 'metro-shape' },
      ],
      stopTimes: [
        { trip_id: 'streetcar-trip', arrival_time: '08:00:00', departure_time: '08:00:00', stop_id: 'streetcar-stop', stop_sequence: '1' },
        { trip_id: 'metro-trip', arrival_time: '08:00:00', departure_time: '08:00:00', stop_id: 'metro-stop', stop_sequence: '1' },
      ],
      shapes: [{ id: 'streetcar-shape', points: [] }, { id: 'metro-shape', points: [] }],
      frequencies: [{ trip_id: 'streetcar-trip', start_time: '08:00:00', end_time: '09:00:00', headway_secs: '600' }],
      calendar: [{ service_id: 'weekday', monday: '1', tuesday: '1', wednesday: '1', thursday: '1', friday: '1', saturday: '0', sunday: '0', start_date: '20260101', end_date: '20261231' }],
      calendarDates: [],
      fareAttributes: [],
      fareRules: [],
    } as unknown as GtfsData;

    const filtered = filterGtfsByAgencyId(gtfs, '23');
    expect(filtered.agencies.map(a => a.agency_id)).toEqual(['23']);
    expect(filtered.routes.map(r => r.route_id)).toEqual(['streetcar']);
    expect(filtered.trips.map(t => t.trip_id)).toEqual(['streetcar-trip']);
    expect(filtered.stopTimes.map(st => st.trip_id)).toEqual(['streetcar-trip']);
    expect(filtered.shapes.map(s => s.id)).toEqual(['streetcar-shape']);
    expect(filtered.frequencies?.map(f => f.trip_id)).toEqual(['streetcar-trip']);
  });

  // CIV-1580: GTFS lets a one-agency feed leave agency_id blank; HART's feeds before 2023 do.
  const oneAgency = (agencyId: string | undefined, routeAgencyIds: Array<string | undefined>) => ({
    agencies: [{ ...(agencyId !== undefined ? { agency_id: agencyId } : {}), agency_name: 'HART' }],
    routes: routeAgencyIds.map((a, i) => ({ route_id: `r${i}`, ...(a !== undefined ? { agency_id: a } : {}), route_type: '3' })),
    trips: routeAgencyIds.map((_, i) => ({ trip_id: `t${i}`, route_id: `r${i}`, service_id: 'wk' })),
    stopTimes: [], shapes: [], frequencies: [], calendar: [], calendarDates: [], fareAttributes: [], fareRules: [],
  }) as unknown as GtfsData;

  it('a one-agency feed with no agency_id anywhere keeps every route', () => {
    const f = filterGtfsByAgencyId(oneAgency(undefined, [undefined, undefined]), '1');
    expect(f.routes.map(r => r.route_id)).toEqual(['r0', 'r1']);
    expect(f.trips).toHaveLength(2);
    expect(f.agencies).toHaveLength(1);
  });

  it('a route with no agency_id belongs to the one agency; a different named agency still keeps nothing', () => {
    expect(filterGtfsByAgencyId(oneAgency('1', [undefined, '1']), '1').routes).toHaveLength(2);
    expect(filterGtfsByAgencyId(oneAgency('HART', [undefined]), '1').routes).toHaveLength(0);
  });

  it('in a multi-agency feed a route with no agency_id is still left out', () => {
    const g = { ...oneAgency('1', [undefined, '1']), agencies: [{ agency_id: '1', agency_name: 'A' }, { agency_id: '2', agency_name: 'B' }] } as unknown as GtfsData;
    expect(filterGtfsByAgencyId(g, '1').routes.map(r => r.route_id)).toEqual(['r1']);
  });

  // CIV-3712: Guadalajara's feed also carries Puerto Vallarta (PV, PVMT), Lagos de Moreno (LGM) and Tepatitlán (TEP).
  const metro = () => ({
    agencies: ['BUS', 'MT', 'PV', 'PVMT', 'LGM', 'TEP', 'ZAP'].map(id => ({ agency_id: id, agency_name: id })),
    routes: ['BUS', 'MT', 'PV', 'PVMT', 'LGM', 'TEP', 'ZAP'].map(id => ({ route_id: `${id}-1`, agency_id: id, route_type: '3' })),
    trips: ['BUS', 'MT', 'PV', 'PVMT', 'LGM', 'TEP', 'ZAP'].map(id => ({ trip_id: `${id}-t`, route_id: `${id}-1`, service_id: `${id}-wk`, shape_id: `${id}-s` })),
    stopTimes: [], shapes: ['BUS', 'PV'].map(id => ({ id: `${id}-s`, points: [] })), frequencies: [],
    calendar: [], calendarDates: [{ service_id: 'PV-wk', date: '20261225', exception_type: '2' }, { service_id: 'BUS-wk', date: '20261225', exception_type: '2' }],
    fareAttributes: [{ fare_id: 'f-pv', agency_id: 'PV' }, { fare_id: 'f-bus', agency_id: 'BUS' }, { fare_id: 'f-any' }], fareRules: [],
  }) as unknown as GtfsData;

  it('an exclude pick drops only the listed agencies and their schedule data', () => {
    const f = filterGtfsByAgencyId(metro(), { exclude: ['PV', 'PVMT', 'LGM', 'TEP'] });
    expect(f.routes.map(r => r.agency_id)).toEqual(['BUS', 'MT', 'ZAP']);
    expect(f.agencies.map(a => a.agency_id)).toEqual(['BUS', 'MT', 'ZAP']);
    expect(f.shapes.map(s => s.id)).toEqual(['BUS-s']);
    expect(f.calendarDates.map(d => d.service_id)).toEqual(['BUS-wk']);
    expect(f.fareAttributes?.map(a => a.fare_id)).toEqual(['f-bus', 'f-any']);
  });

  it('a list pick keeps exactly the listed agencies; one id still keeps one', () => {
    expect(filterGtfsByAgencyId(metro(), ['BUS', 'ZAP']).routes.map(r => r.agency_id)).toEqual(['BUS', 'ZAP']);
    expect(filterGtfsByAgencyId(metro(), 'MT').routes.map(r => r.agency_id)).toEqual(['MT']);
  });

  it('a one-agency feed with no agency_id keeps every route under an exclude pick too', () => {
    expect(filterGtfsByAgencyId(oneAgency(undefined, [undefined]), { exclude: ['PV'] }).routes).toHaveLength(1);
  });
});

describe('agencyIdPickFrom', () => {
  it('reads one id, a list or an exclude list, and nothing else', () => {
    expect(agencyIdPickFrom('23')).toBe('23');
    expect(agencyIdPickFrom(['1', '2'])).toEqual(['1', '2']);
    expect(agencyIdPickFrom({ exclude: ['PV'] })).toEqual({ exclude: ['PV'] });
    for (const bad of [undefined, '', [], [''], [1], { exclude: [] }, { include: ['1'] }, 7]) expect(agencyIdPickFrom(bad)).toBeUndefined();
  });
});

describe('filterGtfsByAgencyName', () => {
  it('keeps only the selected agency and its dependent GTFS records', () => {
    const result = filterGtfsByAgencyName({
      agencies: [
        { agency_id: 'metro', agency_name: 'Sistema de Transporte Colectivo Metro' },
        { agency_id: 'bus', agency_name: 'Red de Transporte de Pasajeros' },
      ],
      routes: [
        { route_id: 'm1', agency_id: 'metro', route_type: '1' },
        { route_id: 'b1', agency_id: 'bus', route_type: '3' },
      ],
      trips: [
        { trip_id: 'tm1', route_id: 'm1', service_id: 'weekday', shape_id: 'sm' },
        { trip_id: 'tb1', route_id: 'b1', service_id: 'weekday', shape_id: 'sb' },
      ],
      stops: [
        { stop_id: 'metro-stop', stop_name: 'Metro', stop_lat: '19.4', stop_lon: '-99.1' },
        { stop_id: 'bus-stop', stop_name: 'Bus', stop_lat: '19.5', stop_lon: '-99.2' },
      ],
      stopTimes: [
        { trip_id: 'tm1', stop_id: 'metro-stop', arrival_time: '08:00:00', departure_time: '08:00:00', stop_sequence: '1' },
        { trip_id: 'tb1', stop_id: 'bus-stop', arrival_time: '08:00:00', departure_time: '08:00:00', stop_sequence: '1' },
      ],
      calendar: [{ service_id: 'weekday', monday: '1', tuesday: '1', wednesday: '1', thursday: '1', friday: '1', saturday: '0', sunday: '0', start_date: '20260101', end_date: '20261231' }],
      calendarDates: [],
      shapes: [{ id: 'sm', points: [[-99.1, 19.4]] }, { id: 'sb', points: [[-99.2, 19.5]] }],
      frequencies: [{ trip_id: 'tm1', start_time: '06:00:00', end_time: '22:00:00', headway_secs: '300' }, { trip_id: 'tb1', start_time: '06:00:00', end_time: '22:00:00', headway_secs: '1800' }],
    }, 'Sistema de Transporte Colectivo Metro');

    expect(result.agencies.map(a => a.agency_id)).toEqual(['metro']);
    expect(result.routes.map(r => r.route_id)).toEqual(['m1']);
    expect(result.trips.map(t => t.trip_id)).toEqual(['tm1']);
    expect(result.stopTimes.map(st => st.trip_id)).toEqual(['tm1']);
    expect(result.stops.map(s => s.stop_id)).toEqual(['metro-stop']);
    expect(result.shapes.map(s => s.id)).toEqual(['sm']);
    expect(result.frequencies?.map(f => f.trip_id)).toEqual(['tm1']);
  });

  it('fails clearly when the requested agency is absent', () => {
    expect(() => filterGtfsByAgencyName({ agencies: [], routes: [], trips: [], stops: [], stopTimes: [], calendar: [], calendarDates: [], shapes: [] }, 'Metro')).toThrow('GTFS agency not found: Metro');
  });
});
