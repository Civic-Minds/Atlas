import { describe, expect, it } from 'vitest';
import { flagTripTimeOfDay } from '../tripFlags';
import { TRIP_FLAG_RULES } from '../../shared/rules/tripFlags';
import { patternTrips, syntheticFeed } from './tripFlagFixtures';

const STOPS = ['yreka', 'grenada', 'gazelle', 'weed', 'mt-shasta'];
/** Siskiyou STAGE Route 5's 8 weekday trips, 10:55 AM to the last arriving 6:17 PM (CIV-3279). */
const SISKIYOU_DAY = ['10:55', '11:50', '12:45', '13:40', '14:35', '15:30', '16:25', '17:20'];

describe('a trip isolated from the rest of its route that day (CIV-3300)', () => {
  it('flags the Siskiyou trip: 8 daytime trips and one at 02:42-03:19, 8 hours and more from them on both sides', () => {
    const feed = syntheticFeed([
      ...patternTrips('10986', STOPS, SISKIYOU_DAY, 14),
      ['10986-odd', '10986', [['yreka', '02:42:00'], ['grenada', '02:52:00'], ['gazelle', '03:00:00'], ['weed', '03:10:00'], ['mt-shasta', '03:19:00']]],
    ]);
    const flags = flagTripTimeOfDay(feed);
    expect(flags).toHaveLength(1);
    expect(flags[0]).toMatchObject({ rule: 'time-of-day-isolated', tripId: '10986-odd', routeId: '10986' });
    // The evidence names what it compared: the trip's times, the trips either side and the route's usual spacing.
    expect(flags[0].evidence).toContain('runs 02:42-03:19');
    expect(flags[0].evidence).toContain('before it starts at 17:20');
    expect(flags[0].evidence).toContain('the one after at 10:55');
    expect(flags[0].evidence).toContain('usual spacing of 55 min over 8 other trips');
  });

  it('does not flag hourly service all night, nor a midday trip 4 hours from the peaks', () => {
    const night = ['06:00', '07:00', '08:00', '12:00', '16:00', '20:00', '22:00', '23:00', '24:00', '25:00', '26:00', '27:00', '28:00', '29:00'];
    expect(flagTripTimeOfDay(syntheticFeed(patternTrips('300', STOPS, night)))).toEqual([]);
  });

  it('known miss: several trips mis-coded the same way form their own run, so nothing flags', () => {
    const feed = syntheticFeed(patternTrips('7', STOPS, ['02:10', '02:40', '03:10', '14:10', '14:40', '15:10', '15:40']));
    expect(flagTripTimeOfDay(feed)).toEqual([]);
  });

  it('compares trips within one day type: a Saturday-only trip is not judged against weekday trips', () => {
    const feed = syntheticFeed(patternTrips('5', STOPS, SISKIYOU_DAY));
    const sat = patternTrips('5', STOPS, ['02:42'], 5, 'sat');
    feed.trips.push({ trip_id: 'sat-1', route_id: '5', service_id: 'SAT' });
    feed.stopTimes.push(...sat[0][2].map(([stop_id, t], i) => ({ trip_id: 'sat-1', stop_id, arrival_time: t, departure_time: t, stop_sequence: String(i + 1) })));
    expect(flagTripTimeOfDay(feed)).toEqual([]);
  });

  it('never flags a route with too few trips to have a usual spacing', () => {
    const feed = syntheticFeed(patternTrips('2', STOPS, ['06:30', '02:42', '17:00']));
    expect(flagTripTimeOfDay(feed)).toEqual([]);
  });

  it('reads its thresholds from the one rules object: a gap bigger than the trip sits in stops the flag', () => {
    const feed = syntheticFeed([...patternTrips('10986', STOPS, SISKIYOU_DAY), ...patternTrips('10986', STOPS, ['02:42'], 5, 'odd')]);
    expect(flagTripTimeOfDay(feed)).toHaveLength(1);
    expect(flagTripTimeOfDay(feed, { ...TRIP_FLAG_RULES.timeOfDay, isolationGapMinutes: 9 * 60 })).toEqual([]);
  });
});
