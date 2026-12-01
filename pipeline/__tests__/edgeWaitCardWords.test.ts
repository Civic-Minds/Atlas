/**
 * CIV-3694 (Strategy, 2026-12-01): a card row says when its service stops (or starts) whenever the wait after its last bus
 * (or before its first) fails the grade the row shows, as the filter's CIV-238 edge-wait mask reads it, not only when that
 * wait is the row's value. OC Transpo 1 to Blair, weekday late, is the case: every 8 to midnight, every 15 after, last bus
 * about 1:22 AM; the stretch value reads 15 (a true end of service is left out of it) while the mask fails 15, 20 and 30.
 */
import { describe, expect, it } from 'vitest';
import { stretchMetaPeriods, type Stretch } from '../tripSets';
import { edgeWaitFailMask } from '../edgeWaits';

const hm = (h: number, m: number) => h * 60 + m;
const every = (from: number, to: number, step: number) => { const out: number[] = []; for (let t = from; t <= to; t += step) out.push(t); return out; };
const stretch = (times: number[]) => ({ kind: 'main', stops: ['a'], refStop: 'a', lengthKm: 8, times, nightTimes: [], tripCount: times.length }) as Stretch;
const LATE = [hm(23, 0), hm(26, 0)] as const;

describe('card edge words follow the edge-wait rule (CIV-3694)', () => {
  it('OC Transpo 1-like late: service stops at 1:22 AM, so the late row says until when', () => {
    const times = [...every(hm(6, 0), hm(23, 52), 8), ...every(hm(24, 7), hm(25, 22), 15)];
    expect(edgeWaitFailMask(times, ...LATE) & 0b10).not.toBe(0); // fails every 15 with its end wait counted
    const late = stretchMetaPeriods(stretch(times)).edge?.late;
    expect(late?.until).toBe(hm(25, 22));
  });

  it('service that runs on through the period keeps the plain reading', () => {
    const times = [...every(hm(6, 0), hm(23, 52), 8), ...every(hm(24, 7), hm(27, 7), 15)];
    expect(stretchMetaPeriods(stretch(times)).edge?.late).toBeUndefined();
  });

  it('an end wait inside the true-edge allowance keeps the plain reading', () => {
    // Every 15 to 1:52 AM: the last wait (8 min) is under the grade, so nothing fails and the card adds no words.
    const times = [...every(hm(6, 0), hm(23, 45), 15), ...every(hm(24, 0), hm(25, 52), 15)];
    expect(edgeWaitFailMask(times, ...LATE)).toBe(0);
    expect(stretchMetaPeriods(stretch(times)).edge?.late).toBeUndefined();
  });
});
