import { describe, expect, it } from 'vitest';
import { searchGroupHeadLabel, SEARCH_GROUP_NAMES } from '../../shared/noticeCopy';

// CIV-3874: every search group's header reads the same way, from one place.
describe('searchGroupHeadLabel', () => {
  it('reads "N of M matches" while part of a group shows, "M matches" once all of it does', () => {
    expect(searchGroupHeadLabel('routes', 143, 10)).toBe('Routes · 10 of 143 matches');
    expect(searchGroupHeadLabel('routes', 143, 143)).toBe('Routes · 143 matches');
    expect(searchGroupHeadLabel('stops', 900, 900)).toBe('Stops · 900 matches');
    expect(searchGroupHeadLabel('stops', 900, 10)).toBe('Stops · 10 of 900 matches');
    expect(searchGroupHeadLabel('agencies', 1)).toBe('Agencies · 1 match');
    expect(searchGroupHeadLabel('areas', 2)).toBe('Areas · 2 matches');
  });

  it('keeps the group names in one place', () => {
    expect(Object.values(SEARCH_GROUP_NAMES)).toEqual(['Areas', 'Agencies', 'Routes', 'Stops']);
  });
});
