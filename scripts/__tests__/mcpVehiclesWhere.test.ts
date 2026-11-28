import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { INSTRUCTIONS, TOOLS } from '../mcp/toolDefs';
import { MCP_DOCS } from '../../shared/mcpDocsCopy';

// CIV-3242 (Ryan, 2026-11-28, picked 1): the MCP says where vehicles are, as the Live map shows them; the old
// "doesn't say where a single vehicle is" wording is gone everywhere the assistant or the docs page reads it.
describe('the MCP says where vehicles are (CIV-3242)', () => {
  afterEach(() => { delete process.env.ATLAS_MCP_NOW_AT; });

  it('no longer tells the assistant or the docs page that Atlas does not say where a vehicle is', () => {
    const said = [INSTRUCTIONS, JSON.stringify(TOOLS), JSON.stringify(MCP_DOCS)].join(' ');
    expect(said).not.toMatch(/single vehicle/i);
    expect(INSTRUCTIONS).toMatch(/route_now: it gives each vehicle's last stop passed and its next stop, as the Live map shows them/);
  });

  it("route_now gives each vehicle's next stop from the Live map's own vehicle reader", async () => {
    const NOW = 1_796_230_800;
    process.env.ATLAS_MCP_NOW_AT = String(NOW);
    const data = await import('../mcp/atlasData');
    const { memoryStore } = await import('../../shared/mcpMemoryStore');
    // The TTC 29's rows under route 511 (a route the TTC's recorder keeps), direction 0's longest pattern laid out
    // north, a stop every 400 m.
    const fx = JSON.parse(readFileSync(join(import.meta.dirname, '../../src/utils/__tests__/fixtures/ttc-29-weekday.json'), 'utf8')) as { features: Array<{ properties: Record<string, unknown> }> };
    const lines = fx.features.map(f => ({ ...f, properties: { ...f.properties, routeId: '511', routeShortName: '511' }, geometry: { type: 'LineString', coordinates: [[0, 0], [0, 1]] } }));
    const longest = fx.features.filter(f => f.properties.directionId === 0).map(f => f.properties.stopOrder as string[]).sort((a, b) => b.length - a.length)[0];
    const ids = [...new Set(fx.features.flatMap(f => f.properties.stopOrder as string[]))];
    const latOf = (id: string) => (longest.includes(id) ? 43.64 + longest.indexOf(id) * 0.0036 : 44.5);
    const points = ids.map(id => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [-79.43, latOf(id)] }, properties: { stopId: id, stopName: `Stop ${id}`, routeIds: ['511'] } }));
    data.useStore(memoryStore({ catalog: [{ slug: 'ttc', name: 'Toronto Transit Commission', region: 'Ontario', lastFeedExpiry: '20271231' }] as never, meta: { ttc: { shortName: 'TTC', parentAgency: null, timezone: 'America/Toronto' } }, files: { ttc: [...lines, ...points] as never } }));
    const live = await import('../mcp/liveNowData');
    // v1 runs north along the pattern, a stop a minute, for the last six minutes.
    const snaps = Array.from({ length: 7 }, (_, i) => ({ capturedAt: NOW - 360 + i * 60, vehicles: [{ id: 'v1', r: '511', tripId: 't1', d: 0, lat: 43.64 + i * 0.0036, lon: -79.43, t: NOW - 360 + i * 60 }] }));
    live.useNowSource({ snapshots: async () => snaps });
    const { useLiveStopFetch } = await import('../mcp/liveStopData');
    useLiveStopFetch(async url => (url.includes('/live/vehicles') ? Response.json({ vehicles: [{ id: 'v1', vehicleLabel: '4412', nextStop: 'Queens Quay', tsEpoch: NOW - 20 }] }) : new Response('', { status: 404 })));
    const { liveNowHandlers } = await import('../mcp/liveNowTools');
    const res = await liveNowHandlers.route_now({ agency: 'TTC', route: '511' }) as { live?: null; note?: string; directions?: Array<{ vehiclesWhere?: Array<Record<string, unknown>> }> };
    expect(res.live, res.note).not.toBeNull();
    const v = res.directions![0].vehiclesWhere![0];
    expect(v).toMatchObject({ vehicle: '4412', nextStop: 'Queens Quay' });
    expect(longest.slice(3).map(id => `Stop ${id}`)).toContain(v.lastStopPassed);
    expect(typeof v.passedMinAgo).toBe('number');
  });
});
