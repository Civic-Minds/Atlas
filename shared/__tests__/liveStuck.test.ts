import { describe, expect, it } from 'vitest';
import { speedTraversals, summarizeSpeed, type SpeedTraversal } from '../liveSpeed';
import { dropLineEndSpells, lineEndStopTest, stuckSpells, type LineEndStop } from '../liveStuck';
import { SPEED_MINIMUMS, STUCK_TIME } from '../rules/live';
import { DEPARTURE_OFFSET_M } from '../stopDelay';
import type { Pattern, Projected } from '../segmentDelay';

// CIV-4075: stuck time on as a trial, every threshold from STUCK_TIME.
const shape = { pts: [[0, 0], [0, 0.04]] as [number, number][], cum: [0, 4000], total: 4000 };
const pattern: Pattern = { id: 'p', directionId: 0, shape: shape as never, stops: [0, 1000, 2000, 3000].map((along, i) => ({ stopId: 'ABCD'[i], along })) };
const still = (along: number, sec: number): Projected[] => [0, sec / 2, sec].map(t => ({ t: 1000 + t, along, perpM: 5 }) as Projected);

describe('stuckSpells (CIV-4075)', () => {
  it(`counts a stand-still of ${STUCK_TIME.minSec} s and not one a second shorter`, () => {
    expect(stuckSpells(still(1500, STUCK_TIME.minSec - 1), pattern, STUCK_TIME)).toEqual([]);
    expect(stuckSpells(still(1500, STUCK_TIME.minSec), pattern, STUCK_TIME)).toMatchObject([{ beforeStopId: 'B', afterStopId: 'C' }]);
  });
  it(`does not count a spell within ${STUCK_TIME.nearStopM} m of a stop: that is time at the stop`, () => {
    expect(stuckSpells(still(1000 + STUCK_TIME.nearStopM, STUCK_TIME.minSec), pattern, STUCK_TIME)).toEqual([]);
    expect(stuckSpells(still(1000 + STUCK_TIME.nearStopM + 1, STUCK_TIME.minSec), pattern, STUCK_TIME)).toHaveLength(1);
  });
  it('leaves out a spell before the first stop or past the last', () => {
    expect(stuckSpells(still(3500, STUCK_TIME.minSec), pattern, STUCK_TIME)).toEqual([]);
  });
});

describe('lineEndStopTest (CIV-4075)', () => {
  const mPerDeg = 111_320;
  const stops: Record<string, LineEndStop> = {
    T: { name: 'Queen St East at Kingston Rd', lat: 43.66, lon: -79.3 },
    TWIN: { name: 'Queen St East at Kingston Rd', lat: 43.67, lon: -79.3 },
    NEAR: { name: 'Near', lat: 43.66 + (STUCK_TIME.lineEndM - 5) / mPerDeg, lon: -79.3 },
    FAR: { name: 'Far', lat: 43.66 + (STUCK_TIME.lineEndM + 20) / mPerDeg, lon: -79.3 },
    STN: { name: 'Finch West Station at Bay 1', lat: 43.8, lon: -79.5 },
    BARN: { name: 'Barn', lat: 43.7, lon: -79.4 },
  };
  const isLineEnd = lineEndStopTest({ endStopIds: ['T'], stop: id => stops[id], nearCarhouse: lat => lat === stops.BARN.lat });
  it('takes in terminal and turn-back stops, same-name stops, near stops, stations, loops and carhouse stops', () => {
    expect(['T', 'TWIN', 'NEAR', 'STN', 'BARN'].map(isLineEnd)).toEqual([true, true, true, true, true]);
    expect(isLineEnd('FAR')).toBe(false);
  });
});

describe('dropLineEndSpells (CIV-4075)', () => {
  // 10 m/s, then stuck between B and C (180 s at 1500 m), then stuck between C and D (180 s at 2500 m); D is the terminal.
  const path: [number, number][] = [[0, 0], [60, 600], [120, 1200], [180, 1500], [240, 1500], [300, 1500], [360, 1500], [420, 2100],
    [480, 2500], [540, 2500], [600, 2500], [660, 2500], [720, 3300]];
  const projected = path.map(([t, along]) => ({ t, along, perpM: 5 }) as Projected);
  const stretch = { fromStopId: 'A', toStopId: 'D', directionId: 0, metres: 3000 };
  const [built] = speedTraversals(projected, pattern, [stretch], '2026-11-18', DEPARTURE_OFFSET_M);

  it('keeps each spell with its bracketing stops until the line ends are known', () => {
    expect(built.stuckSec).toBeUndefined();
    expect(built.stuckSpells?.map(s => [s.beforeStopId, s.afterStopId, s.end - s.start])).toEqual([['B', 'C', 180], ['C', 'D', 180]]);
  });
  it('drops a spell next to a terminal stop after the loop and counts the rest', () => {
    const [t] = dropLineEndSpells([built], id => id === 'D');
    expect(t.stuckSec).toBe(180);
    expect(t).not.toHaveProperty('stuckSpells');
    expect(dropLineEndSpells([built], () => false)[0].stuckSec).toBe(360);
  });
  it('passes traversals without stuck time through unchanged', () => {
    const plain: SpeedTraversal = { key: 'k', departT: 0, sec: 60, date: '2026-11-18' };
    expect(dropLineEndSpells([plain], () => true)).toEqual([plain]);
  });
});

describe('stuck summary (CIV-4075)', () => {
  it('leaves weekends out by default', () => {
    // 2026-11-16..20 and 23..24 are weekdays; 2026-11-21 is a Saturday. Hour 17 is the PM peak.
    const hourOf = (t: number) => Math.floor(t / 3600) % 24;
    const days = ['16', '17', '18', '19', '20', '23', '24'].map(d => `2026-11-${d}`);
    const perDay = Math.ceil(SPEED_MINIMUMS.trips / days.length);
    const mk = (date: string, stuckSec: number, i: number): SpeedTraversal => ({ key: '0|A|D', departT: 17 * 3600 + i, sec: 300, date, stuckSec });
    const weekday = days.flatMap(d => Array.from({ length: perDay }, (_, i) => mk(d, 0, i)));
    const weekend = Array.from({ length: SPEED_MINIMUMS.tripsPerSlot }, (_, i) => mk('2026-11-21', 600, i));
    expect(STUCK_TIME.weekends).toBe(false);
    const [s] = summarizeSpeed([{ fromStopId: 'A', toStopId: 'D', directionId: 0, metres: 3000 }], [...weekday, ...weekend], hourOf);
    expect(s.stuck?.pmPeak).toEqual({ minPerTrip: 0, share: 0, trips: weekday.length });
  });
});
