import { describe, expect, it } from 'vitest';
import { lineEndPoints, nearestPointKm, placePoints, stopPointsOf, thinPlacePoints } from './agencyPlace';

describe('agency place points (CIV-3289)', () => {
  it('takes stops and each line\'s two ends, [lat, lon]', () => {
    const lines = [
      { geometry: { type: 'LineString', coordinates: [[-79.38, 43.64], [-79.0, 44.0], [-79.46, 46.31]] } },
      { geometry: { type: 'MultiLineString', coordinates: [[[-80.64, 51.27], [-80.7, 50.0]], [[-80.8, 49.5], [-81.02, 49.06]]] } },
      { geometry: { type: 'Point', coordinates: [0, 0] } },
    ];
    expect(lineEndPoints(lines)).toEqual([[43.64, -79.38], [46.31, -79.46], [51.27, -80.64], [49.06, -81.02]]);
    expect(placePoints([[43.65, -79.4]], lines)).toHaveLength(5);
  });

  it("#2062: reads the route file's stop points, which the stops file can leave out (Ontario Northland's Winnipeg stop)", () => {
    const features = [
      { geometry: { type: 'LineString', coordinates: [[-79.38, 43.64], [-96.46, 49.9]] }, properties: { routeId: '403' } },
      // A line drawn as a point (no shape): not a stop, left to the line checks.
      { geometry: { type: 'Point', coordinates: [-81.33, 48.47] }, properties: { routeId: '403', noRouteShape: true } },
      { geometry: { type: 'Point', coordinates: [-97.154, 49.889] }, properties: { stopId: 'WPG', stopName: 'WINNIPEG' } },
      { geometry: { type: 'Point', coordinates: [-87.96, 49.601] }, properties: { stopId: '465', stopName: 'BEARDMORE' } },
    ];
    expect(stopPointsOf(features)).toEqual([[49.889, -97.154], [49.601, -87.96]]);
    // The stops file's one stop, the two stop points and the line's two ends.
    expect(placePoints([[43.65, -79.4]], features)).toEqual([[43.65, -79.4], [49.889, -97.154], [49.601, -87.96], [43.64, -79.38], [49.9, -96.46]]);
  });

  it('keeps one point per grid cell', () => {
    expect(thinPlacePoints([[43.651, -79.401], [43.652, -79.402], [43.9, -79.4]])).toEqual([[43.651, -79.401], [43.9, -79.4]]);
  });

  it('measures to the nearest point', () => {
    expect(nearestPointKm([41.03, -73.76], [[41.73, -73.94], [41.031, -73.77]])).toBeLessThan(1);
    expect(nearestPointKm([41.03, -73.76], [])).toBeNull();
  });
});
