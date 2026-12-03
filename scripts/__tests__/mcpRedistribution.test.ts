import { describe, expect, it } from 'vitest';
import * as data from '../mcp/atlasData';
import { handlers } from '../mcp/tools';
import { NO_REDISTRIBUTION, mayRedistribute, redistributionExclusion } from '../../shared/rules/redistribution';
import type { AtlasStore } from '../../shared/mcpStore';

// #1693 (CIV-2121): WMATA's terms bar an API to its data, so no MCP tool answers for it; the map and History keep it.
const catalog = [{ slug: 'wmata', name: 'WMATA (Washington, DC)' }, { slug: 'ttc', name: 'Toronto Transit Commission' }];
const store = {
  catalog: async () => catalog, available: async () => new Set(catalog.map(a => a.slug)),
  meta: async () => new Map([['wmata', { shortName: 'WMATA', parentAgency: null }], ['ttc', { shortName: 'TTC', parentAgency: null }]]),
  index: async () => catalog.map(a => ({ ...a, region: '', country: 'US', railRoutes: 0, days: {} })),
} as unknown as AtlasStore;

describe('agencies the MCP may not serve', () => {
  it('lists WMATA with its reason', () => {
    // CIV-2124 (Whitehorse from CIV-2125, St. Cloud from CIV-3245, the 511NY six, Broward, Sun Tran and Flint Hills from CIV-3500):
    // group A (terms bar sharing) and group C (out until written permission), each with its own reason.
    expect(NO_REDISTRIBUTION.map(x => x.slug)).toEqual(['wmata', 'des-moines', 'nyc-ferry', 'beeline', 'norta', 'cata-lansing', 'spokane', 'trimet', 'vre', 'rtcwashoe', 'mta-flint', 'max-transit', 'citybus-lafayette', 'cherriots', 'embark', 'uta', 'indygo', 'whitehorse', 'stcloud', 'part', 'tor', 'dutchess', 'hudsonlink', 'jfk-airtrain', 'chemung-county', 'broward-transit', 'sun-tran', 'flint-hills']);
    for (const slug of ['part', 'jfk-airtrain', 'broward-transit', 'sun-tran', 'flint-hills']) expect(redistributionExclusion(slug)?.reason).toMatch(/permission is given\.$|until the agency gives written permission\.$/);
    expect(new Set(NO_REDISTRIBUTION.map(x => x.reason)).size).toBe(NO_REDISTRIBUTION.length);
    for (const slug of ['norta', 'trimet', 'cherriots']) expect(redistributionExclusion(slug)?.reason).toMatch(/until the agency gives written permission\.$/);
    for (const slug of ['des-moines', 'nyc-ferry', 'beeline']) expect(redistributionExclusion(slug)?.reason).not.toMatch(/permission/);
    expect(mayRedistribute('wmata')).toBe(false);
    expect(mayRedistribute('ttc')).toBe(true);
    // CIV-3051: C-TRAN's agreement grants redistribution to anyone who uses the data, with its notice shown.
    expect(mayRedistribute('ctran')).toBe(true);
    expect(redistributionExclusion('wmata')?.reason).toMatch(/terms don’t allow an API/);
  });

  it('leaves WMATA out of every list and says why when asked', async () => {
    data.useStore(store);
    expect((await data.availableAgencies()).map(a => a.slug)).toEqual(['ttc']);
    expect((await data.publicAgencies()).map(a => a.slug)).toEqual(['ttc']);
    expect((await data.agencyIndex())?.map(a => a.slug)).toEqual(['ttc']);
    for (const q of ['WMATA', 'wmata', 'WMATA (Washington, DC)']) await expect(data.findAgency(q)).rejects.toThrow(/Atlas can't serve WMATA \(Washington, DC\) here: WMATA’s terms/);
    expect((await data.findAgency('TTC'))?.slug).toBe('ttc');
    const listed = await handlers.list_agencies({ query: 'WMATA' }) as { matches: number; note: string };
    expect(listed.matches).toBe(0);
    expect(listed.note).toMatch(/can't serve WMATA/);
  });

  // #2135: "CityBus" answered with Santa Rosa CityBus, and "CityBus Lafayette" found nothing, while CityBus of Greater
  // Lafayette is left out by its terms.
  it('never passes over a held agency that the words asked also name', async () => {
    const cat = [
      { slug: 'citybus-lafayette', name: 'CityBus of Greater Lafayette', region: 'Indiana' },
      { slug: 'santarosa', name: 'Santa Rosa CityBus', region: 'California' },
      { slug: 'lafayette', name: 'Lafayette Transit System', region: 'Louisiana' },
    ];
    data.useStore({
      catalog: async () => cat, available: async () => new Set(cat.map(a => a.slug)), meta: async () => new Map(),
      index: async () => cat.map(a => ({ ...a, country: 'US', railRoutes: 0, days: {} })),
    } as unknown as AtlasStore);
    await expect(data.findAgency('CityBus Lafayette')).rejects.toThrow(/Atlas can't serve CityBus of Greater Lafayette here: CityBus’s data terms/);
    await expect(data.findAgency('CityBus')).rejects.toThrow(/"CityBus" matches several agencies: Santa Rosa CityBus; CityBus of Greater Lafayette \(Atlas can't serve it here/);
    expect((await data.findAgency('Santa Rosa CityBus'))?.slug).toBe('santarosa');
    expect((await data.findAgency('Santa Rosa'))?.slug).toBe('santarosa');
    const listed = await handlers.list_agencies({ query: 'Lafayette' }) as { matches: number; leftOutAgencies?: string };
    expect(listed.matches).toBe(1);
    expect(listed.leftOutAgencies).toMatch(/CityBus of Greater Lafayette \(CityBus’s data terms/);
    expect((await handlers.list_agencies({ query: 'Santa Rosa' }) as { leftOutAgencies?: string }).leftOutAgencies).toBeUndefined();
  });
});
