/**
 * CIV-3616 (refactor Phase 0, CIV-3534 §3): where the route card and its hour chart disagree on real routes. For each
 * weekday route, direction and period, a direction whose branches share a trunk shows one "Shared stretch" figure on
 * the card (or its main row's, CIV-995 Q2); each hour of that period on the chart should read the same figure (CIV-3515,
 * CIV-1447 "lists must match the card"). Returns the disagreeing direction-periods with the hours that differ.
 *
 * Read-only. Used by the parity baseline test (scripts/__tests__/readingParity.test.ts, over a committed fixture) and by
 * `tsx scripts/audit/reading-parity.mts <agency json>...` over a whole release.
 */
import type { ShapeProperties, TimePeriod } from '../../src/hooks/useIntervalStats';
import { SPARKLINE_HOURS, TIME_PERIODS, periodKeyForHour } from '../../shared/config';
import { buildDirectionGroups } from '../../src/utils/routeCardDirectionGroups';
import { buildRouteCardModel, sharedStretchByPeriod } from '../../src/utils/routeCardRows';
import { routeCardDirectionOrder } from '../../src/utils/routeCardRoute';
import { directionHourSeries } from '../../src/utils/hourChartModel';
import { shouldShowTrunkSummary } from '../../src/utils/routeCardTrunk';

export interface ReadingDisagreement {
  /** `<agency> <route> dir <n> <period>` */
  key: string;
  routeId: string;
  card: number;
  /** hour -> the chart's value where it differs from the card's */
  hours: Record<number, number>;
}

const PERIODS = TIME_PERIODS.map(p => p.key as TimePeriod);

/** One agency's weekday route features (a release agency file's `properties`, already normalized). */
export function cardChartDisagreements(slug: string, features: readonly ShapeProperties[]): ReadingDisagreement[] {
  const byRoute = new Map<string, ShapeProperties[]>();
  for (const p of features) {
    if (p.day !== 'Weekday') continue;
    const id = String(p.routeId);
    (byRoute.get(id) ?? byRoute.set(id, []).get(id)!).push(p);
  }
  const out: ReadingDisagreement[] = [];
  for (const [routeId, feats] of [...byRoute].sort(([a], [b]) => a.localeCompare(b))) {
    const name = feats[0].routeShortName || feats[0].routeLongName || routeId;
    const directionsFor = (p: TimePeriod) => routeCardDirectionOrder(feats, p);
    const routeFor = (p: TimePeriod) => { const directions = directionsFor(p); return { routeShortName: directions[0]?.routeShortName ?? null, routeLongName: directions[0]?.routeLongName ?? null, directions }; };
    const groupsFor = (p: TimePeriod) => buildDirectionGroups(routeFor(p), p);
    const sharedIn = sharedStretchByPeriod({ directions: feats, maxHeadway: Infinity, nightView: false, groupsFor });
    for (const period of PERIODS) {
      if (period === 'all') continue;
      let model;
      try {
        model = buildRouteCardModel({ ...routeFor(period), directionGroups: groupsFor(period), period, maxHeadway: Infinity, nightView: false, stableColors: false, hideSpan: false });
      } catch { continue; }
      for (const group of groupsFor(period)) {
        if (group.realTier.length < 2 || !shouldShowTrunkSummary(group.realTier, period)) continue;
        const shown = model.groups.find(g => g.dirId === group.dirId);
        if (!shown) continue;
        const mainValue = shown.rows.find(r => r.feature.stretchRole === 'main')?.display(null).value;
        const card = shown.shared
          ? shown.shared.edgeEvery ?? shown.shared.headway
          : mainValue && !mainValue.isLimited ? mainValue.trunkHeadway ?? mainValue.headway ?? null : null;
        if (card == null) continue;
        const series = directionHourSeries(group, period, SPARKLINE_HOURS, sharedIn);
        const hours: Record<number, number> = {};
        for (const h of SPARKLINE_HOURS) {
          if (periodKeyForHour(h) !== period) continue;
          const v = series[h];
          if (v != null && v !== card) hours[h] = v;
        }
        if (Object.keys(hours).length) out.push({ key: `${slug} ${name} dir ${group.dirId} ${period}`, routeId, card, hours });
      }
    }
  }
  return out;
}
