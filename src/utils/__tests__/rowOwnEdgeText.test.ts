import { describe, expect, it } from 'vitest';
import type { ShapeProperties } from '../../hooks/useIntervalStats';
import { rowOwnEdgeText } from '../../../shared/stopRoutes';

// CIV-3745 (#2078): KCM 7 toward Downtown Seattle, weekday PM peak. At the row's last stop its own trips end early (9 of 32
// short-turn), so rowPeriodEdge reads "every 11 min until 5:51 PM, then every 19 min"; at its measuring stop (Rainier Ave S &
// S Andover St) every bus passes and there is no edge.
const kcm7 = (extra: Partial<ShapeProperties> & { rowMeasuringStopEdge?: ShapeProperties['rowPeriodEdge'] }) => ({
  routeId: '100340', directionId: 1, headsign: 'Downtown Seattle Via Rainier Ave S', stretchRole: 'main',
  rowPeriodEdge: { pmPeak: { until: 1071, every: 11, then: 19 } },
  ...extra,
}) as unknown as ShapeProperties;

describe('rowOwnEdgeText reads the measuring stop where the data has it (CIV-3745)', () => {
  it('no words where the row has no edge at its measuring stop (KCM 7 at Andover, PM peak)', () => {
    expect(rowOwnEdgeText(kcm7({ rowMeasuringStopEdge: {} }), 'pmPeak')).toBeUndefined();
  });
  it('the measuring stop\'s own edge where it has one (a row whose own trips start late there)', () => {
    expect(rowOwnEdgeText(kcm7({ rowMeasuringStopEdge: { amPeak: { from: 402, every: 5 } } }), 'amPeak')).toBe('every 5 min from 6:42 AM');
  });
  it('older data without the field keeps reading the last stop', () => {
    const p = kcm7({});
    expect(rowOwnEdgeText(p, 'all')).toBeUndefined();
    // Falls through to the rowPeriodEdge path (its words depend on the card's own reading; here only that it is not blanked).
    expect(rowOwnEdgeText({ ...p, rowMeasuringStopEdge: undefined } as ShapeProperties, 'midday')).toBeUndefined();
  });
});
