import { describe, expect, it } from 'vitest';
import type { ShapeProperties, TimePeriod } from '../../hooks/useIntervalStats';
import { PERIOD_KEYS } from '../../../shared/rules/periods';
import { buildDirectionGroups } from '../../../shared/routeCardDirectionGroups';
import { buildRouteCardModel, reportRowValueText } from '../../../shared/routeCardRows';
import { rowReadsPeriodEdge } from '../../../shared/effectiveHeadway';
import { buildCurrentRoute } from '../../../shared/routeCardRoute';
import { buildRouteFacts } from '../../../shared/routeFacts';
import oc40json from './fixtures/octranspo-40-weekday-civ3911.json';

/**
 * CIV-3911 (Ryan, 2026-12-03, "1"): a branch row never repeats the Shared stretch line's words. OC Transpo 40 toward
 * Greenboro, weekday, from the published release (geometry left out): Elmvale's row is on the shared part, and read
 * "every 15 min, with one 32 min gap" under a Shared stretch line with those very words, though Elmvale's own buses come
 * about every 31.
 *
 * #2169: the card is built the way the route card builds it (buildCurrentRoute, which reads each row at the map's stop,
 * CIV-3676). Built from the raw release rows, this passed while the real card still repeated the line's words.
 */
const layers = { octranspo: oc40json as unknown as GeoJSON.FeatureCollection };
const first = (oc40json as unknown as GeoJSON.FeatureCollection).features[0].properties as unknown as ShapeProperties;
const routeKey = buildRouteFacts({ ...first, agencySlug: 'octranspo' } as ShapeProperties).key;

function card(period: TimePeriod) {
  const current = buildCurrentRoute(routeKey, layers, 'Weekday', period)!;
  return buildRouteCardModel({
    directions: current.directions, routeShortName: '40', routeLongName: '', directionGroups: buildDirectionGroups(current, period),
    agencyFeatures: undefined, period, maxHeadway: Infinity, nightView: false, stableColors: false, hideSpan: false,
  });
}
const toGreenboro = (period: TimePeriod) => card(period).groups.find(g => g.dirId === 1)!;

describe('CIV-3911: a row under a Shared stretch line never repeats its words', () => {
  it('#2169: the card reads its rows at the map\'s stop, as the route card does', () => {
    expect(card('pmPeak').groups.flatMap(g => g.rows).some(r => (r.feature.stretchRowPeriods ?? []).length > 0)).toBe(true);
  });

  it('OC Transpo 40 toward Greenboro, weekday PM: the line keeps its words, Elmvale reads its own buses', () => {
    const g = toGreenboro('pmPeak');
    expect(g.shared?.edgeText).toMatch(/with one 32 min gap/);
    const elmvale = g.rows.find(r => r.feature.headsign === 'Elmvale')!;
    expect(reportRowValueText(elmvale)).not.toBe(g.shared!.edgeText);
    expect(reportRowValueText(elmvale)).toMatch(/^every 3\d min/);
  });

  // A row whose own late start or early end is the same as the line's keeps it: those are its own buses' words (OC 40 Late,
  // Elmvale alone "every 30 min until 12:11 AM").
  it('guard: no main row on this route shows the Shared stretch line\'s words, any period, unless they are its own', () => {
    for (const period of PERIOD_KEYS) {
      for (const g of card(period).groups) {
        if (!g.shared?.edgeText) continue;
        for (const r of g.rows) {
          if (r.night || r.feature.stretchRole !== 'main' || rowReadsPeriodEdge(r.feature, period)) continue;
          expect(r.display(null).value.edgeText, `${period} ${r.label}`).not.toBe(g.shared.edgeText);
        }
      }
    }
  });
});
