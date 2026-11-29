import { describe, expect, it } from 'vitest';
import { liveCityPlaces } from '../LiveCityList';
import type { Agency } from '../../../../App';

// CIV-3240 (#1965): the Live city list doesn't repeat a city the agency's name already says.
describe('Live city list names (CIV-3240)', () => {
  const agencies = [
    { slug: 'halifax', name: 'Halifax Transit', cities: ['Halifax'] },
    { slug: 'sfmta', name: 'Muni', cities: ['San Francisco'] },
    { slug: 'yrt', name: 'York Region Transit', cities: ['Vaughan'] },
  ] as unknown as Agency[];
  const bySlug = new Map(liveCityPlaces(agencies).map(p => [p.slug, p]));

  it('drops a place the name already says', () => {
    expect(bySlug.get('halifax')).toEqual({ slug: 'halifax', primary: 'Halifax Transit' });
  });
  it('keeps a place the name doesn\'t say', () => {
    expect(bySlug.get('sfmta')?.secondary).toBe('San Francisco');
    expect(bySlug.get('yrt')?.secondary).toBe('Vaughan');
  });
});
