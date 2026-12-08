/**
 * CIV-4446: a trip's km, measured on its shape's geometry between its first and last stop (Strategy's review, 2026-12-07):
 * each stop is placed on the shape in order, never stepping back, so a loop that ends where it starts reads its whole
 * length. shape_dist_traveled is not read (its units differ by feed). Null where the trip has no usable shape or stops.
 */
import { buildShape, projectOntoShape, type Shape } from '../shared/shapeProjection.js';

export function kmAlongShape(shape: Shape, stops: ReadonlyArray<{ lat: number; lon: number }>): number | null {
  if (shape.pts.length < 2 || stops.length < 2) return null;
  let first: number | null = null, along = 0;
  for (const s of stops) {
    const p = projectOntoShape(shape, s.lat, s.lon, along);
    if (!p) return null;
    if (first == null) first = p.along;
    along = p.along;
  }
  return Math.round((along - first!) / 100) / 10;
}

/** A shape from processing's points ([lat, lon], parseGtfs), in the [lon, lat] order buildShape takes. */
export const shapeFromLatLon = (points: ReadonlyArray<[number, number]>): Shape => buildShape(points.map(([lat, lon]) => [lon, lat]));
