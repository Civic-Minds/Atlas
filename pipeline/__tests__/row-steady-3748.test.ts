import { describe, expect, it } from 'vitest';
import { rowSteadyByPeriod, tripsFormSchedule } from '../stretchPeriods';

// CIV-3748 (shadow): a row's own trips judged by the stretch selector's own tests.
const every = (start: number, end: number, step: number) => Array.from({ length: Math.floor((end - start) / step) + 1 }, (_, i) => start + i * step);
const row = (starts: number[], freq: string[] = []) => {
  const ids = starts.map((_, i) => `t${i}`);
  return { ids, span: (id: string) => { const t = starts[ids.indexOf(id)]; return t == null ? undefined : [t, t + 30] as [number, number]; }, frequencyTrip: (id: string) => freq.includes(id) };
};

describe('tripsFormSchedule (the selector pattern rule)', () => {
  it('needs three trips that are not all within 90 minutes', () => {
    expect(tripsFormSchedule([600, 660])).toBe(false);
    expect(tripsFormSchedule([600, 630, 660, 690])).toBe(false);
    expect(tripsFormSchedule([600, 660, 720])).toBe(true);
  });

  it('a block inside one peak needs four trips (TransLink 044 Dundarave Express: 15:06, 16:03, 17:07)', () => {
    expect(tripsFormSchedule([15 * 60 + 6, 16 * 60 + 3, 17 * 60 + 7])).toBe(false);
    expect(tripsFormSchedule([15 * 60 + 6, 16 * 60 + 3, 17 * 60 + 7, 18 * 60])).toBe(true);
  });
});

describe('rowSteadyByPeriod (CIV-3748)', () => {
  it('a row every 10 all day is steady in the daytime periods', () => {
    const r = rowSteadyByPeriod(row(every(6 * 60, 22 * 60 + 50, 10)))!;
    expect(r.amPeak).toBe(true);
    expect(r.midday).toBe(true);
    expect(r.pmPeak).toBe(true);
    expect(r.overnight).toBeUndefined();
  });

  it('a row that runs only until 11:00 is not steady at midday (none after the midpoint)', () => {
    expect(rowSteadyByPeriod(row(every(6 * 60, 11 * 60, 10)))!.midday).toBe(false);
  });

  it('a row the pattern rule rejects is steady nowhere, whatever its gaps', () => {
    const r = rowSteadyByPeriod(row([15 * 60 + 6, 16 * 60 + 3, 17 * 60 + 7]))!;
    expect(Object.values(r).every(v => v === false)).toBe(true);
  });

  it('no figure for an unknown row, one with no trips, or one with a frequencies trip', () => {
    expect(rowSteadyByPeriod(null)).toBeNull();
    expect(rowSteadyByPeriod(row([]))).toBeNull();
    expect(rowSteadyByPeriod(row(every(6 * 60, 22 * 60, 10), ['t3']))).toBeNull();
  });
});
