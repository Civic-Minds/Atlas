import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fixStopCoordinates, type StopCoordinateFix } from '../stop-coordinate-fixes.js';
import type { GtfsData } from '../../../types/gtfs.js';

const stop = (stop_id: string, stop_lat: string, stop_lon: string) => ({ stop_id, stop_name: stop_id, stop_lat, stop_lon });

// Brownsville Metro's TL-822 as its feed publishes it (#2056), beside a neighbouring downtown stop.
const feed = (lon = '97.4929880000'): GtfsData => ({
  stops: [stop('TL-821', '25.9105000000', '-97.4950000000'), stop('TL-822', '25.9120150000', lon)],
} as unknown as GtfsData);
const brownsville = JSON.parse(readFileSync(new URL('../../../config/agencies/brownsville.json', import.meta.url), 'utf8')) as { stopCoordinateFixes: StopCoordinateFix[] };

describe('hand-checked stop position fixes (CIV-3660)', () => {
  it("puts Brownsville's TL-822 back in downtown Brownsville and leaves every other stop as published", () => {
    const { gtfs, fixed, stale } = fixStopCoordinates(feed(), brownsville.stopCoordinateFixes);
    expect(fixed).toBe(1);
    expect(stale).toEqual([]);
    expect(gtfs.stops.map(s => [s.stop_id, s.stop_lat, s.stop_lon])).toEqual([
      ['TL-821', '25.9105000000', '-97.4950000000'],
      ['TL-822', '25.9120150000', '-97.4929880000'],
    ]);
  });

  it('only flips the sign: the fixed stop keeps the published digits', () => {
    for (const f of brownsville.stopCoordinateFixes) {
      expect(f.toLat).toBe(f.fromLat);
      expect(f.toLon).toBe(`-${f.fromLon}`);
    }
  });

  it('leaves a feed that fixed the stop itself as published, and reports the entry as stale', () => {
    const { gtfs, fixed, stale } = fixStopCoordinates(feed('-97.4929880000'), brownsville.stopCoordinateFixes);
    expect(fixed).toBe(0);
    expect(stale).toEqual(brownsville.stopCoordinateFixes);
    expect(gtfs.stops[1].stop_lon).toBe('-97.4929880000');
  });
});

// #2130: 511's LAVTA feed of 2026-11-25 moved two stops about 35 km into the hills south-east of Livermore. The fix puts
// them back where LAVTA's own 2026-09-22 feed had them, beside their stops across the street.
const lavta = JSON.parse(readFileSync(new URL('../../../config/agencies/lavta.json', import.meta.url), 'utf8')) as { bbox: [number, number, number, number]; stopCoordinateFixes: StopCoordinateFix[] };
describe("LAVTA's two stops in the hills (#2130)", () => {
  const lavtaFeed = (): GtfsData => ({
    stops: [
      stop('882365', '37.4205', '-121.56167'), stop('882224', '37.701602', '-121.937975'),
      stop('881518', '37.42223', '-121.44199'), stop('881517', '37.70777', '-121.735897'),
    ],
  } as unknown as GtfsData);
  it('puts both back in the Tri-Valley, inside the agency map box', () => {
    const { gtfs, fixed, stale } = fixStopCoordinates(lavtaFeed(), lavta.stopCoordinateFixes);
    expect(fixed).toBe(2);
    expect(stale).toEqual([]);
    const [s, w, n, e] = lavta.bbox;
    for (const st of gtfs.stops) {
      expect(Number(st.stop_lat)).toBeGreaterThanOrEqual(s);
      expect(Number(st.stop_lat)).toBeLessThanOrEqual(n);
      expect(Number(st.stop_lon)).toBeGreaterThanOrEqual(w);
      expect(Number(st.stop_lon)).toBeLessThanOrEqual(e);
    }
  });
  it('puts each within 300 m of its stop across the street', () => {
    const { gtfs } = fixStopCoordinates(lavtaFeed(), lavta.stopCoordinateFixes);
    const at = (id: string) => gtfs.stops.find(x => x.stop_id === id)!;
    const metres = (a: { stop_lat: string; stop_lon: string }, b: { stop_lat: string; stop_lon: string }) => {
      const dy = (Number(a.stop_lat) - Number(b.stop_lat)) * 111_320;
      const dx = (Number(a.stop_lon) - Number(b.stop_lon)) * 111_320 * Math.cos(Number(a.stop_lat) * Math.PI / 180);
      return Math.hypot(dx, dy);
    };
    expect(metres(at('882365'), at('882224'))).toBeLessThan(300);
    expect(metres(at('881518'), at('881517'))).toBeLessThan(300);
  });
});
