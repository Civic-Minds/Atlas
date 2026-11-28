import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LIVE_STOP_ARRIVALS_UNAVAILABLE as LIVE_STOP_UNAVAILABLE } from '../../../../content/noticeCopy';

vi.mock('../../../../../shared/config', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../../../shared/config')>();
  return { ...actual, FEATURES: new Proxy(actual.FEATURES, { get: (t, k) => (k === 'live' ? true : (t as Record<string | symbol, unknown>)[k]) }) };
});
vi.mock('../../../../../shared/livePollingConfig', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../../../shared/livePollingConfig')>();
  return { ...actual, isLiveEligibleSlug: () => true };
});

const { default: LiveStopArrivals, liveStopSpacing } = await import('../LiveStopArrivals');
const { headwayAbout, headwayEveryRange } = await import('../../../../utils/headwayText');
const { computeLiveStop } = await import('../../../../../shared/computeLiveStop');

afterEach(() => vi.unstubAllGlobals());

// CIV-959 gap 13: a failed live-stop request says so instead of looking like a stop with no live data.
describe('LiveStopArrivals', () => {
  it('shows the unavailable line when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 502 }));
    render(<LiveStopArrivals slug="ttc" stopId="1" lat={43.6} lon={-79.4} />);
    expect(await screen.findByText(LIVE_STOP_UNAVAILABLE)).toBeInTheDocument();
    expect(screen.getByText('Live at this stop')).toBeInTheDocument();
  });

  it('shows nothing when the stop simply has no live arrivals', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ now: 0, arrivals: [], observedGapMin: null }) }));
    const { container } = render(<LiveStopArrivals slug="ttc" stopId="1" lat={43.6} lon={-79.4} />);
    await new Promise(r => setTimeout(r, 20));
    expect(container).toBeEmptyDOMElement();
  });

  // CIV-3235 (#1962): arrivals at 2, 3 and 23 min averaged "every 10 min" and hid the 20 min gap.
  it('gives the typical wait to the longest gap when the gaps are uneven, in the route cards\' range words', async () => {
    const feed = { entity: [2, 3, 23].map((m, i) => ({ id: String(i), tripUpdate: { trip: { tripId: `t${i}`, routeId: '504' }, stopTimeUpdate: [{ stopId: '1', arrival: { time: 1000 + m * 60 } }] } })) };
    const stop = computeLiveStop(feed, '1', 1000);
    expect(stop.observedGapMin).toBe(10.5);
    expect(stop.longestGapMin).toBe(20);
    expect(liveStopSpacing(stop.observedGapMin!, stop.longestGapMin)).toBe(headwayEveryRange(11, 20));
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ...stop, now: Math.floor(Date.now() / 1000), arrivals: stop.arrivals.map(a => ({ ...a, epoch: a.epoch - 1000 + Math.floor(Date.now() / 1000) })) }) }));
    render(<LiveStopArrivals slug="ttc" stopId="1" lat={43.6} lon={-79.4} />);
    expect(await screen.findByText(`Coming ${headwayEveryRange(11, 20)} right now`)).toBeInTheDocument();
  });

  it('keeps one figure when the gaps are even (the one range rule)', () => {
    expect(liveStopSpacing(10, 11)).toBe(headwayAbout(10));
    expect(liveStopSpacing(6, null)).toBe(headwayAbout(6));
  });
});
