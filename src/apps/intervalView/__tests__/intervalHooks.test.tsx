import React from 'react';
import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useFilterAnalytics } from '../useIntervalAnalytics';
import { useResearchCounts } from '../useMapViewState';
import { ViewportProvider } from '../../../context/ViewportContext';
import { frequentServiceQueryKey } from '../../../../shared/frequentService';
import { trackEvent } from '../../../lib/analytics';
import type { Agency } from '../../../App';

vi.mock('../../../lib/analytics', () => ({ trackEvent: vi.fn() }));

// CIV-4090: the pieces moved out of Interval.tsx answer the way they did there.
describe('useFilterAnalytics', () => {
  beforeEach(() => vi.mocked(trackEvent).mockClear());
  const base = {
    agencies: [{ slug: 'a' }, { slug: 'b' }] as unknown as Agency[],
    analyticsApp: 'frequency',
    day: 'Weekday' as const,
    hideSpan: true,
    livePollingOnly: false,
    maxHeadway: 30,
    period: 'all' as const,
    selectedAgencies: new Set(['a', 'b']),
    selectedModes: new Set<number>(),
  };

  it('says nothing on first render, then names each changed filter', () => {
    const { rerender } = renderHook((props) => useFilterAnalytics(props), { initialProps: base });
    expect(trackEvent).not.toHaveBeenCalled();
    rerender({ ...base, maxHeadway: Infinity, hideSpan: false, selectedModes: new Set([3, 1]), selectedAgencies: new Set(['a']) });
    expect(vi.mocked(trackEvent).mock.calls).toEqual([
      ['filter_changed', { app: 'frequency', filter_name: 'frequency', filter_value: 'all' }],
      ['filter_changed', { app: 'frequency', filter_name: 'mode', filter_value: '1,3' }],
      ['filter_changed', { app: 'frequency', filter_name: 'irregular_routes', filter_value: 'false' }],
    ]);
    // The agency choice is reported from the second change on, once a first reading exists.
    vi.mocked(trackEvent).mockClear();
    rerender({ ...base, maxHeadway: Infinity, hideSpan: false, selectedModes: new Set([3, 1]), selectedAgencies: new Set(['a', 'b']) });
    expect(vi.mocked(trackEvent).mock.calls).toEqual([
      ['filter_changed', { app: 'frequency', filter_name: 'agencies', filter_value: 'all' }],
    ]);
  });
});

describe('useResearchCounts', () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => <ViewportProvider>{children}</ViewportProvider>;
  const key = frequentServiceQueryKey(15, 'daytime');
  const line = (agencySlug: string, routeId: string, name: string) => ({
    type: 'Feature' as const,
    geometry: { type: 'LineString' as const, coordinates: [[0, 0], [1, 1]] },
    properties: { agencySlug, routeId, directionId: 0, day: 'Weekday', routeShortName: name, routeLongName: `Route ${name}`, researchFrequentService: { [key]: true } },
  });
  const layers = {
    a: { type: 'FeatureCollection' as const, features: [line('a', '1', 'One'), line('a', '2', 'Two')] },
    b: { type: 'FeatureCollection' as const, features: [line('b', '1', 'One')] },
  };
  const args = {
    nightServiceView: false,
    nightServiceFrequency: 60 as const,
    frequentServiceView: true,
    frequentServiceDays: ['Weekday' as const],
    frequentServiceFrequency: 15 as const,
    frequentServiceWindow: 'daytime' as const,
    selectedModes: new Set<number>(),
    layers,
    agencies: [{ slug: 'a', parentAgency: 'exo' }, { slug: 'b', parentAgency: 'exo' }] as unknown as Agency[],
    isLoading: false,
  };

  it('counts a parent agency once and a route in two of its feeds once', () => {
    const { result } = renderHook(() => useResearchCounts(args), { wrapper });
    expect(result.current.researchCounts).toEqual({ routes: 2, agencies: 1 });
    expect(result.current.researchEmptyNotice).toBeNull();
  });

  it('is empty on the plain map, and says why when a research view draws nothing', () => {
    const plain = renderHook(() => useResearchCounts({ ...args, frequentServiceView: false }), { wrapper });
    expect(plain.result.current).toEqual({ researchCounts: null, researchEmptyNotice: null });
    const none = renderHook(() => useResearchCounts({ ...args, frequentServiceDays: ['Sunday' as const] }), { wrapper });
    expect(none.result.current.researchCounts).toBeNull();
    expect(none.result.current.researchEmptyNotice).toEqual(expect.any(String));
  });
});
