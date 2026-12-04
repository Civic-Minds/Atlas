import { describe, expect, it } from 'vitest';
import type { ShapeProperties } from '../../hooks/useIntervalStats';
import { rowStretchRunByOthers } from '../../../shared/stretchCard';
import { noTripsInPeriodGroups, type CardGroup, type CardRow } from '../../../shared/routeCardRows';
import { noServiceInPeriodText } from '../../../shared/noticeCopy';
import { formatPeriodRangeLong, TIME_PERIODS } from '../../../shared/config';

// CIV-3808: RIPTA 20 inbound. Two origins run one headsign over one main stretch. For every other agency a second pattern under the
// same headsign is the pooled main stretch's (#1185, TTC 29); only the rows the pipeline stamped (the agency's convergingOriginRows)
// are told apart by origin, so the main row reads its own trips and the Shared stretch row reads the pooled ones.
describe('originRowOwnTrips: an origin row of a named direction reads its own trips', () => {
  const main = { headsign: 'Kennedy Plaza', routeVariant: 'from TF Green Airport', stretchRole: 'main', stretchIndex: 0, stretchCovers: ['main'], headwayByPeriod: { pmPeak: 30 } } as unknown as ShapeProperties;
  const origin = { headsign: 'Kennedy Plaza', routeVariant: 'from Job Lot', stretchRole: 'tail', stretchIndex: 1, stretchCovers: ['main', 1], headwayByPeriod: { pmPeak: 30 } } as unknown as ShapeProperties;

  it('unstamped rows with one headsign stay the pooled main stretch\'s', () => {
    expect(rowStretchRunByOthers(main, [main, origin], 'pmPeak')).toBe(false);
  });

  it('stamped rows read their own trips', () => {
    const a = { ...main, originRowOwnTrips: true } as ShapeProperties, b = { ...origin, originRowOwnTrips: true } as ShapeProperties;
    expect(rowStretchRunByOthers(a, [a, b], 'pmPeak')).toBe(true);
  });

  it('an origin with no trips in the period runs nothing there', () => {
    const a = { ...main, originRowOwnTrips: true } as ShapeProperties, b = { ...origin, originRowOwnTrips: true, headwayByPeriod: {} } as ShapeProperties;
    expect(rowStretchRunByOthers(a, [a, b], 'pmPeak')).toBe(false);
  });
});

// CIV-3808: an origin row with no trips of its own in the period keeps its row beside rows that show a figure, and reads the
// period's no-trips words (CIV-3800's source), not "Irregular".
describe('noTripsInPeriodGroups: an origin row with no trips of its own in the period', () => {
  const evening = TIME_PERIODS.find(p => p.key === 'evening')!;
  const words = noServiceInPeriodText(formatPeriodRangeLong(evening.startHour, evening.endHour));
  const row = (label: string, feature: Record<string, unknown>, value: Record<string, unknown>): CardRow => ({
    label, night: false, feature: feature as unknown as ShapeProperties,
    display: () => ({ value, singleLine: false }),
  } as unknown as CardRow);
  const group = (rows: CardRow[]) => ({ rows, spanRows: [], shared: { headway: 30 }, hasVisibleRows: true }) as unknown as CardGroup;
  const ownByHour = { 8: 1, 9: 1, 12: 1 };

  it('keeps the row and reads the no-trips words', () => {
    const airport = row('from TF Green Airport', { originRowOwnTrips: true, departuresInDay: 7, departuresByHour: ownByHour }, { headway: null, isLimited: true });
    const jobLot = row('from Job Lot', { originRowOwnTrips: true, departuresInDay: 31, departuresByHour: { ...ownByHour, 20: 3 } }, { headway: 30, isLimited: false });
    const [out] = noTripsInPeriodGroups([group([airport, jobLot])], 'evening');
    expect(out.rows).toHaveLength(2);
    const d = out.rows[0].display(null);
    expect(d.limitedLabel).toBe(words);
    expect(d.value.isLimited).toBe(true);
    expect(out.rows[1].display(null).limitedLabel).toBeUndefined();
  });

  it('leaves a row with trips of its own, and a row the pipeline did not stamp, as they were', () => {
    const own = row('from TF Green Airport', { originRowOwnTrips: true, departuresInDay: 7, departuresByHour: { 20: 3 } }, { headway: null, isLimited: true });
    const plain = row('to Kennedy Plaza', { departuresInDay: 7, departuresByHour: ownByHour }, { headway: 30, isLimited: false });
    const [out] = noTripsInPeriodGroups([group([own, plain])], 'evening');
    expect(out.rows[0].display(null).limitedLabel).toBeUndefined();
    expect(out.rows[1].display(null).limitedLabel).toBeUndefined();
  });
});
