/**
 * CIV-3303: times of 24:00 and later are GTFS's valid way to write service past midnight. The checks never treat that
 * format as a problem, but a 25:10 trip is not exempt from them either: it can still be isolated from its route, too fast
 * or backwards. These fixtures keep the format and the pattern apart. No hour range is asserted to be error free.
 */
import { describe, expect, it } from 'vitest';
import { flagTripBackwardsTimes, flagTripSpeed, flagTripTimeOfDay } from '../tripFlags';
import { fixtureFeed, lineStops, patternTrips, syntheticFeed } from './tripFlagFixtures';

const STOPS = ['a', 'b', 'c', 'd'];

describe('overnight GTFS times versus suspect patterns (CIV-3303)', () => {
  it('(a) real overnight trips from the TTC night fixtures raise no time-of-day flag', () => {
    for (const dir of ['ttc-340-night', 'ttc-320-sunday-night']) {
      const feed = fixtureFeed(dir);
      // The fixtures do run past 24:00, so this is the format under test, not a daytime-only feed.
      expect(feed.stopTimes.some(st => Number(st.departure_time.split(':')[0]) >= 24)).toBe(true);
      expect([dir, flagTripTimeOfDay(feed)]).toEqual([dir, []]);
    }
  });

  it('(a) Ryan\'s case: a run of hourly trips all night is not flagged (2026-11-29)', () => {
    const allNight = Array.from({ length: 24 }, (_, h) => `${String(h + 5).padStart(2, '0')}:00`); // 05:00 to 28:00
    expect(flagTripTimeOfDay(syntheticFeed(patternTrips('300', STOPS, allNight)))).toEqual([]);
  });

  it('(b) the same 25:10 written as a lone trip on a daytime-only route is flagged, for the pattern and not the format', () => {
    const feed = syntheticFeed([...patternTrips('9', STOPS, ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00']), ...patternTrips('9', STOPS, ['25:10'], 5, 'late')]);
    const flags = flagTripTimeOfDay(feed);
    expect(flags).toEqual([expect.objectContaining({ rule: 'time-of-day-isolated', tripId: 'late-1' })]);
    expect(flags[0].evidence).toContain('runs 01:10-01:25');
  });

  it('(b) Ryan\'s case: the Siskiyou-style trip isolated from its route\'s day is flagged, and says which rule fired', () => {
    const day = ['10:55', '11:50', '12:45', '13:40', '14:35', '15:30', '16:25', '17:20'];
    const feed = syntheticFeed([...patternTrips('10986', STOPS, day, 19), ...patternTrips('10986', STOPS, ['02:42'], 12, 'odd')]);
    expect(flagTripTimeOfDay(feed).map(f => [f.rule, f.tripId])).toEqual([['time-of-day-isolated', 'odd-1']]);
  });

  // (c) a 24:00+ time that runs too fast or goes backwards is flagged by those rules (CIV-3301, CIV-3302).
  it('(c) a 24:00+ trip that goes backwards is flagged by the ordering rule (CIV-3302)', () => {
    const feed = syntheticFeed([['night', 'n', [['a', '25:10:00'], ['b', '25:20:00'], ['c', '01:25:00']]]]);
    expect(flagTripBackwardsTimes(feed).map(f => [f.rule, f.tripId])).toEqual([['times-backwards', 'night']]);
  });
  it('(c) a 24:00+ trip that runs too fast is flagged by the speed rule (CIV-3301)', () => {
    const feed = syntheticFeed([['night', 'n', [['a', '25:10:00'], ['b', '25:13:00']]]], lineStops(['a', 'b'], 20));
    expect(flagTripSpeed(feed).map(f => [f.rule, f.tripId])).toEqual([['speed-too-fast', 'night']]);
    // The same leg at a believable pace past midnight is fine.
    const ok = syntheticFeed([['night', 'n', [['a', '25:10:00'], ['b', '25:40:00']]]], lineStops(['a', 'b'], 20));
    expect(flagTripSpeed(ok)).toEqual([]);
  });
});
