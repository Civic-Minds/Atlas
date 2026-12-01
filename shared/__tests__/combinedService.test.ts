import { describe, expect, it } from 'vitest';
import { departureMerge, collapseBunched, combinedPerMinute, combinedWait, pooledReading, averageRiderWait, gapFitsMean, gapFitsValue, pooledListIsEven, type WindowReaders } from '../combinedService';

const every = (from: number, to: number, step: number) => { const out: number[] = []; for (let t = from; t <= to; t += step) out.push(t); return out; };

describe('combinedWait: adding published frequencies', () => {
  it('two every-30 branches are every 15; an every-20 and an every-60 are every 15', () => {
    expect(combinedWait([30, 30])).toBe(15);
    expect(combinedWait([20, 60])).toBe(15);
  });
  it('never under 1, null for no service', () => {
    expect(combinedWait([1, 1, 1])).toBe(1);
    expect(combinedWait([])).toBeNull();
  });
  it('combinedPerMinute is the unrounded sum the hour chart stacks', () => {
    expect(combinedPerMinute([30, 60])).toBeCloseTo(0.05);
  });
});

describe('bunched departures', () => {
  it('a departure a minute or less after the last kept one is the same bus', () => {
    expect(collapseBunched([600, 600, 601, 602, 610])).toEqual([600, 602, 610]);
  });
  it('departureMerge says how trips become departures inside [start, end), and the counts add up (#2026)', () => {
    // 600 and 601 fold, 620 twice is one, 640/641/642 keep 640 and 642 (642 is two after the kept 640), 700 is outside.
    const m = departureMerge([600, 601, 620, 620, 640, 641, 642, 700], 600, 700);
    expect(m).toEqual({ trips: 7, sameMinute: 1, withinAMinute: 2, departures: 4 });
    expect(m.trips - m.sameMinute - m.withinAMinute).toBe(m.departures);
    expect(m.departures).toBe(collapseBunched([600, 601, 620, 620, 640, 641, 642]).length);
  });
});

describe('pooledReading', () => {
  // Plain readers: every departure in [start, end], typical gap = median gap.
  const plain: WindowReaders = {
    inWindow: (times, start, end) => [...new Set(times)].filter(t => t >= start && t <= end).sort((a, b) => a - b),
    typical: list => { const g = list.slice(1).map((t, i) => t - list[i]).sort((a, b) => a - b); return g.length ? g[g.length >> 1] : null; },
  };
  it('two every-30 patterns 15 apart read every 15', () => {
    expect(pooledReading(plain, [...every(540, 900, 30), ...every(555, 900, 30)], 540, 900).value).toBe(15);
  });
  it('two every-30 patterns 3 apart are refused and give their longest wait (#813, CIV-1072)', () => {
    const r = pooledReading(plain, [...every(540, 900, 30), ...every(543, 900, 30)], 540, 900);
    expect(r.value).toBeNull();
    expect(r.worstWait).toBe(27);
  });
  it('two every-30 patterns a minute apart are one bus every 30', () => {
    expect(pooledReading(plain, [...every(540, 900, 30), ...every(541, 900, 30)], 540, 900).value).toBe(30);
  });
});

describe('evenness test compares unrounded numbers (#1608, CIV-3057)', () => {
  it('the mean clause no longer rounds the mean up before adding the grace', () => {
    // Mean 4.5: the old Math.round(4.5) + 5 = 10 let a 10-minute gap through; unrounded, 4.5 + 5 = 9.5 does not.
    expect(gapFitsMean(10, 4.5)).toBe(false);
    expect(gapFitsMean(9.5, 4.5)).toBe(true);
  });
  it('the value clause takes its ratio from the unrounded value', () => {
    // Shown as 20 but really 19.6: 1.6 × 19.6 = 31.36, so a 32-minute gap is out; 1.6 × 20 would let it in.
    expect(gapFitsValue(32, 20, 19.6)).toBe(false);
    expect(gapFitsValue(31, 20, 19.6)).toBe(true);
  });
  it('without an unrounded value, the shown value is used', () => {
    expect(gapFitsValue(32, 20)).toBe(true);
    expect(pooledListIsEven(32, 20, 20)).toBe(true);
    expect(pooledListIsEven(32, 20, 20, 19.6)).toBe(false);
  });
});

describe('averageRiderWait: a random rider\'s average wait, as an even headway', () => {
  it('an even every-15 reads 15', () => {
    expect(averageRiderWait(every(540, 900, 15), 540, 900)).toBeCloseTo(15);
  });
  it('two every-30 patterns 3 apart read about 25, not 15', () => {
    // Gaps 3 and 27: the average wait is (3² + 27²) / (2 × 30) = 12.3 minutes, an even 24.6.
    expect(averageRiderWait([...every(540, 900, 30), ...every(543, 900, 30)], 540, 900)).toBeCloseTo(24.6, 0);
  });
  it('a bus a minute after another is the same bus', () => {
    expect(averageRiderWait([...every(540, 900, 30), ...every(541, 900, 30)], 540, 900)).toBeCloseTo(30, 0);
  });
  it('no value under 3 departures, or where service stops long before the period ends', () => {
    expect(averageRiderWait([540, 570], 540, 900)).toBeNull();
    expect(averageRiderWait([540, 550, 560, 570], 540, 900)).toBeNull();
  });
});
