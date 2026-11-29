import { describe, expect, it } from 'vitest';
import { lineEndPoints, nearestPointKm, placePoints, thinPlacePoints } from './agencyPlace';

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

  it('keeps one point per grid cell', () => {
    expect(thinPlacePoints([[43.651, -79.401], [43.652, -79.402], [43.9, -79.4]])).toEqual([[43.651, -79.401], [43.9, -79.4]]);
  });

  it('measures to the nearest point', () => {
    expect(nearestPointKm([41.03, -73.76], [[41.73, -73.94], [41.031, -73.77]])).toBeLessThan(1);
    expect(nearestPointKm([41.03, -73.76], [])).toBeNull();
  });
});
