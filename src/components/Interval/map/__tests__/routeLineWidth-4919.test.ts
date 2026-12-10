import { describe, it, expect } from 'vitest';
import { ROUTE_LINE_WIDTH_STOPS, OVERVIEW_ROUTE_WIDTH_BY_ZOOM } from '../routeStyle';
import { ROUTE_DETAIL_MIN_ZOOM } from '../useOverviewHandoff';

describe('route line width (CIV-4919)', () => {
  it('a line keeps its width through the overview-to-detail swap', () => {
    const overviewStops = OVERVIEW_ROUTE_WIDTH_BY_ZOOM.slice(3);
    expect(overviewStops.at(-2)).toBe(ROUTE_DETAIL_MIN_ZOOM);
    expect(ROUTE_LINE_WIDTH_STOPS[0]).toBe(ROUTE_DETAIL_MIN_ZOOM);
    expect(overviewStops.at(-1)).toBe(ROUTE_LINE_WIDTH_STOPS[1]);
  });

  it('pins the detailed widths from zoom 11 up, unchanged by today\'s merges (Ryan: "theyre too thin")', () => {
    expect(ROUTE_LINE_WIDTH_STOPS.slice(2)).toEqual([11, 2, 14, 2.5, 17, 3.5]);
  });
});
