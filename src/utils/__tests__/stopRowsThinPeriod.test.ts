import { describe, expect, it } from 'vitest';
import { buildStopRoutes, noTripsAtStopInPeriod, stopPeriodFigure, stopRouteLineHeadway, stopRowHeadway, type StopBranch } from '../../../shared/stopRoutes';
import type { ShapeProperties } from '../../hooks/useIntervalStats';
import ttc29json from './fixtures/ttc-29-weekday.json';
import { keptRowWords } from '../../../shared/keptRowWords';
import { noNumberRowLabel } from '../../../shared/noticeCopy';

// #2125: in a period where the stop has no figure of its own (the pipeline withholds it under MIN_SCHEDULE_DEPARTURES),
// metricValueForPeriod falls back to the stop's all-day value. Nothing on the stop card may read that as the period's figure:
// VTA 23 weekday late ran 2 trips (gap 55) and the route line read "every 15"; exo 147 weekday evening ran 5 (gap 52), "every 26".
const ttc29 = ttc29json as unknown as GeoJSON.FeatureCollection;

const thin = () => {
  const fc = structuredClone(ttc29);
  for (const f of fc.features.filter(x => x.properties?.directionId === 1)) {
    const p = f.properties!;
    delete (p.stopPeriodHeadways as Record<string, Record<string, number>>)['2108'].midday;
    Object.assign(p, { headwayByPeriod: { ...p.headwayByPeriod, midday: 60 }, directionFilterHeadwayByPeriod: { ...p.directionFilterHeadwayByPeriod, midday: 60 } });
  }
  return fc;
};

const read = (fc: GeoJSON.FeatureCollection) => {
  const [route] = buildStopRoutes({
    siblingIdsByAgency: { ttc: new Set(['2108']) }, routesByAgency: { ttc: new Set(['29']) }, layers: { ttc: fc }, day: 'Weekday', period: 'midday',
  });
  return { rows: route.branches.filter(b => b.directionId === 1).map(b => [b.headsign, stopRowHeadway(b, 'midday')]), line: stopRouteLineHeadway(route.branches, 'midday') };
};

describe('a period the stop has no figure for never reads the all-day value (#2125)', () => {
  it('the route line is left out; the row keeps its reading (CIV-3861 left stop rows as they were, #2144)', () => {
    const r = read(thin());
    expect(r.line).toBeNull();
    expect(r.rows).toHaveLength(1);
  });

  it('with a real period figure the stop value still reads (the existing pooled reading, TTC 29 midday every 8)', () => {
    expect(read(ttc29).rows).toEqual([['Wilson', 8]]);
  });

  it('stopPeriodFigure: none for a period with no value of its own, the value otherwise, the all-day value for the all period', () => {
    const branch = (byPeriod: Record<string, number | null>): StopBranch => ({
      rKey: 'x', headsign: 'A', directionId: 0, rowHeadway: null,
      service: { value: 15, byPeriod, provenance: 'stop-specific' } as StopBranch['service'],
    });
    expect(stopPeriodFigure(branch({ late: null }), 'late')).toBeNull();
    expect(stopPeriodFigure(branch({}), 'late')).toBeNull();
    expect(stopPeriodFigure(branch({ late: 40 }), 'late')).toBe(40);
    expect(stopPeriodFigure(branch({}), 'all')).toBe(15);
  });
});

// CIV-3966 (#2153): NJT 113 "to New York Parkway Exp" at Watchung Ave at E 4th St has an AM peak figure only (17) and read
// "every 17" at midday from its all-day figure. A stop row never shows the all-day figure for a period it has no figure in.
describe('a stop row never reads the all-day figure for a period with none (CIV-3966)', () => {
  const branch = (byPeriod: Record<string, number | null>, rowHeadway: number | null = null): StopBranch => ({
    rKey: 'x', headsign: 'New York Parkway Exp', directionId: 0, rowHeadway,
    service: { value: 17, byPeriod, provenance: 'stop-specific' } as StopBranch['service'],
  });

  it('AM-only branch: no figure at midday, its AM figure in the AM peak, the all-day figure for all day', () => {
    expect(stopRowHeadway(branch({ amPeak: 17 }), 'midday')).toBeNull();
    expect(stopRowHeadway(branch({ amPeak: 17 }), 'amPeak')).toBe(17);
    expect(stopRowHeadway(branch({ amPeak: 17 }), 'all')).toBe(17);
  });

  it('nor the route card value in its place, which would overstate a stop few of its trips serve (NJT 165, stop 1273)', () => {
    expect(stopRowHeadway(branch({ amPeak: 60 }, 12), 'midday')).toBeNull();
    // A period the stop publishes as empty keeps reading the row's own value, as before.
    expect(stopRowHeadway(branch({ amPeak: 60, midday: null }, 12), 'midday')).toBe(12);
  });

  it('a row with no figure for the period carries its trips in the route card\'s kept-row words (Ryan 2026-12-04 picked 1)', () => {
    for (const period of ['amPeak', 'midday', 'pmPeak', 'evening', 'late'] as const) {
      const fc = structuredClone(ttc29);
      for (const f of fc.features) {
        const figures = (f.properties!.stopPeriodHeadways as Record<string, Record<string, number>> | undefined)?.['2108'];
        if (figures) delete figures[period];
      }
      const routes = buildStopRoutes({ siblingIdsByAgency: { ttc: new Set(['2108']) }, routesByAgency: { ttc: new Set(['29']) }, layers: { ttc: fc }, day: 'Weekday', period });
      for (const b of routes.flatMap(r => r.branches)) {
        const feature = fc.features.find(f => f.properties?.directionId === b.directionId && f.properties?.headsign === b.headsign)?.properties as ShapeProperties | undefined;
        if (!feature) continue;
        expect(b.tripsText).toBe(keptRowWords(feature, period, noNumberRowLabel({ nightView: false })));
      }
      expect(routes.flatMap(r => r.branches).some(b => /trips? from/.test(b.tripsText ?? ''))).toBe(true);
    }
  });

  it('guard: across every period of the TTC 29 fixture with period figures removed, no row shows a number', () => {
    for (const period of ['amPeak', 'midday', 'pmPeak', 'evening', 'late'] as const) {
      const fc = structuredClone(ttc29);
      for (const f of fc.features) {
        const figures = (f.properties!.stopPeriodHeadways as Record<string, Record<string, number>> | undefined)?.['2108'];
        if (figures) delete figures[period];
      }
      for (const route of buildStopRoutes({ siblingIdsByAgency: { ttc: new Set(['2108']) }, routesByAgency: { ttc: new Set(['29']) }, layers: { ttc: fc }, day: 'Weekday', period })) {
        for (const b of route.branches) {
          if (!b.periodText && !b.overnightCard) expect(stopRowHeadway(b, period)).toBeNull();
        }
      }
    }
  });
});

// CIV-3861: Sonoma County 20 at Santa Rosa Transit Mall read "every 60" late and overnight, when it has no trips there then.
describe('a pattern with no trips at the stop in the period gets no row (CIV-3861)', () => {
  const p = (wait: Record<string, number | null> | undefined, figures: Record<string, number> = {}) =>
    ({ stopPeriodCoverageHeadways: wait ? { s: wait } : undefined, stopPeriodHeadways: { s: figures } }) as unknown as ShapeProperties;

  it('noTripsAtStopInPeriod: only where the stop wait for the period is published empty and it has no figure', () => {
    expect(noTripsAtStopInPeriod(p({ late: null, amPeak: 80 }), 's', 'late')).toBe(true);
    expect(noTripsAtStopInPeriod(p({ late: null, amPeak: 80 }), 's', 'amPeak')).toBe(false);
    expect(noTripsAtStopInPeriod(p({ amPeak: 80 }), 's', 'late')).toBe(false);
    expect(noTripsAtStopInPeriod(p(undefined), 's', 'late')).toBe(false);
    expect(noTripsAtStopInPeriod(p({ late: null }, { late: 30 }), 's', 'late')).toBe(false);
    expect(noTripsAtStopInPeriod(p({ late: null }), 's', 'all')).toBe(false);
  });

  it('the card leaves off a pattern with no trips at the stop in the period', () => {
    const fc = structuredClone(ttc29);
    for (const f of fc.features.filter(x => x.properties?.directionId === 1)) {
      const q = f.properties!;
      delete (q.stopPeriodHeadways as Record<string, Record<string, number>>)['2108'].midday;
      q.stopPeriodCoverageHeadways = { ...(q.stopPeriodCoverageHeadways ?? {}), '2108': { midday: null } };
    }
    const routes = buildStopRoutes({ siblingIdsByAgency: { ttc: new Set(['2108']) }, routesByAgency: { ttc: new Set(['29']) }, layers: { ttc: fc }, day: 'Weekday', period: 'midday' });
    expect(routes.flatMap(r => r.branches).filter(b => b.directionId === 1)).toEqual([]);
  });
});
