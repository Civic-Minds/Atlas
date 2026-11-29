import { describe, expect, it } from 'vitest';
import { flagTripSpeed } from '../tripFlags';
import { TRIP_FLAG_RULES } from '../../shared/rules/tripFlags';
import { fixtureFeed, lineStops, syntheticFeed } from './tripFlagFixtures';

const FIXTURE = 'cta-9-weekday';

/** A copy of the fixture with one trip's stop times changed. */
function withTimes(change: (rows: { arrival_time: string; departure_time: string }[]) => void) {
  const feed = fixtureFeed(FIXTURE);
  const tripId = feed.trips[0].trip_id;
  const rows = feed.stopTimes.filter(st => st.trip_id === tripId).sort((a, b) => Number(a.stop_sequence) - Number(b.stop_sequence));
  change(rows);
  return { feed, tripId };
}

describe('implausible stop-to-stop speed (CIV-3301)', () => {
  it('a normal fixture (CTA 9, weekday) raises no speed flag', () => {
    expect(flagTripSpeed(fixtureFeed(FIXTURE))).toEqual([]);
  });

  it('flags a trip that is clearly too fast: the whole route in 2 minutes', () => {
    const { feed, tripId } = withTimes(rows => {
      const start = rows[0].departure_time;
      const [h, m] = start.split(':').map(Number);
      const t = `${String(h).padStart(2, '0')}:${String(m + 2).padStart(2, '0')}:00`;
      // Every stop but the last shares the first stop's time (one timing point); the last is 2 minutes later.
      for (const r of rows.slice(1, -1)) { r.arrival_time = start; r.departure_time = start; }
      rows[rows.length - 1].arrival_time = t; rows[rows.length - 1].departure_time = t;
    });
    const flags = flagTripSpeed(feed);
    expect(flags).toHaveLength(1);
    expect(flags[0]).toMatchObject({ rule: 'speed-too-fast', tripId });
    expect(flags[0].evidence).toMatch(/km \(straight lines stop to stop\) in 2 min: \d+ km\/h \(over 130 km\/h even with 1 min more\)/);
  });

  it('flags a trip that is clearly too slow: its last leg takes 10 hours', () => {
    const { feed, tripId } = withTimes(rows => {
      const last = rows[rows.length - 1];
      const [h, m, s] = last.arrival_time.split(':').map(Number);
      const t = `${h + 10}:${String(m).padStart(2, '0')}:${String(s ?? 0).padStart(2, '0')}`;
      last.arrival_time = t; last.departure_time = t;
    });
    const flags = flagTripSpeed(feed);
    expect(flags).toEqual([expect.objectContaining({ rule: 'speed-too-slow', tripId })]);
    expect(flags[0].evidence).toContain('(under 2 km/h)');
  });

  it('never flags equal times on their own, nor a layover at one stop', () => {
    const stops = lineStops(['a', 'b', 'c', 'd'], 0.4);
    const feed = syntheticFeed([['t1', 'r', [['a', '08:00:00'], ['b', '08:00:00'], ['c', '08:00:00'], ['d', '08:03:00']]]], stops);
    // A 40-minute layover written as arrival 08:03, departure 08:43 at the last stop.
    feed.stopTimes.push({ trip_id: 't1', stop_id: 'd', arrival_time: '08:03:00', departure_time: '08:43:00', stop_sequence: '5' });
    expect(flagTripSpeed(feed)).toEqual([]);
  });

  it('uses the rail limit for rail routes, from the one rules object', () => {
    const stops = lineStops(['x', 'y'], 30);
    const trip: [string, string, [string, string][]] = ['t', 'r', [['x', '08:00:00'], ['y', '08:10:00']]]; // 30 km in 10 min: 180 km/h
    expect(flagTripSpeed(syntheticFeed([trip], stops, '3')).map(f => f.rule)).toEqual(['speed-too-fast']);
    expect(flagTripSpeed(syntheticFeed([trip], stops, '2'))).toEqual([]);
    expect(flagTripSpeed(syntheticFeed([trip], stops, '3'), { ...TRIP_FLAG_RULES.speed, tooFastKmh: 200 })).toEqual([]);
  });
});
