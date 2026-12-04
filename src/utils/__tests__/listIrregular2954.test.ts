import { describe, expect, it } from 'vitest';
import { PERIOD_KEYS } from '../../../shared/rules/periods';
import { IRREGULAR_PERIOD_SHORT_LABEL } from '../../../shared/noticeCopy';
import { tierOfHeadway } from '../../../shared/colors';
import { routeReading } from '../../../shared/routeReading';
import fixture from './fixtures/listIrregular-2954.json';
import follows3210 from './fixtures/listFollowsMap-3210.json';
import type { ShapeProperties } from '../../hooks/useIntervalStats';

/**
 * CIV-2954 (Ryan, 2026-11-30, "1"; "why does it say every 30 if it's not every 30"): where the map grades a route past its
 * last tier (grey) because one direction is too thin for a number, the list reads "Irregular", not the other direction's
 * faster number alone. Rows from the published release.
 */
const rowsOf = (data: unknown, k: string) => (data as Record<string, unknown[]>)[k] as unknown as ShapeProperties[];

describe('a list row never shows a number the map grades Irregular (CIV-2954)', () => {
  it('OC Transpo 92 weekday PM peak: map grey, list "Irregular" (was "every 30 min", the one direction that runs)', () => {
    const r = routeReading(rowsOf(fixture, 'octranspo-92-Weekday'), 'pmPeak');
    expect(tierOfHeadway(r.wait)).toBe('infrequent');
    expect(r.list.noRegular).toBe(true);
    expect(r.list.headway).toBeNull();
    expect(r.text()).toBe(IRREGULAR_PERIOD_SHORT_LABEL);
  });

  it('legitimate: OC Transpo 92 weekday midday keeps its number (both directions are slow, the map and list agree)', () => {
    const r = routeReading(rowsOf(fixture, 'octranspo-92-Weekday'), 'midday');
    expect(r.list.noRegular).toBeFalsy();
    expect(tierOfHeadway(r.list.headway)).toBe(tierOfHeadway(r.wait));
  });

  it('guard: where the map grade is grey, a plain list number is never in a faster tier', () => {
    const sets: Array<[unknown, string[]]> = [
      [fixture, Object.keys(fixture)],
      [follows3210, Object.keys(follows3210)],
    ];
    let greyRows = 0;
    for (const [data, keys] of sets) for (const k of keys) for (const period of PERIOD_KEYS) {
      const r = routeReading(rowsOf(data, k), period);
      if (r.wait == null || tierOfHeadway(r.wait) !== 'infrequent') continue;
      greyRows++;
      // A range, words naming a time or gap, and a period edge keep their own readings (only a plain number is guarded).
      if (r.list.noRegular || r.list.headway == null || r.list.sharedHeadway != null || r.list.edgeText != null) continue;
      expect(tierOfHeadway(r.list.headway), `${k} ${period}: list "${r.text()}" beside a grey map`).toBe('infrequent');
    }
    expect(greyRows).toBeGreaterThan(0);
  });
});
