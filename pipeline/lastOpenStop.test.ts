import { describe, it, expect } from 'vitest';
import { lastOpenStopByTrip } from './lastOpenStop';

const st = (trip_id: string, stop_id: string, seq: number, closed = false) => ({
  trip_id, stop_id, stop_sequence: String(seq),
  pickup_type: closed ? '1' : '0', drop_off_type: closed ? '1' : '0',
});

describe('lastOpenStopByTrip (CIV-4022)', () => {
  it('skips a closed layover last stop', () => {
    // #2174: LA Metro 40 ends at "Division 13 Layover", closed to riders.
    const m = lastOpenStopByTrip([st('t', 'a', 1), st('t', 'plaza', 2), st('t', 'layover', 3, true)]);
    expect(m.get('t')).toBe('plaza');
  });
  it('keeps the last stop when every stop is closed, so the trip is not lost (cdta 93)', () => {
    const m = lastOpenStopByTrip([st('t', 'a', 1, true), st('t', 'b', 2, true)]);
    expect(m.get('t')).toBe('b');
  });
  it('ignores a closed first stop', () => {
    const m = lastOpenStopByTrip([st('t', 'garage', 1, true), st('t', 'a', 2), st('t', 'b', 3)]);
    expect(m.get('t')).toBe('b');
  });
  it('treats a stop closed only one way as open', () => {
    const m = lastOpenStopByTrip([st('t', 'a', 1), { ...st('t', 'b', 2), pickup_type: '1' }]);
    expect(m.get('t')).toBe('b');
  });
  it('keeps a terminal closed on one trip but open on others, so that trip is not moved out of its group (Spokane 11)', () => {
    const m = lastOpenStopByTrip([
      st('a', 'arena', 1), st('a', 'river', 2), st('a', 'arena', 3),
      st('b', 'arena', 1, true), st('b', 'river', 2), st('b', 'arena', 3, true),
    ]);
    expect(m.get('a')).toBe('arena');
    expect(m.get('b')).toBe('arena');
  });
});
