import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import type * as maplibregl from 'maplibre-gl';
import { addMapLayers, LIVE_CONTEXT_LAYER_IDS } from '../mapLayers';
import { RESEARCH_OVERLAY_LAYERS, ROUTE_LAYER_IDS, ROUTE_LINE_LAYER_FADE } from '../routeStyle';

/**
 * CIV-3837 (Ryan, 2026-12-02, after CIV-3824 and CIV-3814 each found a layer that skipped the selected-route fade:
 * "Should that be refactored?"): one function (routeStyle's selectedRouteFade) gives every route line layer its fade,
 * and this guard lists every line layer the map draws, from the layer definitions themselves, so a new one can't skip it.
 */
const ROOT = join(import.meta.dirname, '..', '..', '..', '..', '..');
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8');

/** The line layers addMapLayers adds, from a stand-in map that records them. */
function lineLayerIds(): string[] {
  const layers: { id: string; type: string }[] = [];
  const map = new Proxy({}, {
    get: (_t, name) => name === 'addLayer' ? (layer: { id: string; type: string }) => { layers.push(layer); }
      : name === 'getLayer' ? (id: string) => layers.find(l => l.id === id)
      : () => undefined,
  }) as unknown as maplibregl.Map;
  addMapLayers(map, { lightMode: true, colorMode: 'default', highlightRoutes: [] });
  return layers.filter(l => l.type === 'line').map(l => l.id);
}

const fadeLayers = Object.entries(ROUTE_LINE_LAYER_FADE).filter(([, kind]) => kind === 'selected-route-fade').map(([id]) => id);

describe('every route line layer takes the one selected-route fade (CIV-3837)', () => {
  it('lists every line layer the map draws, and nothing it no longer draws', () => {
    const ids = lineLayerIds();
    expect(ids.length).toBeGreaterThan(10);
    expect(ids.filter(id => !(id in ROUTE_LINE_LAYER_FADE)), 'line layers missing from ROUTE_LINE_LAYER_FADE').toEqual([]);
    expect(Object.keys(ROUTE_LINE_LAYER_FADE).filter(id => !ids.includes(id)), 'listed layers the map no longer draws').toEqual([]);
  });

  it('paints every fading layer from selectedRouteFade', () => {
    // Each painter is built on selectedRouteFade in routeStyle.ts, and covers exactly these layers.
    const painted = new Set<string>([...ROUTE_LAYER_IDS, ...LIVE_CONTEXT_LAYER_IDS, ...RESEARCH_OVERLAY_LAYERS.map(l => l.id), 'history-routes-layer']);
    expect([...painted].sort()).toEqual([...fadeLayers].sort());
    const style = read('src/components/Interval/map/routeStyle.ts');
    for (const painter of ['setRouteLayerFade', 'liveContextPaint', 'researchOverlayPaint']) {
      const body = style.slice(style.indexOf(`export function ${painter}(`));
      expect(body.slice(0, body.indexOf('\n}\n')), `${painter} uses selectedRouteFade`).toContain('selectedRouteFade(');
    }
    const styling = read('src/components/Interval/map/useRouteStyling.ts');
    for (const painter of ['setRouteLayerFade(', 'liveContextPaint(', 'researchOverlayPaint(']) expect(styling).toContain(painter);
    // History's routes drawn on their own shape.
    expect(styling).toMatch(/= selectedRouteFade\(ownShapeMatch\);\s*map\.setPaintProperty\('history-routes-layer', 'line-opacity', ownShapeFade\.opacity[^;]*;\s*map\.setPaintProperty\('history-routes-layer', 'line-width', ownShapeFade\.width/);
  });

  it('builds the fade nowhere else: its parts are used only inside routeStyle.ts', () => {
    const walk = (dir: string): string[] => readdirSync(dir).flatMap(n => {
      const p = join(dir, n);
      if (statSync(p).isDirectory()) return n === '__tests__' || n === 'node_modules' ? [] : walk(p);
      return /\.tsx?$/.test(n) ? [relative(ROOT, p)] : [];
    });
    const ALLOWED: Record<string, string> = {
      'src/components/Interval/map/routeStyle.ts': 'selectedRouteFade itself',
      'src/utils/colors.ts': "defines the main route layers' zoom-gated opacity",
    };
    const offenders = [...walk(join(ROOT, 'src')), ...walk(join(ROOT, 'shared'))]
      .filter(f => !(f in ALLOWED) && /\b(buildFocusedRouteLineOpacityExpression|focusedRouteLineWidth)\b/.test(read(f)));
    expect(offenders).toEqual([]);
  });
});
