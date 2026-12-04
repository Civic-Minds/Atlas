import { describe, expect, it } from 'vitest';
import { getTierColor, headwayToTierColor, getHeadwayTiers, type ColorVisionMode } from '../../../shared/colors';
import { PUBLIC_TIER_MAXES } from '../../../shared/config';
import { FALLBACK_GREY } from '../../../shared/rules/colours';

// CIV-3637 (CIV-3534 1C): colors.ts reads its tier through publicTierIndex. The palette loops it replaced, kept here as
// the reference, must give the same colour for every kind of input in both colour modes.
function oldGetTierColor(tier: string | null, mode: ColorVisionMode): string {
  const tiers = getHeadwayTiers(mode);
  if (!tier || tier === 'span' || tier === 'infrequent') return tiers[tiers.length - 1].color;
  const t = parseInt(tier);
  for (const { max, color } of tiers) if (t <= max) return color;
  return FALLBACK_GREY;
}
function oldHeadwayToTierColor(h: number | null | undefined, mode: ColorVisionMode): string {
  const tiers = getHeadwayTiers(mode);
  if (h == null) return oldGetTierColor(null, mode);
  for (const { max, color } of tiers) if (h <= max) return color;
  return oldGetTierColor('infrequent', mode);
}

const edges = PUBLIC_TIER_MAXES.flatMap(max => [max, max + 1, max - 0.5, max + 0.5]);
const numbers = [0, -1, 0.4, 1, 5, 8, 9.99, 10.01, 59.9, 61, 120, 1e9, Infinity, -Infinity, NaN, ...edges];
const strings: Array<string | null> = [null, '', 'span', 'infrequent', 'abc', 'NaN', 'Infinity', '0', '-5', '7.5', '10.9', ' 15', '20min', ...numbers.map(String)];

describe('colors.ts tier lookups match the palette loops they replaced (CIV-3637)', () => {
  for (const mode of ['default', 'friendly'] as const) {
    it(`getTierColor, ${mode}`, () => {
      for (const t of strings) expect(getTierColor(t, mode), JSON.stringify(t)).toBe(oldGetTierColor(t, mode));
    });
    it(`headwayToTierColor, ${mode}`, () => {
      for (const h of [null, undefined, ...numbers]) expect(headwayToTierColor(h, mode), String(h)).toBe(oldHeadwayToTierColor(h, mode));
    });
  }
  it('keeps the fallback grey for an unreadable tier', () => {
    expect(getTierColor('abc')).toBe(FALLBACK_GREY);
    expect(getTierColor('NaN', 'friendly')).toBe(FALLBACK_GREY);
  });
});
