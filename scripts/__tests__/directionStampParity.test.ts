import { describe, it, expect } from 'vitest';
import { stampDirectionReadings } from '../../pipeline/directionReadingStamp';
import { stampParity } from '../audit/directionStampParity';
import { TIME_PERIODS } from '../../shared/config';
import { pickTileRouteProperties } from '../../shared/pmtilesProps';

// CIV-3885 (refactor P4-b): the pipeline's stamp equals the app's own figure for every direction-period, the card reading the
// stamp shows what it shows without it, and the stamp stays out of tiles. Fixture: OC Transpo 40 southbound, two branches on
// one main stretch (as src/utils/__tests__/routeCardStampedHeadline.test.ts), plus a northbound direction with one line.
const meta = {
  main: { stops: 20, refStop: 's', trips: 40, period: { amPeak: 10, midday: 15, pmPeak: 30, evening: 30, late: 109 }, noRegular: [], edge: { late: { until: 1451, every: 30 } } },
  tails: [],
};
const pieceReadings = {
  pieces: [
    { kind: 'trunk', index: 0, stopCount: 4, refStop: 'm', periods: { amPeak: { t: 'reading', v: 10 }, midday: { t: 'reading', v: 15 }, pmPeak: { t: 'reading', v: 30 }, evening: { t: 'reading', v: 30 }, late: { t: 'tail', v: 109, until: 1451, every: 30 } } },
    { kind: 'branch', index: 0, stopCount: 2, refStop: 'd', periods: { amPeak: { t: 'reading', v: 20 }, midday: { t: 'reading', v: 30 }, pmPeak: { t: 'reading', v: 30 }, evening: { t: 'reading', v: 30 }, late: { t: 'tail', v: 94, until: 1466, every: 30 } } },
  ],
};
const branch = (headsign: string, stretchRole: 'main' | 'tail', byPeriod: Record<string, number>) => ({
  routeId: '40', directionId: 1, day: 'Weekday', tier: '30', headway: 30, routeShortName: '40', routeLongName: 'Elmvale',
  headsign, headwayByPeriod: byPeriod, stretchRole, stretchIndex: 0, stretchMeta: meta, pieceReadings,
  stopOrder: stretchRole === 'main' ? ['a', 'm', 'b', 'c'] : ['a', 'm', 'b', 'd'],
});
const north = { routeId: '40', directionId: 0, day: 'Weekday', tier: '30', headway: 30, routeShortName: '40', routeLongName: 'Elmvale', headsign: 'Downtown', headwayByPeriod: { amPeak: 30, midday: 30, pmPeak: 30, evening: 30, late: 60 }, stopOrder: ['x', 'y'] };
const make = () => [
  branch('Elmvale', 'main', { amPeak: 20, midday: 30, pmPeak: 30, evening: 30, late: 30 }),
  branch('Greenboro', 'tail', { amPeak: 20, midday: 30, pmPeak: 30, evening: 30, late: 30 }),
  north,
].map(properties => ({ type: 'Feature', properties: { ...properties }, geometry: null }) as unknown as GeoJSON.Feature);

describe('stamped directionReading equals the app\'s own compute (CIV-3885)', () => {
  const features = make();
  const result = stampDirectionReadings(features as never, 'oc');
  const roundTripped = JSON.parse(JSON.stringify(features)) as GeoJSON.Feature[];
  const stampOf = (f: GeoJSON.Feature) => (f.properties as { directionReading?: Record<string, { headway: number } | null> }).directionReading!;

  it('stamps every feature with all six period keys', () => {
    expect(result.firstError).toBeUndefined();
    expect(result.stamped).toBe(3);
    for (const f of roundTripped) expect(Object.keys(stampOf(f)).sort()).toEqual(TIME_PERIODS.map(p => p.key).sort());
  });

  it('puts the same value on every feature of a direction, and a number where the card has a line', () => {
    expect(stampOf(roundTripped[0])).toEqual(stampOf(roundTripped[1]));
    expect(Object.values(stampOf(roundTripped[0])).some(v => v != null)).toBe(true);
  });

  it('equals the app\'s own figure on every direction-period, and the card reads it to the same result', () => {
    const r = stampParity('oc', roundTripped, [] as never);
    expect(r.directionPeriods).toBeGreaterThan(0);
    expect(r.mismatches).toEqual([]);
    expect(r.unstamped).toBe(0);
    expect(r.cardReadFromStamp).toBeGreaterThan(0);
    expect(r.cardMismatches).toEqual([]);
  });

  it('is caught when a stamp is wrong', () => {
    const wrong = JSON.parse(JSON.stringify(roundTripped)) as GeoJSON.Feature[];
    const period = TIME_PERIODS.map(p => p.key).find(k => stampOf(wrong[0])[k] != null)!;
    for (const f of wrong.slice(0, 2)) stampOf(f)[period] = { headway: stampOf(f)[period]!.headway + 7 };
    expect(stampParity('oc', wrong, [] as never).mismatches.length).toBeGreaterThan(0);
  });

  it('stays out of tiles', () => {
    expect(pickTileRouteProperties({ ...roundTripped[0].properties })).not.toHaveProperty('directionReading');
  });
});
