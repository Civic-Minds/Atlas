import { describe, expect, it } from 'vitest';
import { branchEndOverride, type BranchEndOverride } from '../branchEnds';

// #1719: TTC 501 toward Long Branch ends at Long Branch Loop (5511), not Humber Loop (6523) where its all-day stops end.
const ttc: BranchEndOverride[] = [{ route: '501', headsign: 'Long Branch', from: '6523', to: '5511' }];

describe('branchEndOverride (#1719)', () => {
  it('gives the checked end for the listed row', () => {
    expect(branchEndOverride(ttc, { routeShortName: '501', headsign: 'Long Branch' }, ['6813', '6523'])).toBe('5511');
  });

  it('leaves every other row alone', () => {
    expect(branchEndOverride(ttc, { routeShortName: '501', headsign: 'Humber' }, ['6813', '6523'])).toBeUndefined();
    expect(branchEndOverride(ttc, { routeShortName: '504', headsign: 'Long Branch' }, ['6813', '6523'])).toBeUndefined();
    expect(branchEndOverride(undefined, { routeShortName: '501', headsign: 'Long Branch' }, ['6813', '6523'])).toBeUndefined();
  });

  it('switches itself off once the stop list no longer ends where it did', () => {
    expect(branchEndOverride(ttc, { routeShortName: '501', headsign: 'Long Branch' }, ['6813', '5511'])).toBeUndefined();
    expect(branchEndOverride(ttc, { routeShortName: '501', headsign: 'Long Branch' }, ['6813', '7000'])).toBeUndefined();
    expect(branchEndOverride(ttc, { routeShortName: '501', headsign: 'Long Branch' }, [])).toBeUndefined();
  });
});
