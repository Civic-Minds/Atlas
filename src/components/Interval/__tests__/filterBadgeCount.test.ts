import { describe, expect, it } from 'vitest';
import { DEFAULT_MAX_HEADWAY } from '../../../../shared/rules/limits';
import { filterBadgeCount } from '../FilterPanel';

// #2099 (CIV-3795): the phone Filters badge showed "1" with every filter at its default, counting the Time period.
describe('the phone Filters badge', () => {
  it('shows nothing with every filter at its default (Day and Time always have a value, so they never count)', () => {
    expect(filterBadgeCount(DEFAULT_MAX_HEADWAY, new Set(), false)).toBe(0);
    expect(filterBadgeCount(undefined, undefined, false)).toBe(0);
  });
  it('counts each changed filter once', () => {
    expect(filterBadgeCount(15, new Set(['bus']), true)).toBe(3);
    expect(filterBadgeCount(15, undefined, false)).toBe(1);
  });
});
