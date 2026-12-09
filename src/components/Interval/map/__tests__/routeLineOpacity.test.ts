import { describe, expect, it } from 'vitest';
import { OVERVIEW_ROUTE_OPACITY_BY_ZOOM, ROUTE_LINE_OPACITY_BY_ZOOM } from '../routeStyle';

// CIV-4757: the route layers' opacity comes from one shared source, and draws exactly as the hand-typed stops did.
describe('route line opacity by zoom', () => {
  it('keeps the values the layers had', () => {
    expect(ROUTE_LINE_OPACITY_BY_ZOOM).toEqual(['interpolate', ['linear'], ['zoom'], 8, 0.7, 11, 0.8, 14, 0.9]);
    expect(OVERVIEW_ROUTE_OPACITY_BY_ZOOM).toEqual(['interpolate', ['linear'], ['zoom'], 0, 0.65, 7, 0.8]);
  });
});
