import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Agency } from '../../../../App';
import { routeFilterColourHeadway } from '../../../../../shared/routeHeadwayFilter';
import { localRouteHeadwayColor } from '../routeStyle';
import { useRouteTileStatus } from '../useRouteTileStatus';
import { paintColorToHex } from '../useMapExport';

const line = (properties: Record<string, unknown> | null, type: 'LineString' | 'Point' = 'LineString'): GeoJSON.Feature => ({
  type: 'Feature',
  properties,
  geometry: type === 'LineString' ? { type, coordinates: [[0, 0], [1, 1]] } : { type, coordinates: [0, 0] },
});

describe('useRouteTileStatus (CIV-4091)', () => {
  it('before any tile check, draws every agency from the loaded GeoJSON, routes with a name only', () => {
    const agencies = [{ slug: 'a' }, { slug: 'b' }] as Agency[];
    const routeA = { routeId: '1', routeShortName: '1', headway: 10 };
    const layers = {
      a: { type: 'FeatureCollection' as const, features: [line(routeA), line({ routeId: '2' }), line({ routeId: '3', routeShortName: '3' }, 'Point')] },
      b: { type: 'FeatureCollection' as const, features: [line({ routeId: '4', routeShortName: '4', agencySlug: 'own' })] },
    };
    const mapRef = { current: null };
    const { result } = renderHook(() => useRouteTileStatus(mapRef, false, {
      agencies, layers, period: 'all', colorMode: 'default', onTileLoadingChangeRef: { current: undefined },
    }));
    expect(result.current.pmtilesRoutesAvailable).toBeNull();
    const features = result.current.localRouteData.features;
    expect(features.map(f => f.properties?.routeId)).toEqual(['1', '4']);
    expect(features[0].properties?.agencySlug).toBe('a');
    expect(features[1].properties?.agencySlug).toBe('own');
    expect(features[0].properties?.localHeadwayColor).toBe(localRouteHeadwayColor(routeFilterColourHeadway(routeA, 'all'), 'default'));
  });

  it('prefers the map-filtered layers over the unfiltered ones', () => {
    const agencies = [{ slug: 'a' }] as Agency[];
    const collection = (id: string) => ({ type: 'FeatureCollection' as const, features: [line({ routeId: id, routeShortName: id })] });
    const { result } = renderHook(() => useRouteTileStatus({ current: null }, false, {
      agencies, layers: { a: collection('raw') }, filteredLayers: { a: collection('filtered') }, mapFilteredLayers: { a: collection('map') },
      period: 'all', colorMode: 'default', onTileLoadingChangeRef: { current: undefined },
    }));
    expect(result.current.localRouteData.features.map(f => f.properties?.routeId)).toEqual(['map']);
  });
});

describe('paintColorToHex (map export)', () => {
  it('reads strings as they are and un-premultiplies MapLibre colours', () => {
    expect(paintColorToHex('red')).toBe('red');
    expect(paintColorToHex({ r: 1, g: 0, b: 0, a: 1 })).toBe('#ff0000');
    expect(paintColorToHex({ r: 0.5, g: 0.25, b: 0, a: 0.5 })).toBe('#ff8000');
    expect(paintColorToHex({ r: 1, g: 1 })).toBeNull();
    expect(paintColorToHex(null)).toBeNull();
  });
});
