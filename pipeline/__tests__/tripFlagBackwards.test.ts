import { describe, expect, it } from 'vitest';
import { flagTripBackwardsTimes } from '../tripFlags';
import { fixtureFeed, syntheticFeed } from './tripFlagFixtures';

describe('stop times that go backwards within a trip (CIV-3302)', () => {
  it('23:50 then 24:10 runs forward past midnight: no flag', () => {
    expect(flagTripBackwardsTimes(syntheticFeed([['t', 'r', [['a', '23:50:00'], ['b', '24:10:00'], ['c', '24:20:00']]]]))).toEqual([]);
  });

  it('24:10 then 00:15 goes backwards (the day restarted mid-trip): flagged with both stops', () => {
    const flags = flagTripBackwardsTimes(syntheticFeed([['t', 'r', [['a', '23:55:00'], ['b', '24:10:00'], ['c', '00:15:00']]]]));
    expect(flags).toHaveLength(1);
    expect(flags[0]).toMatchObject({ rule: 'times-backwards', tripId: 't', routeId: 'r' });
    expect(flags[0].evidence).toBe('trip t on route r: stop b (sequence 2) at 24:10:00, then stop c (sequence 3) at 00:15:00, 1435 min earlier');
  });

  it('a plain backwards time in the day is flagged', () => {
    const flags = flagTripBackwardsTimes(syntheticFeed([['t', 'r', [['a', '14:00:00'], ['b', '14:10:00'], ['c', '14:05:00'], ['d', '14:20:00']]]]));
    expect(flags.map(f => f.evidence)).toEqual(['trip t on route r: stop b (sequence 2) at 14:10:00, then stop c (sequence 3) at 14:05:00, 5 min earlier']);
  });

  it('a stop that departs before it arrives is flagged', () => {
    const feed = syntheticFeed([['t', 'r', [['a', '09:00:00'], ['b', '09:10:00']]]]);
    feed.stopTimes[1].departure_time = '09:08:00';
    expect(flagTripBackwardsTimes(feed).map(f => f.evidence)).toEqual(['trip t on route r: stop b (sequence 2) departs at 09:08:00, before it arrives at 09:10:00']);
  });

  it('real fixtures, including TTC night service past 24:00, raise no flag', () => {
    for (const dir of ['cta-9-weekday', 'ttc-340-night', 'ttc-320-sunday-night']) expect([dir, flagTripBackwardsTimes(fixtureFeed(dir))]).toEqual([dir, []]);
  });
});
