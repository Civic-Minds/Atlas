/** CIV-3209: the one-off superseding write for each agency's latest History period (history-v2-supersede.ts). */
import { describe, expect, it } from 'vitest';
import type { HistoryV2Sidecar } from '../../shared/historyV2.js';
import { assertSupersedingApproved, latestPublished, planSupersede } from '../history-v2-supersede.js';

const sc = (periodKey: string, refDate: string, late: number): HistoryV2Sidecar => ({
  version: 2, slug: 'ttc', periodKey, refDate,
  routes: { '504': { rep: { h: 10, p: { midday: 10, late } } }, '505': { rep: { h: 12 } } },
});

describe('history-v2-supersede (CIV-3209)', () => {
  it('reads the period History shows: the latest refDate', () => {
    expect(latestPublished([sc('20261231', '20261104', 61), sc('20260905', '20260610', 20)])?.periodKey).toBe('20261231');
    expect(latestPublished([])).toBeUndefined();
  });

  it('plans one superseding sidecar for the 504 (Late 61 -> 10, all-day unchanged)', () => {
    const plan = planSupersede('ttc', sc('20261231', '20261104', 61), sc('20261231', '20261104', 10));
    expect(plan.key).toBe('history-v2-superseding/ttc/20261231/20261104.json');
    expect(plan.changed.map(c => c.route)).toEqual(['504']);
    expect(plan.changed[0].before).toEqual({ rep: { h: 10, p: { midday: 10, late: 61 } }, sat: undefined, sun: undefined });
    expect(plan.changed[0].after).toMatchObject({ rep: { p: { late: 10 } } });
  });

  it('same figures plan nothing; a rebuild of another period is refused', () => {
    expect(planSupersede('ttc', sc('20261231', '20261104', 61), sc('20261231', '20261111', 61))).toMatchObject({ key: null, changed: [], note: 'same figures, nothing to write' });
    expect(planSupersede('ttc', sc('20261231', '20261104', 61), sc('20260905', '20261104', 10)).key).toBeNull();
    expect(planSupersede('ttc', sc('20261231', '20261104', 61), undefined).note).toMatch(/no rebuilt sidecar/);
  });

  it('writes only for an agency the ticket lists', () => {
    expect(() => assertSupersedingApproved('CIV-3209', 'ttc')).not.toThrow();
    expect(() => assertSupersedingApproved('CIV-3209', 'mbta')).toThrow(/not approved/);
    expect(() => assertSupersedingApproved(undefined, 'ttc')).toThrow(/not approved/);
  });
});
