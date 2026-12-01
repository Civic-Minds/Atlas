import { describe, expect, it } from 'vitest';
import { dropNoLocationStopTimes, isNoLocationStop } from '../noLocationStops';
import type { GtfsData } from '../../types/gtfs';

// CIV-3558 (#2042, #2043; Ryan 2026-11-30 picked "1"): stop times at a stop placed at 0,0 are left out, for every agency.
const st = (trip_id: string, t: string, stop_id: string, seq: number) => ({ trip_id, arrival_time: t, departure_time: t, stop_id, stop_sequence: String(seq) });

describe('stops placed at 0,0 (CIV-3558)', () => {
  it('reads 0,0 in any written form as no location, and blank or real coordinates as a place', () => {
    expect(isNoLocationStop({ stop_lat: '0.0000000000', stop_lon: '0.0000000000' })).toBe(true);
    expect(isNoLocationStop({ stop_lat: '0', stop_lon: '-0' })).toBe(true);
    expect(isNoLocationStop({ stop_lat: '', stop_lon: '' })).toBe(false);
    expect(isNoLocationStop({ stop_lat: '0', stop_lon: '-97.5' })).toBe(false);
    expect(isNoLocationStop({ stop_lat: '25.9', stop_lon: '-97.5' })).toBe(false);
  });

  it("leaves out Brownsville's buffer stop times, so the template trip's real stops stay in order", () => {
    // TL-5516 (Route 5): the 0,0 buffer stop holds the frequency window's 07:30 end and 06:00 start.
    const gtfs = {
      stops: [
        { stop_id: 'TL-780', stop_name: 'buffer (not a stop)', stop_lat: '0.0000000000', stop_lon: '0.0000000000' },
        { stop_id: 'TL-155', stop_name: '13th St & Monroe', stop_lat: '25.90', stop_lon: '-97.49' },
        { stop_id: 'TL-661', stop_name: 'Alton Gloor', stop_lat: '25.95', stop_lon: '-97.52' },
      ],
      stopTimes: [st('TL-5516', '07:30:00', 'TL-780', 1), st('TL-5516', '06:03:00', 'TL-155', 20), st('TL-5516', '06:12:00', 'TL-661', 120), st('TL-5516', '06:00:00', 'TL-780', 1000)],
    } as unknown as Pick<GtfsData, 'stops' | 'stopTimes'>;
    const out = dropNoLocationStopTimes(gtfs);
    expect(out.dropped).toBe(2);
    expect(out.stopIds).toEqual(['TL-780']);
    expect(out.gtfs.stopTimes.map(r => r.departure_time)).toEqual(['06:03:00', '06:12:00']);
  });

  it('keeps a frequency window at one trip where the left-out times had made it one (manager, 2026-12-01, option 1)', () => {
    // TL-5449 (Route 2): the buffer stop marks the 06:00–07:20 window; every 4215 s would read as two trips without it.
    const gtfs = {
      stops: [
        { stop_id: 'TL-780', stop_name: 'buffer (not a stop)', stop_lat: '0.0000000000', stop_lon: '0.0000000000' },
        { stop_id: 'a', stop_lat: '25.90', stop_lon: '-97.49' },
        { stop_id: 'b', stop_lat: '25.95', stop_lon: '-97.52' },
      ],
      stopTimes: [st('TL-5449', '06:00:00', 'TL-780', 0), st('TL-5449', '06:05:00', 'a', 10), st('TL-5449', '07:14:00', 'b', 740), st('TL-5449', '07:20:00', 'TL-780', 1000)],
      frequencies: [{ trip_id: 'TL-5449', start_time: '06:00:00', end_time: '07:20:00', headway_secs: '4215' }, { trip_id: 'other', start_time: '06:00:00', end_time: '07:20:00', headway_secs: '600' }],
    } as unknown as Pick<GtfsData, 'stops' | 'stopTimes' | 'frequencies'>;
    const out = dropNoLocationStopTimes(gtfs);
    expect(out.oneTripWindows).toBe(1);
    expect(out.gtfs.frequencies).toEqual([
      { trip_id: 'TL-5449', start_time: '06:00:00', end_time: '07:20:00', headway_secs: '4800' },
      { trip_id: 'other', start_time: '06:00:00', end_time: '07:20:00', headway_secs: '600' },
    ]);
  });

  it('changes nothing in a feed with no stop at 0,0', () => {
    const gtfs = { stops: [{ stop_id: 'a', stop_lat: '43.6', stop_lon: '-79.4' }], stopTimes: [st('t', '08:00:00', 'a', 1)] } as unknown as Pick<GtfsData, 'stops' | 'stopTimes'>;
    expect(dropNoLocationStopTimes(gtfs).gtfs).toBe(gtfs);
  });
});
