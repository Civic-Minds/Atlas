import { describe, expect, it } from 'vitest';
import { createMetricHeadsign } from '../originRows.js';

describe('createMetricHeadsign', () => {
  const { metricHeadsign, featureMetricHeadsign } = createMetricHeadsign({
    railRouteIds: new Set(['R']),
    originOwnTripDirections: new Set(['B::1']),
  });
  it('adds the origin on rail routes and named bus directions only', () => {
    expect(metricHeadsign('R', 'Harlem', 'from Ashland', 0)).toBe('Harlem from Ashland');
    expect(metricHeadsign('B', 'North', 'from Ashland', '0')).toBe('North');
    expect(metricHeadsign('B', 'North', 'from Ashland', '1')).toBe('North from Ashland');
  });
  it('leaves a headsign alone without an origin variant', () => {
    expect(metricHeadsign('R', 'Harlem', null)).toBe('Harlem');
    expect(metricHeadsign('R', null, 'x')).toBeNull();
  });
  it('reads a feature the same way', () => {
    const properties = { routeId: 'R', headsign: 'Harlem', routeVariant: null, directionId: 0 };
    expect(featureMetricHeadsign({ properties } as never)).toBe('Harlem');
  });
});
