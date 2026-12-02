import { describe, expect, it } from 'vitest';
import { fixStopTimes, type StopTimeFix } from '../stop-time-fixes.js';
import type { GtfsData } from '../../../types/gtfs.js';

const st = (trip_id: string, stop_sequence: string, time: string) => ({ trip_id, stop_sequence, stop_id: `s${stop_sequence}`, arrival_time: time, departure_time: time });

// The Lift (winter-park) trip TL-9585 as its feed publishes it (#2032), and a sibling trip that serves City Market at 10:01.
const feed = (cityMarket = '11:15:00'): GtfsData => ({
  agencies: [], routes: [], stops: [], calendar: [], calendarDates: [], shapes: [], trips: [],
  stopTimes: [st('TL-9585', '180', '23:12:00'), st('TL-9585', '190', cityMarket), st('TL-9585', '290', '23:12:00'), st('TL-9579', '190', '10:01:00')],
} as unknown as GtfsData);
const FIX: StopTimeFix = { tripId: 'TL-9585', stopSequence: '190', from: '11:15:00', to: '23:15:00' };

describe('hand-checked stop time fixes (CIV-3544)', () => {
  it("moves The Lift's 11:15 City Market stop to 23:15 and leaves every other stop time as published", () => {
    const { gtfs, fixed, stale } = fixStopTimes(feed(), [FIX]);
    expect(fixed).toBe(1);
    expect(stale).toEqual([]);
    expect(gtfs.stopTimes.map(s => s.departure_time)).toEqual(['23:12:00', '23:15:00', '23:12:00', '10:01:00']);
    expect(gtfs.stopTimes[1].arrival_time).toBe('23:15:00');
  });

  it('leaves a feed that changed the stop as published, and reports the entry as stale', () => {
    const { gtfs, fixed, stale } = fixStopTimes(feed('23:15:00'), [FIX]);
    expect(fixed).toBe(0);
    expect(stale).toEqual([FIX]);
    expect(gtfs.stopTimes.map(s => s.departure_time)).toEqual(['23:12:00', '23:15:00', '23:12:00', '10:01:00']);
  });

  it("fixes Brownsville TL-5509's two stops written 12 hours early, in a trip that keeps its other times (#2033)", () => {
    const g = { stopTimes: [st('TL-5509', '5', '12:34:00'), st('TL-5509', '35', '00:40:00'), st('TL-5509', '80', '00:49:00'), st('TL-5509', '120', '12:58:00')] } as unknown as GtfsData;
    const { gtfs, fixed } = fixStopTimes(g, [
      { tripId: 'TL-5509', stopSequence: '35', from: '00:40:00', to: '12:40:00' },
      { tripId: 'TL-5509', stopSequence: '80', from: '00:49:00', to: '12:49:00' },
    ]);
    expect(fixed).toBe(2);
    expect(gtfs.stopTimes.map(s => s.departure_time)).toEqual(['12:34:00', '12:40:00', '12:49:00', '12:58:00']);
  });

  it("leaves Waco's La Salle shuttle stops untimed where the fix says \"\", keeping its first stop's 06:00 (CIV-3554)", () => {
    const g = { stopTimes: [st('TL-1043', '1', '06:00:00'), st('TL-1043', '2', '00:17:00'), st('TL-1043', '3', ''), st('TL-1043', '6', '00:00:00')] } as unknown as GtfsData;
    const { gtfs, fixed } = fixStopTimes(g, [
      { tripId: 'TL-1043', stopSequence: '2', from: '00:17:00', to: '' },
      { tripId: 'TL-1043', stopSequence: '6', from: '00:00:00', to: '' },
    ]);
    expect(fixed).toBe(2);
    expect(gtfs.stopTimes.map(s => [s.arrival_time, s.departure_time])).toEqual([['06:00:00', '06:00:00'], ['', ''], ['', ''], ['', '']]);
  });
});
