import { describe, expect, it } from 'vitest';
import { readingKeptAt, readingPassesHeadwayFilter } from '../routeHeadwayFilter';
import { edgeWaitBit, PUBLIC_TIER_MAXES } from '../rules/frequency';

// CIV-3695 (#2069): the tier the map's filter keeps a route at, from the same check routes_at_frequency uses.
describe('readingKeptAt', () => {
  const bits = (...grades: number[]) => grades.reduce((b, g) => b | edgeWaitBit(g)!, 0);
  it('is the fastest tier the wait meets when no edge wait breaks it', () => {
    expect(readingKeptAt({ wait: 5, breaks: 0 })).toBe(10);
    expect(readingKeptAt({ wait: 15, breaks: 0 })).toBe(15);
  });
  it('skips the tiers the first or last wait breaks (OC Transpo 1 weekday late: wait 15, breaks 14)', () => {
    expect(bits(15, 20, 30)).toBe(14);
    expect(readingKeptAt({ wait: 15, breaks: 14 })).toBe(60);
  });
  it('is null with no wait or a wait slower than every tier', () => {
    expect(readingKeptAt({ wait: null, breaks: 0 })).toBeNull();
    expect(readingKeptAt({ wait: 75, breaks: 0 })).toBeNull();
  });
  it('agrees with readingPassesHeadwayFilter at every tier', () => {
    for (let wait = 1; wait <= 70; wait++) for (let breaks = 0; breaks < 32; breaks++) {
      const kept = readingKeptAt({ wait, breaks });
      const first = PUBLIC_TIER_MAXES.find(g => readingPassesHeadwayFilter({ wait, breaks }, g)) ?? null;
      expect(kept).toBe(first);
    }
  });
});
