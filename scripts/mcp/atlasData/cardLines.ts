import type { ShapeProperties, TimePeriod } from '../../../src/hooks/useIntervalStats';
import { buildDirectionGroups, type RouteCardDirectionGroup } from '../../../shared/routeCardDirectionGroups';
import { buildRouteCardModel, cardGroupLines, type RouteCardModel } from '../../../shared/routeCardRows';
import { labelDirectionGroups } from '../../../shared/directionLabel';
import { nowDirections, type NowRouteRow } from '../../../shared/liveNow';
import { routeCardDirectionOrder } from '../../../shared/routeCardRoute';
import { readCardAtMapStop } from '../../../shared/routeCardMapStop';
import type { RouteRows } from './routes';

/**
 * CIV-4792: what the card names a direction by: the agency's own words (config directionLabels, the card's routeDirectionOverrides),
 * else its line from the map's route shapes. The MCP's data holds no shapes, so a direction's line is made from its patterns' stops
 * in order (the schedule's own stop lists, as route_now's stops, shared/liveNow.ts) at their real coordinates. Both feed the card's
 * one labelling (labelDirectionGroups): no direction word is typed here.
 */
export interface CardDirectionContext { directionLabels?: Record<string, string>; features?: GeoJSON.Feature[] }

/** One LineString per pattern of each direction (first stop to last, in order), with its directionId, from the rows' own stop lists. */
export function directionFeaturesFromStops(rows: readonly ShapeProperties[], stops: ReadonlyMap<string, { lat: number; lon: number }>): GeoJSON.Feature[] {
  const live = rows.filter(row => ((row as { departuresInDay?: number }).departuresInDay ?? 1) > 0);
  const placed = new Map([...stops].map(([id, s]) => [id, { name: id, lat: s.lat, lon: s.lon }]));
  return nowDirections(live as unknown as NowRouteRow[], placed, null).flatMap(d => d.patterns
    .filter(p => p.length >= 2)
    .map((p): GeoJSON.Feature => ({ type: 'Feature', properties: { directionId: d.directionId }, geometry: { type: 'LineString', coordinates: p.map(s => [s.lon, s.lat]) } })));
}

/** One direction's lines on the route card for a part of the day: the shared stretch, each branch and each short turn. */
export interface CardLinesDirection { direction: string | null; lines: Array<{ label: string; value: string }> }

/**
 * CIV-4734 (Atlas-Internal#1507): the route card's own lines for one part of the day, per direction, from the card's one
 * model (buildRouteCardModel) and its one line reading (cardGroupLines, the one Live's Scheduled rows and the issue report
 * read), so route_frequency can't give a branch or direction figure the card doesn't (TTC 304 Sunday: each branch's own
 * "every 10 until 8:23 AM"; OC Transpo 62: the shared stretch and Tunney's Pasture lines beside the grade "Irregular").
 * Empty where the card shows no service in the period.
 */
export function cardLinesFor(r: Pick<RouteRows, 'rows'>, period: TimePeriod, context?: CardDirectionContext): CardLinesDirection[] {
  const model = cardModelFor(r, period, context);
  if (!model) return [];
  return model.groups
    .map((g, gi) => ({ direction: g.boundLabel ?? null, lines: cardGroupLines(g, gi, model.limitedWord, false).map(({ label, value }) => ({ label, value })) }))
    .filter(d => d.lines.length > 0);
}

/**
 * The card's own labelling (labelDirectionGroups) of its direction groups: the agency's words first, then the stop-made lines, but
 * only where every direction in the period has a line. A direction with no stop list (Kingston 2's short span row) would leave the
 * card's label for the others to a guess it might not make, so then only the agency's words label. The card also reorders its
 * directions from the shapes, which route_frequency's lines keep out (their order stays as every earlier answer gave it).
 */
function labelled(groups: RouteCardDirectionGroup[], context?: CardDirectionContext): RouteCardDirectionGroup[] {
  if (!context || groups.length < 2) return groups;
  const lined = new Set((context.features ?? []).map(f => (f.properties as { directionId: number }).directionId));
  const features = groups.every(g => lined.has(g.dirId)) ? context.features ?? [] : [];
  const labels = labelDirectionGroups(features, groups.map(g => g.dirId), context.directionLabels);
  return groups.map(g => (labels.has(g.dirId) ? { ...g, boundLabel: labels.get(g.dirId) } : g));
}

/** The card's one model for a part of the day, or null where the card shows no service in it (CIV-4789 reads the same model for branch figures). */
export function cardModelFor(r: Pick<RouteRows, 'rows'>, period: TimePeriod, context?: CardDirectionContext): RouteCardModel | null {
  // CIV-4917: the card reads each row at the map's stop (CIV-3676, shared/routeCardRoute.ts); route_frequency's lines read the same.
  const feats = r.rows.filter(p => p && p.routeId != null && !p.isCorridor).map(p => readCardAtMapStop(p as ShapeProperties));
  if (!feats.length) return null;
  const first = feats[0];
  const card = { routeShortName: first.routeShortName ?? null, routeLongName: first.routeLongName ?? null, directions: routeCardDirectionOrder(feats as ShapeProperties[], period) };
  const model = buildRouteCardModel({ ...card, directionGroups: labelled(buildDirectionGroups(card, period), context), period, maxHeadway: Infinity, nightView: false, stableColors: false, hideSpan: false });
  return model.doesNotRun || model.hasPeriodService === false ? null : model;
}
