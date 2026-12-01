import { describe, expect, it } from 'vitest';
import { splitTrips, type TripSplit } from '../trip-splits.js';
import type { GtfsData } from '../../../types/gtfs.js';

const st = (trip_id: string, stop_sequence: string, time: string) => ({ trip_id, stop_sequence, stop_id: `s${stop_sequence}`, arrival_time: time, departure_time: time });
const trip = (trip_id: string) => ({ route_id: '4037', service_id: '2', trip_id, direction_id: '1', shape_id: '26582' });

// Valley Metro Roanoke B351T4 as its feed publishes it (#2035): listed twice in trips.txt, every stop_sequence twice,
// rows in file order (each seq's 11:20 run first, then its 2:00 PM run), plus a normal trip.
const feed = (firstTimes = ['11:20:00', '14:00:00']): GtfsData => ({
  agencies: [], routes: [], stops: [], calendar: [], calendarDates: [], shapes: [],
  trips: [trip('B351T4'), trip('B351T4'), trip('B355T5')],
  stopTimes: [
    st('B351T4', '0', firstTimes[0]), st('B351T4', '0', firstTimes[1]),
    st('B351T4', '1', '11:25:00'), st('B351T4', '1', '14:06:00'),
    st('B351T4', '5', '12:20:00'), st('B351T4', '5', '15:00:00'),
    st('B355T5', '0', '13:25:00'), st('B355T5', '1', '13:30:00'),
  ],
} as unknown as GtfsData);
const SPLIT: TripSplit = { tripId: 'B351T4', firstDepartures: ['11:20:00', '14:00:00'] };

describe('hand-checked trip splits (CIV-3549)', () => {
  it("reads Roanoke's B351T4 as two trips, 11:20 AM and 2:00 PM, and leaves other trips alone", () => {
    const { gtfs, split, stale } = splitTrips(feed(), [SPLIT]);
    expect(split).toBe(1);
    expect(stale).toEqual([]);
    expect(gtfs.trips.map(t => t.trip_id)).toEqual(['B351T4', 'B351T4~2', 'B355T5']);
    const times = (id: string) => gtfs.stopTimes.filter(s => s.trip_id === id).map(s => `${s.stop_sequence}@${s.departure_time}`);
    expect(times('B351T4')).toEqual(['0@11:20:00', '1@11:25:00', '5@12:20:00']);
    expect(times('B351T4~2')).toEqual(['0@14:00:00', '1@14:06:00', '5@15:00:00']);
    expect(times('B355T5')).toEqual(['0@13:25:00', '1@13:30:00']);
  });

  it('leaves a feed whose trip changed as published, and reports the entry as stale', () => {
    const changed = splitTrips(feed(['11:20:00', '14:05:00']), [SPLIT]);
    expect(changed.split).toBe(0);
    expect(changed.stale).toEqual([SPLIT]);
    expect(changed.gtfs.trips.map(t => t.trip_id)).toEqual(['B351T4', 'B351T4', 'B355T5']);
    // Fixed by the agency: one trip, one row per stop_sequence.
    const fixed = { ...feed(), trips: [trip('B351T4'), trip('B355T5')], stopTimes: [st('B351T4', '0', '11:20:00'), st('B351T4', '1', '11:25:00')] } as unknown as GtfsData;
    expect(splitTrips(fixed, [SPLIT]).stale).toEqual([SPLIT]);
  });
});
