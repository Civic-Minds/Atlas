import { describe, expect, it } from 'vitest';
import type { ShapeProperties } from '../cardTypes';
import { PERIOD_KEYS } from '../config';
import { cardRowLines } from '../routeListRange';
import { normalizeRouteFilterFeatures, routeFilterColourHeadway, routeFilterHeadway } from '../routeHeadwayFilter';
import { pickTileRouteProperties, flattenPeriodHeadwayProps } from '../pmtilesProps';
import { stampSteadyRowHeadways, steadyRowFigure } from '../steadyCardRows';
import translink410 from './fixtures/translink-410-weekday.json';

const row = (p: Partial<ShapeProperties>) => p as ShapeProperties;

describe('steadyRowFigure (CIV-3748: one source for a steady row and its line)', () => {
  it('is the slower of the row\'s own figure and the route\'s', () => {
    expect(steadyRowFigure(row({ rowSteadyByPeriod: { amPeak: true }, headwayByPeriod: { amPeak: 31 }, routeFilterHeadwayByPeriod: { amPeak: 12 } }), 'amPeak')).toBe(31);
    expect(steadyRowFigure(row({ rowSteadyByPeriod: { amPeak: true }, headwayByPeriod: { amPeak: 8 }, routeFilterHeadwayByPeriod: { amPeak: 12 } }), 'amPeak')).toBe(12);
  });
  it('gives none without the steady flag, without a figure of its own, or off the public scale', () => {
    expect(steadyRowFigure(row({ rowSteadyByPeriod: { amPeak: false }, headwayByPeriod: { amPeak: 10 } }), 'amPeak')).toBeNull();
    expect(steadyRowFigure(row({ headwayByPeriod: { amPeak: 10 } }), 'amPeak')).toBeNull();
    expect(steadyRowFigure(row({ rowSteadyByPeriod: { amPeak: true } }), 'amPeak')).toBeNull();
    expect(steadyRowFigure(row({ rowSteadyByPeriod: { amPeak: true }, headwayByPeriod: { amPeak: 90 } }), 'amPeak')).toBeNull();
  });
});

// TransLink 410 weekday (release-mx9g1u6i, properties as published, lines cut to their two ends): "to Brighouse Station"
// read "Irregular" at midday though its own buses come every 15 (Ryan's example on the review page, picked 2026-12-05).
const load = () => {
  const fc = structuredClone(translink410) as unknown as GeoJSON.FeatureCollection;
  normalizeRouteFilterFeatures(fc.features as never);
  return fc.features.map(f => f.properties as unknown as ShapeProperties);
};
const brighouse = (rows: ShapeProperties[]) => rows.find(r => r.headsign === 'Brighouse Station')!;

describe('CIV-3748: a steady "Irregular" card row shows a number and its line is coloured at it', () => {
  it('TransLink 410 to Brighouse Station, weekday midday: the card shows 15 and the map colours the line at 15', () => {
    const rows = load();
    const line = brighouse(rows);
    expect(line.steadyRowHeadwayByPeriod?.midday).toBe(15);
    const card = cardRowLines(rows, 'midday').find(r => r.feature === line)!;
    expect(card.irregular).toBe(false);
    expect(routeFilterHeadway(line, 'midday')).toBe(15);
    expect(routeFilterColourHeadway(line, 'midday')).toBe(15);
  });

  it('every stamped line is a card row of its own showing the same number the map reads, in every period', () => {
    const rows = load();
    for (const period of PERIOD_KEYS) {
      const cardRows = new Map(cardRowLines(rows, period).map(r => [r.feature, r]));
      for (const line of rows) {
        const figure = line.steadyRowHeadwayByPeriod?.[period];
        if (figure == null) continue;
        const card = cardRows.get(line);
        expect(card, `${line.headsign} ${period}`).toBeDefined();
        expect(card!.irregular).toBe(false);
        expect(routeFilterHeadway(line, period)).toBe(figure);
      }
    }
  });

  it('stamping twice gives the same result (the app and the tile build both run it)', () => {
    const fc = structuredClone(translink410) as unknown as GeoJSON.FeatureCollection;
    normalizeRouteFilterFeatures(fc.features as never);
    const once = fc.features.map(f => JSON.stringify(f.properties?.steadyRowHeadwayByPeriod ?? null));
    normalizeRouteFilterFeatures(fc.features as never);
    expect(fc.features.map(f => JSON.stringify(f.properties?.steadyRowHeadwayByPeriod ?? null))).toEqual(once);
  });

  it('the figure reaches the tiles as srv_ keys', () => {
    const props = { ...brighouse(load()) } as unknown as Record<string, unknown>;
    flattenPeriodHeadwayProps(props);
    expect(pickTileRouteProperties(props).srv_midday).toBe(15);
  });

  it('a line with no steady flag is never stamped', () => {
    const fc = structuredClone(translink410) as unknown as GeoJSON.FeatureCollection;
    for (const f of fc.features) delete f.properties!.rowSteadyByPeriod;
    stampSteadyRowHeadways(fc.features as never);
    expect(fc.features.every(f => f.properties!.steadyRowHeadwayByPeriod === undefined)).toBe(true);
  });
});
