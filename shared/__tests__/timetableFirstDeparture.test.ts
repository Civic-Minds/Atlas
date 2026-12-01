import { describe, expect, it } from 'vitest';
import { firstDepartureOf, splitTimetable, timetableTripStarts, TIMETABLE_VERSION, type Timetable } from '../timetable';
import { withTimetableFirst } from '../../scripts/mcp/atlasData';

// CIV-3571 (#2044): Pittsburgh Regional Transit 1's first weekday trip leaves at 4:30 AM, before Atlas's 5 AM day start, so
// the route figures only knew "during the 5 AM hour". The published timetable keeps every trip's start.
const t: Timetable = {
  v: TIMETABLE_VERSION, referenceDate: '2026-11-30', days: { Weekday: '2026-11-30', Saturday: null, Sunday: null },
  places: ['a', 'b'], routes: [['1', 'Freeport Road'], ['2', 'Mount Royal']], headsigns: [],
  trips: [
    [0, -1, 1, [0, 330, 330, 1, 360, 360]], // 5:30 AM
    [0, -1, 1, [0, 270, 270, 1, 300, 300]], // 4:30 AM
    [0, -1, 2, [0, 200, 200, 1, 230, 230]], // Saturday only, 3:20 AM
    [1, -1, 1, [0, 230, 230, 1, 260, 260]], // another route, 3:50 AM
  ],
};

describe('first departure from the published timetable (CIV-3571)', () => {
  it('gives the route\'s earliest start that day, from the full timetable or its shard index', () => {
    expect(firstDepartureOf({ routes: t.routes, trips: timetableTripStarts(t) }, ['1'], 'Weekday')).toBe(270);
    expect(firstDepartureOf(splitTimetable(t).index, ['1'], 'Weekday')).toBe(270);
    expect(firstDepartureOf(splitTimetable(t).index, ['1'], 'Saturday')).toBe(200);
    expect(firstDepartureOf(splitTimetable(t).index, ['1'], 'Sunday')).toBeNull();
  });

  it('gives nothing from an index released before the starts were added', () => {
    const old = { routes: t.routes, trips: t.trips.map(([r, h, m, v]) => [r, h, m, v.length / 3] as [number, number, number, number]) };
    expect(firstDepartureOf(old, ['1'], 'Weekday')).toBeNull();
  });

  it('replaces only an hour-only first trip with the timetable\'s time', () => {
    const span = { first: 'during the 5 AM hour', last: '12:17 AM (after midnight)', breaks: [] };
    expect(withTimetableFirst(span, 270)).toEqual({ ...span, first: '4:30 AM' });
    expect(withTimetableFirst({ ...span, first: '5:12 AM' }, 270)?.first).toBe('5:12 AM');
    expect(withTimetableFirst(span, null)).toBe(span);
  });
});
