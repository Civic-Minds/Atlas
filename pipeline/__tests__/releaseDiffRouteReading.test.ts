import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { summarizeArtifact } from '../releaseDiff.js';
import { PERIOD_KEYS } from '../../shared/config.js';
import { routeFilterHeadway } from '../../shared/routeHeadwayFilter.js';
import { routeReading } from '../../src/utils/routeReading.js';
import type { ShapeProperties } from '../../src/hooks/useIntervalStats.js';

// CIV-3944: the gate's per-period route figure is the route's own reading (routeReading), as the MCP and map read it;
// its whole-day figure stays the largest over rows, because routeReading has none for some routes.
const FIXTURES = ['actransit-40-weekday', 'actransit-60-weekday', 'brampton-1-weekday', 'brampton-50-weekday'];

describe('release gate route figures (CIV-3944)', () => {
  for (const name of FIXTURES) {
    it(`${name}: periods read through routeReading, all-day keeps the largest over rows`, () => {
      const file = JSON.parse(readFileSync(resolve(__dirname, '../../src/utils/__tests__/fixtures', `${name}.json`), 'utf8'));
      const rows = (file.features as Array<{ properties: Record<string, unknown> }>).map(f => ({ ...f.properties, day: 'Weekday' }));
      const routeId = String(rows[0].routeId);
      const artifact = JSON.stringify({
        type: 'FeatureCollection',
        features: rows.map(p => ({ type: 'Feature', properties: p, geometry: { type: 'LineString', coordinates: [[0, 0], [0.01, 0.01]] } })),
      });
      const figures = summarizeArtifact(artifact, null).filterHeadways ?? {};
      let compared = 0;
      for (const period of PERIOD_KEYS) {
        const expected = routeReading(rows as unknown as ShapeProperties[], period).filter.wait;
        expect(figures[`Weekday|${period}|${routeId}`] ?? null).toBe(expected);
        if (expected != null) compared++;
      }
      expect(compared).toBeGreaterThan(0);
      const allDay = rows.map(p => routeFilterHeadway(p, 'all')).filter((v): v is number => v != null);
      expect(figures[`Weekday|all|${routeId}`] ?? null).toBe(allDay.length ? Math.max(...allDay) : null);
    });
  }
});
