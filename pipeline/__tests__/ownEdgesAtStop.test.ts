import { describe, expect, it } from 'vitest';
import { ownEdgesAtStop } from '../stretchPeriods';

// CIV-3745 (#2078): a row's own late start or early end at its measuring stop, by rowPeriodEdge's rule.
const every = (from: number, to: number, step: number) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

describe('ownEdgesAtStop (CIV-3745)', () => {
  it('no edge where every bus passes through the period (KCM 7 toward Downtown at Andover, PM peak: every 8)', () => {
    expect(ownEdgesAtStop(every(900, 1140, 8)).pmPeak).toBeUndefined();
  });
  it('an early end where the row\'s own trips stop inside the period at that stop', () => {
    // every 10 from 3 PM to 4:30 PM, then nothing to 7 PM
    expect(ownEdgesAtStop(every(900, 990, 10)).pmPeak).toEqual({ until: 990, every: 10 });
  });
  it('a late start reads its first departure (the #934 shape: every 5 from 6:45 AM)', () => {
    expect(ownEdgesAtStop(every(405, 540, 5)).amPeak).toEqual({ from: 405, every: 5 });
  });
  it('duplicate and unsorted departures read the same as sorted unique ones', () => {
    const t = every(405, 540, 5);
    expect(ownEdgesAtStop([...t, ...t].reverse())).toEqual(ownEdgesAtStop(t));
  });
  it('no Overnight entry and nothing for an empty list', () => {
    expect(ownEdgesAtStop(every(120, 360, 30)).overnight).toBeUndefined();
    expect(ownEdgesAtStop([])).toEqual({});
  });
});
