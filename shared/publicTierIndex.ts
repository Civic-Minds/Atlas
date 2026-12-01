import { PUBLIC_TIER_MAXES } from './rules/frequency.js';

/**
 * CIV-3617 (CIV-3534 1C): a headway's public tier as an index into PUBLIC_TIER_MAXES, fastest first (5 and 8 count as
 * 10); past the last public tier is one more (PUBLIC_TIER_MAXES.length, the infrequent step). The one copy for the
 * pipeline's pieces and the map's frequency segments, which each had their own.
 */
export function publicTierIndex(headway: number): number {
  const i = PUBLIC_TIER_MAXES.findIndex(max => headway <= max);
  return i < 0 ? PUBLIC_TIER_MAXES.length : i;
}
