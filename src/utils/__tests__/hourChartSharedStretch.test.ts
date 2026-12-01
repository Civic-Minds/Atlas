import { describe, it, expect } from 'vitest';
import type { ShapeProperties, TimePeriod } from '../../hooks/useIntervalStats';
import { SPARKLINE_HOURS, TIME_PERIODS, periodKeyForHour } from '../../../shared/config';
import { buildDirectionGroups } from '../routeCardDirectionGroups';
import { buildRouteCardModel, sharedStretchByPeriod } from '../routeCardRows';
import { directionHourSeries } from '../hourChartModel';
import { groupTrunkHeadway } from '../routeCardTrunk';

// CIV-3515 (OC Transpo 40 southbound, weekday): the hour chart read the branches' waits added up (two every 30 = every 15, 4 an
// hour) beside the card's "Shared stretch every 30" (2 an hour). The chart reads the card's own number for each hour's period.
const meta = {
  main: { stops: 20, refStop: 's', trips: 40, period: { amPeak: 10, midday: 15, pmPeak: 30, evening: 30, late: 109 }, noRegular: [], edge: { late: { until: 1451, every: 30 } } },
  tails: [],
};
// The trunk's own reading per period (CIV-1959 pieceReadings), which the card's Shared stretch line shows: the OC 40 evening trunk is every 30.
const pieceReadings = {
  pieces: [
    { kind: 'trunk', index: 0, stopCount: 4, refStop: 'm', periods: { amPeak: { t: 'reading', v: 10 }, midday: { t: 'reading', v: 15 }, pmPeak: { t: 'reading', v: 30 }, evening: { t: 'reading', v: 30 }, late: { t: 'tail', v: 109, until: 1451, every: 30 } } },
    { kind: 'branch', index: 0, stopCount: 2, refStop: 'd', periods: { amPeak: { t: 'reading', v: 20 }, midday: { t: 'reading', v: 30 }, pmPeak: { t: 'reading', v: 30 }, evening: { t: 'reading', v: 30 }, late: { t: 'tail', v: 94, until: 1466, every: 30 } } },
  ],
};
const branch = (headsign: string, stretchRole: 'main' | 'tail', byPeriod: Partial<Record<string, number>>): ShapeProperties => ({
  routeId: '40', directionId: 1, tier: '30', headway: 30, routeShortName: '40', routeLongName: 'Elmvale',
  headsign, headwayByPeriod: byPeriod, stretchRole, stretchIndex: 0, stretchMeta: meta, pieceReadings,
  stopOrder: stretchRole === 'main' ? ['a', 'm', 'b', 'c'] : ['a', 'm', 'b', 'd'],
} as ShapeProperties);
const directions = [
  branch('Elmvale', 'main', { amPeak: 20, midday: 30, pmPeak: 30, evening: 30, late: 30 }),
  branch('Greenboro', 'tail', { amPeak: 20, midday: 30, pmPeak: 30, evening: 30, late: 30 }),
];

const periods = TIME_PERIODS.map(p => p.key as TimePeriod);
const route = { routeShortName: '40', routeLongName: 'Elmvale', directions };
const groupsFor = (p: TimePeriod) => buildDirectionGroups(route, p);
const sharedIn = sharedStretchByPeriod({ directions, maxHeadway: Infinity, nightView: false, groupsFor });
// What the card shows for the shared stretch: its "Shared stretch" line, or, when the main row already reads that number (CIV-995 Q2:
// never twice), the main row's own.
const cardShared = (p: TimePeriod) => {
  const group = buildRouteCardModel({
    ...route, directionGroups: groupsFor(p), period: p, maxHeadway: Infinity, nightView: false, stableColors: false, hideSpan: false,
  }).groups.find(g => g.dirId === 1);
  if (!group) return null;
  if (group.shared) return group.shared.edgeEvery ?? group.shared.headway;
  const main = group.rows.find(r => r.feature.stretchRole === 'main')?.display(null).value;
  return main && !main.isLimited ? main.trunkHeadway ?? main.headway ?? null : null;
};

const lateGroup = () => groupsFor('late').find(g => g.dirId === 1)!;

describe('hour chart vs the card\'s Shared stretch (CIV-3515)', () => {
  it('OC 40 southbound at 7 PM: the chart reads every 30 (2 an hour), not the branches added up (every 15)', () => {
    const group = groupsFor('evening').find(g => g.dirId === 1)!;
    expect(groupTrunkHeadway(group.realTier, 'evening')).toBe(15);
    expect(cardShared('evening')).toBe(30);
    expect(directionHourSeries(group, 'evening', [19], sharedIn)[19]).toBe(30);
  });

  it('every hour of a multi-branch direction reads the card\'s Shared stretch value for its period, whichever period is selected', () => {
    let checked = 0;
    for (const selected of periods) {
      const group = groupsFor(selected).find(g => g.dirId === 1)!;
      const series = directionHourSeries(group, selected, SPARKLINE_HOURS, sharedIn);
      for (const h of SPARKLINE_HOURS) {
        const pk = periodKeyForHour(h);
        // Only the periods the fixture has trips in (no data, no Shared stretch).
        const shared = pk && pk in meta.main.period ? cardShared(pk as TimePeriod) : null;
        if (shared == null || series[h] == null) continue;
        expect(series[h], `hour ${h}, selected ${selected}`).toBe(shared);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(0);
  });

  it('a period with an edge (OC 40 late, "every 30 min until 12:11 AM"): the chart reads 30, and draws no bar once the line has ended', () => {
    const shown = buildRouteCardModel({
      ...route, directionGroups: groupsFor('late'), period: 'late', maxHeadway: Infinity, nightView: false, stableColors: false, hideSpan: false,
    }).groups.find(g => g.dirId === 1)!.shared;
    expect(shown?.edgeText).toBe('every 30 min until 12:11 AM');
    const series = directionHourSeries(lateGroup(), 'late', [23, 0, 1], sharedIn);
    // 11 PM and the 12 AM hour (it starts before 12:11) read 30; 1 AM starts after the line ends.
    expect(series).toEqual({ 23: 30, 0: 30, 1: null });
  });

  it('without the card\'s value the chart keeps adding the branches up (the fallback)', () => {
    const group = groupsFor('evening').find(g => g.dirId === 1)!;
    expect(directionHourSeries(group, 'evening', [19])[19]).toBe(15);
  });

  it('a one-branch direction is left as it was: no shared value is read for it', () => {
    const one = [directions[1]];
    const g = buildDirectionGroups({ directions: one }, 'evening');
    const series = directionHourSeries(g[0], 'evening', [19], sharedStretchByPeriod({ directions: one, maxHeadway: Infinity, nightView: false, groupsFor: p => buildDirectionGroups({ directions: one }, p) }));
    expect(series[19]).toBe(directionHourSeries(g[0], 'evening', [19])[19]);
  });
});
