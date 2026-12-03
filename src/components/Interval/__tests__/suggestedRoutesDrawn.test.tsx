import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SidebarControls } from '../SidebarControls';

const noop = () => {};

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, String(v)); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => store.clear(),
  });
});
afterEach(() => { vi.unstubAllGlobals(); });

const route = (routeId: string, shortName: string, longName: string, agencyName: string, headway: number): GeoJSON.Feature => ({
  type: 'Feature',
  geometry: { type: 'LineString', coordinates: [[-79.4, 43.65], [-79.39, 43.66]] },
  properties: {
    routeId, routeShortName: shortName, routeLongName: longName, agencyName, headsign: 'East', directionId: 0,
    day: 'Weekday', tier: String(headway), headway, headwayByPeriod: { midday: headway },
  },
});

/** Toronto drawn on the map; an NYC network still loaded from earlier in the session (#2129). */
const layers: Record<string, GeoJSON.FeatureCollection> = {
  ttc: { type: 'FeatureCollection', features: [route('R1', '42', 'Cummer', 'TTC', 10)] },
  'mta-subway': { type: 'FeatureCollection', features: [route('L', 'L', '14 St-Canarsie Local', 'MTA NYCT Subway', 4)] },
};

function renderSidebar(drawnAgencySlugs?: readonly string[]) {
  return render(
    <SidebarControls
      query=""
      setQuery={noop}
      searchFocused
      searchMatches={null}
      searchMatchResults={null}
      searchStopMatchResults={null}
      maxHeadway={Infinity}
      agencies={[]}
      period="midday"
      setPeriod={noop}
      selectedStop={null}
      setSelectedStop={noop}
      selectedRoute={null}
      setSelectedRoute={noop}
      disambiguationRoutes={null}
      setDisambiguationRoutes={noop}
      layers={layers}
      currentDay="Weekday"
      hideSpan={false}
      hoveredBranch={null}
      setHoveredBranch={noop}
      drawnAgencySlugs={drawnAgencySlugs}
    />,
  );
}

describe('Suggested routes', () => {
  it('suggests only routes from agencies drawn on the map (#2129)', () => {
    renderSidebar(['ttc']);
    expect(screen.getByText('Suggested routes')).toBeTruthy();
    expect(screen.queryAllByText(/Cummer/).length).toBeGreaterThan(0);
    expect(screen.queryAllByText(/Canarsie/)).toHaveLength(0);
  });

  it('without a drawn list, reads every loaded network', () => {
    renderSidebar();
    expect(screen.queryAllByText(/Canarsie/).length).toBeGreaterThan(0);
  });
});
