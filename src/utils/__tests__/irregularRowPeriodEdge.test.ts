import { describe, expect, it } from 'vitest';
import type { ShapeProperties } from '../../../shared/cardTypes';
import { routeCardDisplayHeadway } from '../../../shared/effectiveHeadway';
import { TIME_PERIODS } from '../../../shared/config';
import { MIN_SCHEDULE_DEPARTURES, SLOW_START_STEADY_RATIO } from '../../../shared/rules/frequency';

// CIV-990: pins the route card's irregular-row rule at period edges, so a refactor of it cannot change what riders see.
// An irregular row (no regular service in the period) loses its number when its longest gap is over
// SLOW_START_STEADY_RATIO times its median, unless it runs in every hour of the period at that median.

const PERIOD = 'overnight' as const;
const window = TIME_PERIODS.find(t => t.key === PERIOD)!;
const hours = Array.from({ length: window.endHour - window.startHour }, (_, i) => window.startHour + i);
const MEDIAN = 20;

function byHours(value: number, runningHours: number[]): Record<number, number | null> {
  return Object.fromEntries(hours.map(h => [h, runningHours.includes(h) ? value : null]));
}

/** An irregular overnight row: no regular service in the period, no own period edge, not a one-gap row. */
function row(overrides: Partial<Record<string, unknown>> = {}): ShapeProperties {
  return {
    routeId: 'N1', directionId: 0, tier: '30', serviceClass: 'regular', headway: MEDIAN,
    headwayByPeriod: { [PERIOD]: MEDIAN },
    directionFilterHeadwayByPeriod: { [PERIOD]: null },
    stretchPeriodOneGap: {},
    maxGapByPeriod: { [PERIOD]: MEDIAN },
    headwayByHour: byHours(MEDIAN, hours),
    maxGapByHour: byHours(MEDIAN, hours),
    routeShortName: 'N1', routeLongName: 'Night', routeType: 3, day: 'Weekday', headsign: 'Downtown',
    ...overrides,
  } as unknown as ShapeProperties;
}

describe('routeCardDisplayHeadway: irregular row at period edges (CIV-990)', () => {
  it('a night row that stops before the period ends loses its number when the edge makes its longest gap long (#1121)', () => {
    const firstHalf = hours.slice(0, hours.length / 2);
    const p = row({
      headwayByHour: byHours(MEDIAN, firstHalf),
      maxGapByHour: byHours(MEDIAN, firstHalf),
      maxGapByPeriod: { [PERIOD]: MEDIAN * SLOW_START_STEADY_RATIO + 1 },
    });
    expect(routeCardDisplayHeadway(p, PERIOD)).toBeNull();
  });

  it('a row that runs every hour at its median keeps its number despite a long gap at the edge', () => {
    const p = row({ maxGapByPeriod: { [PERIOD]: MEDIAN * SLOW_START_STEADY_RATIO + 1 } });
    expect(routeCardDisplayHeadway(p, PERIOD)).toBe(MEDIAN);
  });

  it('a longest gap of exactly the ratio keeps the number (the test is strictly over)', () => {
    const firstHalf = hours.slice(0, hours.length / 2);
    const p = row({
      headwayByHour: byHours(MEDIAN, firstHalf),
      maxGapByHour: byHours(MEDIAN, firstHalf),
      maxGapByPeriod: { [PERIOD]: MEDIAN * SLOW_START_STEADY_RATIO },
    });
    expect(routeCardDisplayHeadway(p, PERIOD)).toBe(MEDIAN);
  });

  it('a row with too few own departures in the period has no number, however short its gap', () => {
    const p = row({ departuresByHour: { [window.startHour]: MIN_SCHEDULE_DEPARTURES - 1 } });
    expect(routeCardDisplayHeadway(p, PERIOD)).toBeNull();
  });

  it('a row with its own period edge is not irregular, so a long edge gap keeps its number', () => {
    const firstHalf = hours.slice(0, hours.length / 2);
    const p = row({
      headwayByHour: byHours(MEDIAN, firstHalf),
      maxGapByHour: byHours(MEDIAN, firstHalf),
      maxGapByPeriod: { [PERIOD]: MEDIAN * SLOW_START_STEADY_RATIO + 1 },
      rowPeriodEdge: { [PERIOD]: { until: 27 * 60 } },
    });
    expect(routeCardDisplayHeadway(p, PERIOD)).toBe(MEDIAN);
  });

  it('a row with regular service in the period is untouched by the rule', () => {
    const firstHalf = hours.slice(0, hours.length / 2);
    const p = row({
      directionFilterHeadwayByPeriod: { [PERIOD]: MEDIAN },
      headwayByHour: byHours(MEDIAN, firstHalf),
      maxGapByHour: byHours(MEDIAN, firstHalf),
      maxGapByPeriod: { [PERIOD]: MEDIAN * SLOW_START_STEADY_RATIO + 1 },
    });
    expect(routeCardDisplayHeadway(p, PERIOD)).toBe(MEDIAN);
  });
});
