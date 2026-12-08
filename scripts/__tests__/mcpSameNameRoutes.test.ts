import { describe, expect, it } from 'vitest';
import { SAME_NAME_MAX_ROUTES, sameNameMatches } from '../mcp/atlasData/routes';

// #2186 (CIV-4178): route_frequency's sameNameRoutes for RTD route 0 listed only SKIP (Boulder's Broadway) and missed 0L.
const rtd = [
  { name: '0', longName: 'Broadway' },
  { name: '0L', longName: 'South Broadway Limited' },
  { name: 'SKIP', longName: 'Broadway' },
  { name: '15', longName: 'East Colfax Avenue' },
  { name: '15L', longName: 'East Colfax Limited' },
  { name: '16', longName: 'West Colfax Avenue' },
];
const names = (slug: string, route: string, list = rtd) => sameNameMatches(slug, list.find(r => r.name === route)!, list).map(r => r.name);

describe('sameNameMatches', () => {
  it('pairs each RTD Limited with its local route and leaves Boulder SKIP apart from route 0', () => {
    expect(names('rtd-denver', '0')).toEqual(['0L']);
    expect(names('rtd-denver', '0L')).toEqual(['0']);
    expect(names('rtd-denver', 'SKIP')).toEqual([]);
    expect(names('rtd-denver', '15')).toEqual(['15L']);
    expect(names('rtd-denver', '16')).toEqual([]);
  });

  it('keeps the same-long-name match for every other agency (TTC 510 and its night 310, both "Spadina")', () => {
    const ttc = [{ name: '510', longName: 'Spadina' }, { name: '310', longName: 'Spadina' }, { name: '5', longName: 'Avenue Rd' }];
    expect(names('ttc', '510', ttc)).toEqual(['310']);
    // The RTD exceptions are RTD's only: another agency's 0 and SKIP named "Broadway" still match.
    expect(names('other', '0')).toEqual(['SKIP']);
    expect(names('other', '0L')).toEqual([]);
  });

  it('pairs no routes by a long name most of the network shares (#2317: LA Metro "Metro Local Line")', () => {
    const la = Array.from({ length: SAME_NAME_MAX_ROUTES + 1 }, (_, i) => ({ name: String(i + 2), longName: 'Metro Local Line' }));
    expect(names('lametro', '2', la)).toEqual([]);
    // Up to the limit, a shared long name is still one street's routes.
    expect(names('lametro', '2', la.slice(0, SAME_NAME_MAX_ROUTES))).toHaveLength(SAME_NAME_MAX_ROUTES - 1);
  });
});
