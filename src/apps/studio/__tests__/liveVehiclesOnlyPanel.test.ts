import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * CIV-3188 (Ryan, 2026-11-29: "Why is this panel so barren right now", "Shouldn't it be showing the destinations and ranges
 * too?", "We don't have a panel that shows only this info is my point"): Studio Live for a vehicles-only city (YRT, Halifax,
 * Edmonton, Muni, Burlington) draws the Live route card's own rows, each destination with its live vehicles and live ranges,
 * on the city's panel and on a route's panel. It never goes back to a panel of its own (the bare "In service now" box).
 */
const ROOT = join(import.meta.dirname, '..', '..', '..', '..');
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');
const panel = read('src/apps/studio/LiveVehiclesOnly.tsx');
const card = read('src/apps/studio/RouteRightNow.tsx');

describe('Studio Live vehicles-only panel shows destinations and live ranges (CIV-3188)', () => {
  it('draws the Live route card rows on the city panel and the route panel', () => {
    expect(panel.match(/<RouteRightNow\b/g)?.length ?? 0).toBeGreaterThanOrEqual(2);
  });
  it('keeps no vehicle-count-only layout', () => {
    expect(panel).not.toMatch(/FleetNowTable|fleetNetworkTitle|<Widget\b/);
  });
  it('the route card rows carry each destination with its live vehicles and live ranges', () => {
    expect(card).toMatch(/<RouteCardRows\b[^>]*\browLive=\{rowLive\}/);
    expect(card).toMatch(/subLabel: directionSummary\(/);
    expect(card).toMatch(/\bgap\b[^\n]*\}/);
    expect(card).toMatch(/onDestinationGaps=/);
  });
});
