/**
 * CIV-3748 (Ryan, 2026-12-05, "1"): where a route card row says "Irregular" for a part of the day, but that line's own
 * buses come at even times all through it, the card shows a number instead: the longer of its own wait and the route's.
 * The map colours that line at the same number. A line that has no place of its own on the card is not coloured.
 *
 * One source for the card row and the map line (Strategy 2026-12-05: "a route the map colours must have a line on its
 * card showing the same number"): stampSteadyRowHeadways writes the figure onto the line (steadyRowHeadwayByPeriod) once
 * per route-day, from the card's own model; the card shows it and the map filter reads it (tiles: srv_ keys). Both the
 * pipeline's tile build and the app's loader run it through normalizeRouteFilterFeatures, so they cannot disagree.
 */
import type { ShapeProperties, TimePeriod } from './cardTypes';
import { PERIOD_KEYS, type PeriodKey } from './config';
import { cardRowLines } from './routeListRange';
import { publicTierOf } from './rules/frequency';
import { routeGroupKey } from './routeGroupKey';

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** The figure a steady row would show, and its line colour at: the slower of its own and the route's; null when none. */
export function steadyRowFigure(row: ShapeProperties, period: PeriodKey): number | null {
  if (row.rowSteadyByPeriod?.[period] !== true) return null;
  const own = row.headwayByPeriod?.[period];
  if (!isNum(own)) return null;
  const route = row.routeFilterHeadwayByPeriod?.[period];
  const figure = isNum(route) ? Math.max(own, route) : own;
  return publicTierOf(figure) != null ? figure : null;
}

/** The card rows of one route-day that read "Irregular" without a steady figure and would show one, each with it. */
export function steadyCardRows(features: readonly ShapeProperties[], period: TimePeriod): Map<ShapeProperties, number> {
  const out = new Map<ShapeProperties, number>();
  if (period === 'all') return out;
  for (const { feature, irregular } of cardRowLines(features, period)) {
    if (!irregular) continue;
    const figure = steadyRowFigure(feature, period as PeriodKey);
    if (figure != null) out.set(feature, figure);
  }
  return out;
}

type Feature = { geometry?: { type?: string } | null; properties?: Record<string, unknown> | null };

/**
 * Stamps steadyRowHeadwayByPeriod on every line that is a card row of its own reading "Irregular" with a steady figure,
 * per route-day and period; clears it everywhere else first, so running it twice gives the same result.
 */
export function stampSteadyRowHeadways(features: readonly Feature[]): void {
  const groups = new Map<string, ShapeProperties[]>();
  for (const f of features) {
    const p = f.properties;
    if (!p) continue;
    delete p.steadyRowHeadwayByPeriod;
    if (f.geometry?.type !== 'LineString' || p.stopId != null || p.routeId == null || p.routeFilterHeadwayByPeriod == null) continue;
    const row = p as unknown as ShapeProperties;
    const k = `${routeGroupKey(row.routeShortName ?? null, row.routeId)}|${row.day ?? ''}`;
    const group = groups.get(k);
    if (group) group.push(row);
    else groups.set(k, [row]);
  }
  for (const rows of groups.values()) {
    if (!rows.some(r => r.rowSteadyByPeriod)) continue;
    const routeValue = rows[0].routeFilterHeadwayByPeriod;
    for (const period of PERIOD_KEYS) {
      // Only where the route itself has a number on the filter's scale in the period (the count Ryan was shown).
      const rv = routeValue?.[period];
      if (!isNum(rv) || publicTierOf(rv) == null) continue;
      for (const [row, figure] of steadyCardRows(rows, period)) (row.steadyRowHeadwayByPeriod ??= {})[period] = figure;
    }
  }
}
