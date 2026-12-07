/**
 * #2252 (CIV-4397): the Uneven headways page's loader shared one cancel flag between effect runs, so when the effect ran
 * again (StrictMode's second run in dev, or a new agency list) the first run's fetches still in flight kept adding rows:
 * each flagged direction showed twice (duplicate React keys) and each agency counted twice toward "loaded".
 */
import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useUnevenRows } from '../DiagnosticsUnevenPage';
import type { Agency } from '../../App';

const feature = { type: 'Feature', geometry: null, properties: { routeId: '1', routeShortName: '1', directionId: 0, headsign: 'Downtown', day: 'Weekday', headway: 10, headwayByPeriod: { midday: 10 }, maxGapByPeriod: { midday: 45 } } };
const body = () => new Response(JSON.stringify({ type: 'FeatureCollection', features: [feature] }));

afterEach(() => { vi.unstubAllGlobals(); });

describe('Uneven headways loader when its effect runs again (#2252)', () => {
  it('drops the first run\'s late answer, so each flagged direction is listed once', async () => {
    // The first fetch answers only after the effect has run again; later fetches answer at once.
    let releaseFirst!: () => void;
    const first = new Promise<Response>(r => { releaseFirst = () => r(body()); });
    const fetchMock = vi.fn().mockImplementationOnce(() => first).mockImplementation(async () => body());
    vi.stubGlobal('fetch', fetchMock);
    const make = () => [{ slug: 'a', name: 'Agency A', url: '/a.json' }] as unknown as Agency[];
    const { result, rerender } = renderHook(({ list }) => useUnevenRows(list), { initialProps: { list: make() } });
    rerender({ list: make() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    releaseFirst();
    await new Promise(r => setTimeout(r, 20));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result.current.rows.filter(r => r.period === 'midday')).toHaveLength(1);
    expect(new Set(result.current.rows.map(r => r.key)).size).toBe(result.current.rows.length);
  });
});
