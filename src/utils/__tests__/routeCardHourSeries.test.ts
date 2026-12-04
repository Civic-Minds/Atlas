import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { ShapeProperties } from '../../hooks/useIntervalStats';
import { SPARKLINE_HOURS } from '../../../shared/config';
import { buildDirectionGroups } from '../../../shared/routeCardDirectionGroups';
import { buildRouteCardModel, directionReadings } from '../../../shared/routeCardRows';
import { routeHourModel } from '../../../shared/hourChartModel';
import { routeCardHourSeries } from '../routeCardHourSeries';
import { studioDayByHour } from '../../apps/studio/Fleet';

// CIV-3846: Studio's Schedules chart shows the route card's own hour bars (Ryan, CIV-3676: "Should they not measure the same things").
const dir = (directionId: number, headsign: string, headwayByHour: Record<number, number>): ShapeProperties => ({
  routeId: '2', routeShortName: '2', routeLongName: 'Bloor', directionId, headsign, tier: '10', headway: 5,
  headwayByPeriod: { amPeak: 3, midday: 5 }, headwayByHour,
} as unknown as ShapeProperties);
const rows = [dir(0, 'Kipling', { 7: 2, 8: 3, 10: 5, 11: 6 }), dir(1, 'Kennedy', { 7: 3, 8: 2, 10: 6, 11: 5 })];

describe('Studio hour chart reads the route card hour chart (CIV-3846)', () => {
  it('is the card default chart, hour by hour', () => {
    const directions = rows;
    const card = { routeShortName: '2', routeLongName: 'Bloor', directions };
    const directionGroups = buildDirectionGroups(card, 'all');
    const model = buildRouteCardModel({ ...card, directionGroups, period: 'all', maxHeadway: Infinity, nightView: false, stableColors: false, hideSpan: false });
    const readings = directionReadings({ directions, maxHeadway: Infinity, nightView: false, groupsFor: p => buildDirectionGroups(card, p) });
    const cardChart = routeHourModel({ groups: model.displayGroups, directions, primaryMultiBranch: model.primaryMultiBranch, period: 'all', hours: SPARKLINE_HOURS, readingOf: g => readings.of(g, 'all') }).defaultMerged;
    expect(routeCardHourSeries(rows)).toEqual(cardChart);
    expect(routeCardHourSeries(rows)[7]).toBe(3);
  });

  it('draws the file hours, not the period figure, and keeps older files on the period figure', () => {
    const day = { headway: { amPeak: 3, midday: 5 }, trips: 100, first: 300, last: 1500, runMinutes: [40], byHour: { 7: 3, 8: 3, 10: 6 } };
    expect(studioDayByHour(day)[10]).toBe(6);
    expect(studioDayByHour(day)[12]).toBeNull();
    const { byHour: _, ...older } = day;
    expect(studioDayByHour(older)[10]).toBe(5);
  });

  it('guard: the file is built with routeCardHourSeries, and the Schedules chart reads studioDayByHour', () => {
    expect(readFileSync('pipeline/feedCompare.ts', 'utf8')).toMatch(/routeCardHourSeries\(/);
    const fleet = readFileSync('src/apps/studio/Fleet.tsx', 'utf8');
    const sparklines = fleet.slice(fleet.indexOf('function ScheduleSparklines'), fleet.indexOf('function ScheduleSparklines') + 600);
    expect(sparklines).toMatch(/studioDayByHour\(/);
    expect(sparklines).not.toMatch(/periodValuesByHour\(/);
  });
});
