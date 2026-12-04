import { describe, expect, it } from 'vitest';
import type { ShapeProperties } from '../../hooks/useIntervalStats';
import { directionHourSeries, routeHourModel } from '../../../shared/hourChartModel';

/** CIV-3802: naming a direction's end sections (stretchNamedRow) splits its card rows; the hour chart is left as it was. */
describe('hour chart with named end-section rows (CIV-3802)', () => {
  const hours = [7, 12, 16];
  const row = (headsign: string, named: boolean) => ({
    routeId: 'LW', routeShortName: 'LW', directionId: 0, headsign, tier: '30', headway: 30,
    headwayByPeriod: { amPeak: 30, midday: 30, pmPeak: 30 }, departuresByHour: { 7: 2, 12: 2, 16: 2 }, headwayByHour: { 7: 30, 12: 30, 16: 30 },
    ...(named ? { stretchNamedRow: true } : {}),
  }) as unknown as ShapeProperties;
  const group = (named: boolean) => ({ dirId: 0, realTier: [row('Aldershot GO', named), row('West Harbour GO', named), row('Confederation GO', named)], span: [] });

  it('a direction whose rows are named adds no bars', () => {
    expect(directionHourSeries(group(true), 'pmPeak', hours)).toEqual({ 7: null, 12: null, 16: null });
  });

  it('the same rows unnamed still draw their bars', () => {
    expect(Object.values(directionHourSeries(group(false), 'pmPeak', hours)).some(v => v != null)).toBe(true);
  });
});

/** CIV-3802 guard: the whole chart (every hour, both directions) is the same with the rows named as without, in every period. */
describe('whole hour chart with named end-section rows (CIV-3802)', () => {
  const hours = Array.from({ length: 24 }, (_, h) => h);
  const mk = (directionId: number, headsign: string, headway: number, named: boolean) => ({
    routeId: 'LW', routeShortName: 'LW', directionId, headsign, tier: '30', headway,
    headwayByPeriod: { amPeak: headway, midday: headway, pmPeak: headway * 2, evening: headway, late: 97 },
    departuresByHour: Object.fromEntries(hours.map(h => [h, h < 5 ? 0 : 2])),
    headwayByHour: Object.fromEntries(hours.map(h => [h, h < 5 ? null : headway + (h % 3) * 15])),
    ...(named ? { stretchNamedRow: true } : {}),
  }) as unknown as ShapeProperties;
  const eastbound = mk(1, 'Union Station GO', 13, false);
  const westRows = (named: boolean) => [mk(0, 'Aldershot GO', 30, named), mk(0, 'West Harbour GO', 60, named), mk(0, 'Confederation GO', 90, named)];
  const periods = ['amPeak', 'midday', 'pmPeak', 'evening', 'late'] as const;

  for (const period of periods) it(`${period}: the chart reads the same as before the rows were named`, () => {
    const today = westRows(false);
    const named = westRows(true);
    // Today's one westbound row is the combined row, which carries no hourly figures of its own (GO LW, weekday).
    const combined = { ...today[2], headwayByHour: undefined, departuresByHour: undefined } as unknown as ShapeProperties;
    const before = routeHourModel({
      groups: [{ dirId: 1, realTier: [eastbound], span: [] }, { dirId: 0, realTier: [combined], span: [] }],
      directions: [eastbound, ...today], primaryMultiBranch: undefined, period, hours,
      readingOf: g => ({ byHour: directionHourSeries(g, period, hours) }), // as directionReadings' byHour (routeCardRows)
    });
    const after = routeHourModel({
      groups: [{ dirId: 1, realTier: [eastbound], span: [] }, { dirId: 0, realTier: named, span: [] }],
      directions: [eastbound, ...named], primaryMultiBranch: { realTier: named, span: [] }, period, hours,
      readingOf: g => ({ byHour: directionHourSeries(g, period, hours) }),
    });
    expect(after.defaultMerged).toEqual(before.defaultMerged);
    expect(after.directionsWithHours.map(e => e.byHour)).toEqual(before.directionsWithHours.map(e => e.byHour));
    expect(after.hasTrunkSparkline).toBe(false);
  });
});
