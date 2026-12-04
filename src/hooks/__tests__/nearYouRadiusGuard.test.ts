import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { NEARBY_ROUTES_METERS } from '../../../shared/connections';
import { NO_ROUTES_NEARBY } from '../../../shared/noticeCopy';
import { metresText } from '../../../shared/unitText';

// CIV-4007 (#2167): Near you listed routes within 200 m but its empty message said "No routes within 500 m". One distance for
// both: the stop card's Nearby rule (NEARBY_ROUTES_METERS).
describe('Near you uses one distance for its list and its empty message (CIV-4007)', () => {
  it('the empty message names the distance the list uses', () => {
    expect(NO_ROUTES_NEARBY).toContain(metresText(NEARBY_ROUTES_METERS));
  });
  it('the list keeps routes within that same distance (applyNearbyRoutesRule)', () => {
    const src = readFileSync(`${__dirname}/../../utils/nearbyRoutesRule.ts`, 'utf8');
    expect(src).toMatch(/distanceMeters <= NEARBY_ROUTES_METERS/);
  });
});
