import { describe, expect, it } from 'vitest';
import { fixSiskiyouRoute5PmTrip } from '../siskiyou-route5-pm-trip.js';
import type { GtfsData } from '../../../types/gtfs.js';

// The trip's first and last stop times as the siskiyou feed (UTC: 02-Jul-2026 18:56) publishes them, plus another Route 5 trip.
const feed = (first = '02:42:00', last = '03:19:00'): GtfsData => ({
  agencies: [], routes: [], stops: [], calendar: [], calendarDates: [], shapes: [],
  trips: [{ route_id: '10986', service_id: 'wk', trip_id: 't_6111833_b_77428_tn_0' }, { route_id: '10986', service_id: 'wk', trip_id: 'other' }],
  stopTimes: [
    { trip_id: 't_6111833_b_77428_tn_0', arrival_time: first, departure_time: first, stop_id: '9808', stop_sequence: '1' },
    { trip_id: 't_6111833_b_77428_tn_0', arrival_time: '02:48:00', departure_time: '02:48:00', stop_id: '4256946', stop_sequence: '5' },
    { trip_id: 't_6111833_b_77428_tn_0', arrival_time: last, departure_time: last, stop_id: '3566', stop_sequence: '14' },
    { trip_id: 'other', arrival_time: '10:55:00', departure_time: '10:55:00', stop_id: '9808', stop_sequence: '1' },
  ],
} as unknown as GtfsData);

describe('Siskiyou Route 5 afternoon trip (CIV-3279)', () => {
  it("moves the 02:42 trip to 14:42, matching the agency's 2:48 PM at Raley's", () => {
    const { gtfs, fixed } = fixSiskiyouRoute5PmTrip(feed());
    expect(fixed).toBe(true);
    expect(gtfs.stopTimes.filter(st => st.trip_id === 't_6111833_b_77428_tn_0').map(st => st.departure_time)).toEqual(['14:42:00', '14:48:00', '15:19:00']);
    expect(gtfs.stopTimes.find(st => st.trip_id === 'other')!.departure_time).toBe('10:55:00');
  });

  it('leaves a feed that changed the trip as published', () => {
    expect(fixSiskiyouRoute5PmTrip(feed('14:42:00', '15:19:00')).fixed).toBe(false);
    expect(fixSiskiyouRoute5PmTrip(feed('02:42:00', '03:25:00')).fixed).toBe(false);
  });
});
