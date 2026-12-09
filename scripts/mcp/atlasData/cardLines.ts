import type { ShapeProperties, TimePeriod } from '../../../src/hooks/useIntervalStats';
import { buildDirectionGroups } from '../../../shared/routeCardDirectionGroups';
import { buildRouteCardModel, cardGroupLines } from '../../../shared/routeCardRows';
import { routeCardDirectionOrder } from '../../../shared/routeCardRoute';
import type { RouteRows } from './routes';

/** One direction's lines on the route card for a part of the day: the shared stretch, each branch and each short turn. */
export interface CardLinesDirection { direction: string | null; lines: Array<{ label: string; value: string }> }

/**
 * CIV-4734 (Atlas-Internal#1507): the route card's own lines for one part of the day, per direction, from the card's one
 * model (buildRouteCardModel) and its one line reading (cardGroupLines, the one Live's Scheduled rows and the issue report
 * read), so route_frequency can't give a branch or direction figure the card doesn't (TTC 304 Sunday: each branch's own
 * "every 10 until 8:23 AM"; OC Transpo 62: the shared stretch and Tunney's Pasture lines beside the grade "Irregular").
 * Empty where the card shows no service in the period.
 */
export function cardLinesFor(r: Pick<RouteRows, 'rows'>, period: TimePeriod): CardLinesDirection[] {
  const feats = r.rows.filter(p => p && p.routeId != null && !p.isCorridor);
  if (!feats.length) return [];
  const first = feats[0];
  const card = { routeShortName: first.routeShortName ?? null, routeLongName: first.routeLongName ?? null, directions: routeCardDirectionOrder(feats as ShapeProperties[], period) };
  const model = buildRouteCardModel({ ...card, directionGroups: buildDirectionGroups(card, period), period, maxHeadway: Infinity, nightView: false, stableColors: false, hideSpan: false });
  if (model.doesNotRun || model.hasPeriodService === false) return [];
  return model.groups
    .map((g, gi) => ({ direction: g.boundLabel ?? null, lines: cardGroupLines(g, gi, model.limitedWord, false).map(({ label, value }) => ({ label, value })) }))
    .filter(d => d.lines.length > 0);
}
