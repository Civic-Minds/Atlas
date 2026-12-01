import { describe, expect, it } from 'vitest';
import { flagFarStops, TRIP_FLAG_CODES } from '../tripFlags';

// CIV-3532 follow-up (Ryan 2026-11-30 picked "1"): a stop far from the area the agency's own stops cover.
const st = (trip_id: string, stop_id: string, seq: number) => ({ trip_id, arrival_time: '08:00:00', departure_time: '08:00:00', stop_id, stop_sequence: String(seq) });
// A town about 8 km across around Brownsville, TX.
const town = Array.from({ length: 30 }, (_, i) => ({ stop_id: `s${i}`, stop_name: `Stop ${i}`, stop_lat: String(25.90 + (i % 6) * 0.012), stop_lon: String(-97.50 + Math.floor(i / 6) * 0.012) }));
const feed = (extra: Array<{ stop_id: string; stop_name: string; stop_lat: string; stop_lon: string }>) => ({
  trips: [{ trip_id: 't1', route_id: 'r1', service_id: 'wk' }],
  stops: [...town, ...extra],
  stopTimes: [...town, ...extra].map((s, i) => st('t1', s.stop_id, i + 1)),
}) as never;

describe('stop far from its agency\'s area (CIV-3532)', () => {
  it('flags a placeholder at 0,0 and a stop with its signs lost, and nothing in the town', () => {
    const flags = flagFarStops(feed([
      { stop_id: 'TL-780', stop_name: 'buffer (not a stop)', stop_lat: '0', stop_lon: '0' },
      { stop_id: 'flip', stop_name: 'Lost minus sign', stop_lat: '25.91', stop_lon: '97.49' },
    ]));
    expect(flags.map(f => f.evidence.split(' ')[1])).toEqual(['TL-780', 'flip']);
    expect(flags.every(f => f.rule === 'stop-far-from-area' && f.tripId === 't1')).toBe(true);
    expect(TRIP_FLAG_CODES['stop-far-from-area']).toBe('W094');
  });

  it('leaves a real out-of-town stop within the minimum distance, and a town with no outlier, alone', () => {
    expect(flagFarStops(feed([{ stop_id: 'park', stop_name: 'Park and ride', stop_lat: '26.10', stop_lon: '-97.50' }]))).toEqual([]);
    expect(flagFarStops(feed([]))).toEqual([]);
  });

  it('leaves real long-distance service alone: an intercity stop about 250 km out (RABA to Sacramento, 234 km)', () => {
    expect(flagFarStops(feed([{ stop_id: 'far-town', stop_name: 'Intercity terminal', stop_lat: '28.15', stop_lon: '-97.50' }]))).toEqual([]);
  });
});
