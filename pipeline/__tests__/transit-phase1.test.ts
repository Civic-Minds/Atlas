import { describe, expect, it } from 'vitest';
import { computeRawDepartures } from '../transit-phase1';
import type { GtfsData, RawRouteDepartures } from '../../types/gtfs';

function gtfsTime(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}:00`;
}

describe('computeRawDepartures', () => {
  it('keeps same-headsign physical branches separate', () => {
    const trips = [
      ...Array.from({ length: 6 }, (_, i) => ({ route_id: '14', service_id: 'weekday', trip_id: `a${i}`, trip_headsign: 'Appleby GO', direction_id: '0', shape_id: 'branch-a' })),
      ...Array.from({ length: 6 }, (_, i) => ({ route_id: '14', service_id: 'weekday', trip_id: `b${i}`, trip_headsign: 'Appleby GO', direction_id: '0', shape_id: 'branch-b' })),
    ];
    const stopTimes = trips.map((trip, i) => ({
      trip_id: trip.trip_id,
      arrival_time: gtfsTime(i < 6 ? 540 + i * 60 : 570 + (i - 6) * 60),
      departure_time: gtfsTime(i < 6 ? 540 + i * 60 : 570 + (i - 6) * 60),
      stop_id: 'origin', stop_sequence: '1',
    }));
    const gtfs = {
      agencies: [], routes: [{ route_id: '14', route_short_name: '14', route_type: '3' }], trips,
      stops: [{ stop_id: 'origin', stop_name: 'Origin', stop_lat: '43', stop_lon: '-79' }], stopTimes,
      calendar: [{ service_id: 'weekday', monday: '1', tuesday: '1', wednesday: '1', thursday: '1', friday: '1', saturday: '0', sunday: '0', start_date: '20260101', end_date: '20261231' }],
      calendarDates: [], shapes: [],
    } as GtfsData;

    const results = computeRawDepartures(gtfs, '20260105').filter(r => r.day === 'Monday');
    expect(results).toHaveLength(2);
    expect(results.map(r => r.shapeId).sort()).toEqual(['branch-a', 'branch-b']);
    expect(results.every(r => r.departureTimes.length === 6)).toBe(true);
    expect(results.every(r => r.gaps.every(gap => gap === 60))).toBe(true);
  });

  describe('patterns kept only by a day\'s own shape pick (CIV-1720, #1547)', () => {
    const feed = (other: number) => {
      const trips = [
        ...Array.from({ length: other }, (_, i) => ({ route_id: '18', service_id: 'wd', trip_id: `o${i}`, trip_headsign: 'Schuylkill Ave.', direction_id: '1', shape_id: 'main' })),
        ...Array.from({ length: 6 }, (_, i) => ({ route_id: '18', service_id: 'wd', trip_id: `p${i}`, trip_headsign: 'BTC', direction_id: '1', shape_id: 'picked' })),
      ];
      const stopTimes = trips.map((trip, i) => ({
        trip_id: trip.trip_id, arrival_time: gtfsTime(540 + i * 30), departure_time: gtfsTime(540 + i * 30), stop_id: 'origin', stop_sequence: '1',
      }));
      return {
        agencies: [], routes: [{ route_id: '18', route_short_name: '18', route_type: '3' }], trips,
        stops: [{ stop_id: 'origin', stop_name: 'Origin', stop_lat: '43', stop_lon: '-79' }], stopTimes,
        calendar: [{ service_id: 'wd', monday: '1', tuesday: '1', wednesday: '1', thursday: '1', friday: '1', saturday: '0', sunday: '0', start_date: '20260101', end_date: '20261231' }],
        calendarDates: [], shapes: [],
      } as GtfsData;
    };
    const filter = new Map([['18::1::Schuylkill Ave.', new Set(['main'])], ['18::1::BTC', new Set(['picked'])]]);
    const dayPickShapes = new Map([['18::1::BTC', new Set(['picked'])]]);
    const monday = (gtfs: GtfsData) => computeRawDepartures(gtfs, '20260105', filter, undefined, { dayPickShapes })
      .filter(r => r.day === 'Monday').map(r => r.headsign).sort();

    it('drops them beside another pattern of the direction with a timetable', () => {
      expect(monday(feed(4))).toEqual(['Schuylkill Ave.']);
    });

    it('keeps them in a period the timetabled pattern does not run (OC Transpo 24 Sunday, CIV-1722)', () => {
      const gtfs = feed(0);
      gtfs.trips.push(...[0, 1, 2].map(i => ({ route_id: '18', service_id: 'wd', trip_id: `e${i}`, trip_headsign: 'Schuylkill Ave.', direction_id: '1', shape_id: 'main' })));
      gtfs.stopTimes.push(...[0, 1, 2].map(i => ({ trip_id: `e${i}`, arrival_time: gtfsTime(1270 + i * 60), departure_time: gtfsTime(1270 + i * 60), stop_id: 'origin', stop_sequence: '1' })));
      expect(monday(gtfs)).toEqual(['BTC', 'Schuylkill Ave.']);
    });

    it('keeps them when the direction\'s other pattern is one stray trip (BARTA 18 Sunday)', () => {
      expect(monday(feed(1))).toEqual(['BTC']);
    });
  });

  describe('a trip alone on its pattern beside a timetabled pattern (#720, CIV-4537)', () => {
    const feed = () => {
      const trips = [
        ...[0, 1, 2, 3].map(i => ({ route_id: '2', service_id: 'wd', trip_id: `m${i}`, trip_headsign: 'Bus Terminal', direction_id: '0', shape_id: 'main' })),
        { route_id: '2', service_id: 'wd', trip_id: 'early', trip_headsign: 'B - Bus Terminal', direction_id: '0', shape_id: 'early-shape' },
      ];
      const times: Record<string, number> = { m0: 480, m1: 540, m2: 600, m3: 660, early: 282 };
      const stopTimes = trips.map(trip => ({
        trip_id: trip.trip_id, arrival_time: gtfsTime(times[trip.trip_id]), departure_time: gtfsTime(times[trip.trip_id]), stop_id: 'origin', stop_sequence: '1',
      }));
      return {
        agencies: [], routes: [{ route_id: '2', route_short_name: '2', route_type: '3' }], trips,
        stops: [{ stop_id: 'origin', stop_name: 'Origin', stop_lat: '43', stop_lon: '-79' }], stopTimes,
        calendar: [{ service_id: 'wd', monday: '1', tuesday: '1', wednesday: '1', thursday: '1', friday: '1', saturday: '0', sunday: '0', start_date: '20260101', end_date: '20261231' }],
        calendarDates: [], shapes: [],
      } as GtfsData;
    };

    it('stays out of the result and goes flagged lone, with its trip, to the stop display', () => {
      const loneGroups: RawRouteDepartures[] = [];
      const monday = computeRawDepartures(feed(), '20260105', undefined, undefined, { loneGroups }).filter(r => r.day === 'Monday');
      expect(monday.map(r => r.shapeId)).toEqual(['main']);
      const lone = loneGroups.filter(r => r.day === 'Monday');
      expect(lone.map(r => [r.lone, r.shapeId, r.departureTimes, r.loneTripIds])).toEqual([[true, 'early-shape', [282], ['early']]]);
    });
  });

  describe('the same-stops fold, behind its switch (CIV-4537, Strategy 2026-12-09)', () => {
    // Kingston 2 toward Division Street, weekday: the 6:02 AM from VIA Rail runs its own shape over the main pattern's exact
    // stops; the 4:42 AM from St. Lawrence College starts partway along. Main trips every 30 from 6:30.
    const feed = () => {
      const main = ['via', 'a', 'b', 'c'];
      const trips = [
        ...[0, 1, 2, 3].map(i => ({ route_id: '2', service_id: 'wd', trip_id: `m${i}`, trip_headsign: 'Division Street', direction_id: '0', shape_id: 'main' })),
        { route_id: '2', service_id: 'wd', trip_id: 'via602', trip_headsign: 'Division Street', direction_id: '0', shape_id: 'via-shape' },
        { route_id: '2', service_id: 'wd', trip_id: 'slc442', trip_headsign: 'Division Street', direction_id: '0', shape_id: 'slc-shape' },
      ];
      const starts: Record<string, number> = { m0: 390, m1: 420, m2: 450, m3: 480, via602: 362, slc442: 282 };
      const stopsOf: Record<string, string[]> = { via602: main, slc442: ['b', 'c'] };
      const stopTimes = trips.flatMap(trip => (stopsOf[trip.trip_id] ?? main).map((stop_id, i) => ({
        trip_id: trip.trip_id, arrival_time: gtfsTime(starts[trip.trip_id] + 5 * i), departure_time: gtfsTime(starts[trip.trip_id] + 5 * i), stop_id, stop_sequence: String(i + 1),
      })));
      return {
        agencies: [], routes: [{ route_id: '2', route_short_name: '2', route_type: '3' }], trips,
        stops: main.map((stop_id, i) => ({ stop_id, stop_name: stop_id, stop_lat: String(44 + i * 0.01), stop_lon: '-76.5' })), stopTimes,
        calendar: [{ service_id: 'wd', monday: '1', tuesday: '1', wednesday: '1', thursday: '1', friday: '1', saturday: '0', sunday: '0', start_date: '20260101', end_date: '20261231' }],
        calendarDates: [], shapes: [],
      } as GtfsData;
    };
    const monday = (fold: boolean) => {
      const loneGroups: RawRouteDepartures[] = [];
      const result = computeRawDepartures(feed(), '20260105', undefined, undefined, { loneGroups, foldSameStopLoneTrips: fold }).filter(r => r.day === 'Monday');
      return { result: result.map(r => [r.shapeId, r.departureTimes]), lone: loneGroups.filter(r => r.day === 'Monday').map(r => r.loneTripIds) };
    };

    it('off (the default): both trips stay lone', () => {
      expect(monday(false)).toEqual({ result: [['main', [390, 420, 450, 480]]], lone: [['via602'], ['slc442']] });
    });

    it('on: the trip over exactly the main stops joins the main pattern; the partial one stays lone', () => {
      expect(monday(true)).toEqual({ result: [['main', [362, 390, 420, 450, 480]]], lone: [['slc442']] });
    });
  });
});
