import { describe, expect, it } from 'vitest';
import { flagSuspiciousTrips, flagTripBackwardsTimes } from '../tripFlags';
import { lineStops, patternTrips, syntheticFeed } from './tripFlagFixtures';

const STOPS = ['a', 'b', 'c', 'd', 'e'];

/**
 * Clemson CAT style (CIV-3299 follow-up): routes run by frequencies.txt whose stop-times template is stretched over the
 * whole service window, like the Gold Route's 07:00 to 18:07 template and the football shuttles' 00:00 to 23:59.
 */
function clemsonStyle() {
  const feed = syntheticFeed([
    ...patternTrips('gold', STOPS, ['10:00', '11:00', '12:00', '13:00', '14:00'], 10),
    ['gold-template', 'gold', [['a', '07:00:00'], ['b', ''], ['c', ''], ['d', ''], ['e', '18:07:00']]],
    ['football', 'gold', [['a', '00:00:00'], ['e', '23:59:00']]],
  ], lineStops(STOPS, 1.2));
  return { ...feed, frequencies: [
    { trip_id: 'gold-template', start_time: '07:00:00', end_time: '18:07:00', headway_secs: '1213' },
    { trip_id: 'football', start_time: '00:00:00', end_time: '23:59:00', headway_secs: '1258' },
  ] };
}

describe('frequency-based trips: template times are not clock times (CIV-3299)', () => {
  it('a Clemson-style feed of stretched frequency templates stays unflagged', () => {
    expect(flagSuspiciousTrips(clemsonStyle())).toEqual([]);
  });

  it('the same templates without frequencies.txt would be flagged as too slow, so the exemption is what keeps them quiet', () => {
    const { frequencies: _ignored, ...plain } = clemsonStyle();
    const flagged = flagSuspiciousTrips(plain).map(f => [f.rule, f.tripId]);
    expect(flagged).toEqual(expect.arrayContaining([['speed-too-slow', 'gold-template'], ['speed-too-slow', 'football']]));
    expect(flagged.every(([, trip]) => trip === 'gold-template' || trip === 'football')).toBe(true);
  });

  it('still flags a frequency template whose relative times go backwards, or run too fast', () => {
    const feed = clemsonStyle();
    feed.trips.push({ trip_id: 'pier', route_id: 'pier', service_id: 'WK' });
    feed.stopTimes.push(
      { trip_id: 'pier', stop_id: 'a', arrival_time: '16:30:00', departure_time: '16:30:00', stop_sequence: '1' },
      { trip_id: 'pier', stop_id: 'b', arrival_time: '16:35:00', departure_time: '16:35:00', stop_sequence: '2' },
      { trip_id: 'pier', stop_id: 'c', arrival_time: '16:31:00', departure_time: '16:31:00', stop_sequence: '3' },
    );
    feed.frequencies.push({ trip_id: 'pier', start_time: '16:30:00', end_time: '16:45:00', headway_secs: '1715' });
    expect(flagTripBackwardsTimes(feed).map(f => f.tripId)).toEqual(['pier']);
  });
});
