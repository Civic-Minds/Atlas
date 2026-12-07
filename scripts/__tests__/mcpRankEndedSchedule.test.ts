import { describe, expect, it } from 'vitest';
import * as data from '../mcp/atlasData';
import { handlers } from '../mcp/tools';
import type { AtlasStore } from '../../shared/mcpStore';

// #2238 (CIV-4376): rank_agencies listed Red Deer Transit with a schedule that had ended, with no word of it. Each ranked
// agency now says so, as a one-agency answer does.
const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10).replace(/-/g, '');
const catalog = [
  { slug: 'red-deer', name: 'Red Deer Transit', region: 'Alberta', cities: ['Red Deer'], lastFeedExpiry: day(-2) },
  { slug: 'calgary', name: 'Calgary Transit', region: 'Alberta', cities: ['Calgary'], lastFeedExpiry: day(200) },
];
const store = {
  catalog: async () => catalog, available: async () => new Set(catalog.map(a => a.slug)),
  meta: async () => new Map(catalog.map(a => [a.slug, { shortName: null, parentAgency: null }])),
  index: async () => null, routeFeatures: async () => [], vehicles: async () => null,
  rankAgencies: async () => catalog.map(a => ({ slug: a.slug, name: a.name, region: 'Alberta', country: 'Canada', partOf: null, railRoutes: 0, weekdayRoutes: 20, kind: 'bus' })),
  rankWaits: async () => ({ 'red-deer': [], calgary: [] }), rankLabels: async () => ({}),
} as unknown as AtlasStore;

describe('rank_agencies with an ended schedule (#2238)', () => {
  it('says which ranked agency\'s schedule has ended, and only that one', async () => {
    data.useStore(store);
    const res = await handlers.rank_agencies({ region: 'Alberta', period: 'midday', every: 30 }) as { ranking: Array<{ agency: string; scheduleValidThrough: string | null; scheduleEnded?: string; scheduleEndsSoon?: string }> };
    const by = new Map(res.ranking.map(r => [r.agency, r]));
    expect(by.get('Red Deer Transit')?.scheduleEnded).toMatch(/^This schedule ended on \d{4}-\d{2}-\d{2}\./);
    expect(by.get('Calgary Transit')?.scheduleEnded).toBeUndefined();
    expect(by.get('Calgary Transit')?.scheduleEndsSoon).toBeUndefined();
    expect(by.get('Calgary Transit')?.scheduleValidThrough).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
