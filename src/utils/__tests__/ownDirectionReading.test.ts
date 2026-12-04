import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { ShapeProperties } from '../../hooks/useIntervalStats';
import { ownDirectionReading } from '../../../shared/routeCardRowValue';

// #2103 (CIV-3800 B): rows whose direction filter value is null. Each fixture is a real row's fields for the period (release
// mx63dz93), with the schedule's own arrivals at the row's reading stop beside it (GTFS check, CIV-3800).
const row = (period: string, f: Record<string, unknown>) => ({
  directionFilterHeadwayByPeriod: { [period]: null },
  ...f,
}) as unknown as ShapeProperties;

describe('a direction row with no filter value of its own reads its own arrivals (#2103)', () => {
  it('Brownsville 2 weekday evening: arrivals 7:20, 7:50, 8:20 read every 30 until 8:20 PM', () => {
    const d = row('evening', {
      tier: '30', headwayByPeriod: { evening: 30 }, headwayByPeriodSustained: { evening: true }, periodCoverageHeadway: { evening: 160 },
      maxGapByPeriod: { evening: 30 }, departuresByHour: { 19: 2, 20: 1 }, rowOwnArrivalsByPeriod: { evening: 3 },
      rowPeriodEdge: { evening: { until: 1220, every: 30 } },
    });
    expect(ownDirectionReading(d, 'evening')).toEqual({ every: 30, words: 'every 30 min until 8:20 PM' });
  });

  it('RideOn 58 Sunday to Lakeforest: arrivals 7:08, 7:53, 8:38 read every 45 until 8:38 PM', () => {
    const d = row('evening', {
      tier: '60', headwayByPeriod: { evening: 45 }, headwayByPeriodSustained: { evening: true }, periodCoverageHeadway: { evening: 142 },
      maxGapByPeriod: { evening: 45 }, departuresByHour: { 19: 2, 20: 1 }, rowOwnArrivalsByPeriod: { evening: 3 },
      rowPeriodEdge: { evening: { until: 1238, every: 45 } },
    });
    expect(ownDirectionReading(d, 'evening')).toEqual({ every: 45, words: 'every 45 min until 8:38 PM' });
  });

  it('STM 460 "Ouest" evening: arrivals 7:20, 7:47, 8:13 (gaps 27, 26) read every 27 until 8:13 PM', () => {
    const d = row('evening', {
      tier: '30', headwayByPeriod: { evening: 27 }, headwayByPeriodSustained: { evening: true }, periodCoverageHeadway: { evening: 167 },
      maxGapByPeriod: { evening: 27 }, departuresByHour: { 19: 2, 20: 1 }, rowOwnArrivalsByPeriod: { evening: 3 },
      rowPeriodEdge: { evening: { until: 1213, every: 27 } },
    });
    expect(ownDirectionReading(d, 'evening')).toEqual({ every: 27, words: 'every 27 min until 8:13 PM' });
  });

  it('Miami HIAMAR weekday evening: four arrivals (7:00, 7:50, 8:15, 8:45) read every 30 until 8:45 PM, as a normal row with them would', () => {
    const d = row('evening', {
      tier: '60', headwayByPeriod: { evening: 30 }, headwayByPeriodSustained: { evening: true }, periodCoverageHeadway: { evening: 135 },
      maxGapByPeriod: { evening: 50 }, departuresByHour: { 19: 2, 20: 2 }, rowOwnArrivalsByPeriod: { evening: 4 },
      rowPeriodEdge: { evening: { until: 1245, every: 30 } },
    });
    expect(ownDirectionReading(d, 'evening')).toEqual({ every: 30, words: 'every 30 min until 8:45 PM' });
  });

  it('MVTA 465 weekday AM to UMN: 7 own buses read every 22 from 6:43 AM', () => {
    const d = row('amPeak', {
      tier: '30', headwayByPeriod: { amPeak: 22 }, headwayByPeriodSustained: { amPeak: false }, periodCoverageHeadway: { amPeak: 43 },
      maxGapByPeriod: { amPeak: 35 }, headwayRangeByPeriod: { amPeak: { min: 13, max: 28 } }, departuresByHour: { 6: 2, 7: 2, 8: 3 },
      rowOwnArrivalsByPeriod: { amPeak: 7 }, rowPeriodEdge: { amPeak: { from: 403, every: 22 } },
    });
    expect(ownDirectionReading(d, 'amPeak')).toEqual({ every: 22, words: 'every 22 min from 6:43 AM' });
  });

  it('Muncie Riverside weekday AM to Mits Station: every 33 from 7:34 AM', () => {
    const d = row('amPeak', {
      tier: '30', headwayByPeriod: { amPeak: 33 }, headwayByPeriodSustained: { amPeak: false }, periodCoverageHeadway: { amPeak: 94 },
      maxGapByPeriod: { amPeak: 36 }, headwayRangeByPeriod: { amPeak: { min: 30, max: 30 } }, departuresByHour: { 7: 1, 8: 2 },
      rowOwnArrivalsByPeriod: { amPeak: 3 }, rowPeriodEdge: { amPeak: { from: 454, every: 33 } },
    });
    expect(ownDirectionReading(d, 'amPeak')).toEqual({ every: 33, words: 'every 33 min from 7:34 AM' });
  });

  it('Cat-Savannah 25 evening: every 25 until the last trip, never the 122 wait to the period\'s end', () => {
    const d = row('evening', {
      tier: '60', headwayByPeriod: { evening: 25 }, headwayByPeriodSustained: { evening: false }, periodCoverageHeadway: { evening: 122 },
      maxGapByPeriod: { evening: 30 }, departuresByHour: { 18: 3, 19: 2, 20: 3 }, rowOwnArrivalsByPeriod: { evening: 5 },
      rowPeriodEdge: { evening: { until: 1258, every: 25 } },
    });
    expect(ownDirectionReading(d, 'evening')).toEqual({ every: 25, words: 'every 25 min until 8:58 PM' });
  });

  it('an unsteady period with no words of its own reads no number, never the wait to the period\'s end', () => {
    const d = row('evening', {
      tier: '60', headwayByPeriod: { evening: 25 }, headwayByPeriodSustained: { evening: false }, periodCoverageHeadway: { evening: 122 },
      maxGapByPeriod: { evening: 30 }, departuresByHour: { 18: 3, 19: 2, 20: 3 }, rowOwnArrivalsByPeriod: { evening: 5 },
    });
    expect(ownDirectionReading(d, 'evening')).toBeNull();
  });

  it('fewer than MIN_SCHEDULE_DEPARTURES own arrivals in the period reads no number', () => {
    const d = row('evening', {
      tier: '30', headwayByPeriod: { evening: 30 }, headwayByPeriodSustained: { evening: true }, periodCoverageHeadway: { evening: 90 },
      maxGapByPeriod: { evening: 30 }, departuresByHour: { 19: 2 }, rowOwnArrivalsByPeriod: { evening: 2 },
      rowPeriodEdge: { evening: { until: 1220, every: 30 } },
    });
    expect(ownDirectionReading(d, 'evening')).toBeNull();
  });
});

describe('a row with no list of its own never reads the stop\'s hours (#2103)', () => {
  // Yakima 2 "to City Hall" weekday midday: one loop, no direction or headsign in the feed, so the pipeline gives the row the stop's
  // all-headsign list (departuresByHour 12 in midday, the other direction's). Its own trips are 6:00 and 6:45 AM. No field, no number.
  const yakima = row('midday', {
    tier: '30', headwayByPeriod: { midday: 30 }, headwayByPeriodSustained: { midday: true }, periodCoverageHeadway: { midday: 30 },
    maxGapByPeriod: { midday: 30 }, departuresByHour: { 9: 2, 10: 2, 11: 2, 12: 2, 13: 2, 14: 2 },
  });

  it('Yakima 2 "to City Hall" midday reads no number', () => {
    expect(ownDirectionReading(yakima, 'midday')).toBeNull();
  });

  it('guard: the reader never falls back to departuresByHour for a row that has no own-arrivals field', () => {
    const source = readFileSync(new URL('../../../shared/routeCardRowValue.ts', import.meta.url), 'utf8');
    const body = source.slice(source.indexOf('export function ownDirectionReading'), source.indexOf('export function routeCardRowValue'))
      .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    expect(body).toContain('rowOwnArrivalsByPeriod');
    expect(body).not.toContain('departuresByHour');
  });
});
