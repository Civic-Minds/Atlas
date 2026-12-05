import { useMemo, useCallback } from 'react';
import type { ShapeProperties, TimePeriod, DayType } from '../../../hooks/useIntervalStats';
import { routeLabels } from '../../../../shared/format';
import { agencyNames } from '../../../../shared/agencyName';
import { type RouteListDisplay } from '../../../../shared/effectiveHeadway';
import { routeReading } from '../../../../shared/routeReading';
import { combineSuggestedRouteNames, suggestedRouteGroupKey } from '../../../utils/routeSuggestion';
import { buildRouteFacts, labelShortNameOf } from '../../../../shared/routeFacts';
import { compareHeadwayThenNumber } from '../../../utils/sortCompare';
import { HEADWAY_NO_SERVICE_FROM } from '../../../../shared/rules/limits';
import type { CompareSide } from '../../../utils/compareSides';

/** The focused-search suggestions: notable routes, those not already recent, and each route's row reading. */
export function useSuggestedRoutes({ nonCorridorLayers, searchFocused, drawnAgencySlugs, currentDay, period, recentlyViewed, compareActive, compareSideB }: {
  nonCorridorLayers: Record<string, GeoJSON.FeatureCollection>;
  searchFocused: boolean;
  drawnAgencySlugs?: readonly string[];
  currentDay: DayType;
  period: TimePeriod;
  recentlyViewed: Array<{ key: string }>;
  compareActive: boolean;
  compareSideB: CompareSide | null;
}) {
  // Compute notable routes fallback
  // Only shown in the focused-search suggestions; skipped otherwise because the scan is
  // quadratic in route features and reran on every layer update (froze Live zooming, CIV-218).
  const notableRoutes = useMemo(() => {
    if (!searchFocused) return [];
    const routes = new Map<string, { key: string; shortName: string; labelShortName: string; agencySlug: string; longNames: string[]; agencyName: string; routeType?: number; headway: number; limited: boolean; noRegular?: boolean; sharedHeadway?: number; wideRange?: true; edgeText?: string; colorHeadway?: number }>();
    const drawn = drawnAgencySlugs ? new Set(drawnAgencySlugs) : null;
    for (const [slug, fc] of Object.entries(nonCorridorLayers)) {
      if (!fc?.features || (drawn && !drawn.has(slug))) continue;
      for (const f of fc.features) {
        const p = f.properties as ShapeProperties;
        if (!p.routeId || p.stopId || (p.day !== undefined && p.day !== currentDay)) continue;
        const facts = buildRouteFacts(p, slug);
        const groupKey = `${slug}::${suggestedRouteGroupKey(slug, facts.shortName)}`;
        const routeFeatures = fc.features
          .filter(candidate => {
            const candidateProps = candidate.properties as ShapeProperties;
            return !candidateProps.stopId &&
              (candidateProps.day === undefined || candidateProps.day === currentDay) &&
              buildRouteFacts(candidateProps, slug).key === facts.key;
          })
          .map(candidate => candidate.properties as ShapeProperties);
        const display = routeReading(routeFeatures, period).list;
        const headway = display.headway ?? HEADWAY_NO_SERVICE_FROM;
        const limited = display.limited;
        const noRegular = display.noRegular === true;
        const sharedHeadway = display.sharedHeadway;
        const wideRange = display.wideRange;
        const colorHeadway = display.colorHeadway;
        const edgeText = display.edgeText;
        const shortName = facts.shortName;
        const longName = facts.longName || '';
        const agencyName = agencyNames(facts.agencyName).name;
        const existing = routes.get(groupKey);
        if (!existing) {
          routes.set(groupKey, { key: facts.key, shortName: slug === 'bart' ? suggestedRouteGroupKey(slug, shortName) : shortName, labelShortName: slug === 'bart' ? suggestedRouteGroupKey(slug, shortName) : labelShortNameOf(p), agencySlug: slug, longNames: longName ? [longName] : [], agencyName, routeType: facts.routeType, headway, limited, noRegular, sharedHeadway, ...(wideRange ? { wideRange } : {}), edgeText, colorHeadway });
        } else {
          if (longName && !existing.longNames.includes(longName)) existing.longNames.push(longName);
          if (headway < existing.headway) {
            existing.headway = headway;
            existing.sharedHeadway = sharedHeadway;
            existing.wideRange = wideRange;
            existing.edgeText = edgeText;
            existing.colorHeadway = colorHeadway;
          }
          existing.limited = existing.headway >= HEADWAY_NO_SERVICE_FROM && (existing.limited || limited);
          existing.noRegular = existing.headway >= HEADWAY_NO_SERVICE_FROM && (existing.noRegular === true || noRegular);
        }
      }
    }
    return [...routes.values()]
      // The label is built here, once the group's long names are combined; the row keeps only its identity and label.
      .map(({ labelShortName, ...route }) => {
        const longName = combineSuggestedRouteNames(route.longNames) ?? '';
        return { ...route, longName, label: routeLabels({ shortName: labelShortName, longName, routeType: route.routeType, agencySlug: route.agencySlug, agencyName: route.agencyName }) };
      })
      .sort(compareHeadwayThenNumber)
      .slice(0, 5);
  }, [nonCorridorLayers, period, currentDay, searchFocused, drawnAgencySlugs]);

  const suggestedRoutes = useMemo(() => {
    const viewedKeys = new Set(recentlyViewed.map(r => r.key));
    return notableRoutes.filter(r => !viewedKeys.has(r.key));
  }, [notableRoutes, recentlyViewed]);

  const compareListSideB = compareActive ? compareSideB : null;
  const displayForRouteKey = useCallback((key: string): RouteListDisplay => {
    const [slug, routeId] = key.split('::');
    const fc = nonCorridorLayers[slug];
    const feat = fc?.features.find(f => {
      const p = f.properties as ShapeProperties;
      return p.routeId === routeId && !(p as { stopId?: string }).stopId;
    });
    if (!feat) return { headway: null, limited: false };
    const displayOn = (day: DayType, onPeriod: TimePeriod) => routeReading(fc?.features
      .filter(candidate => {
        const p = candidate.properties as ShapeProperties;
        return !p.stopId && p.routeId === routeId && (p.day === undefined || p.day === day);
      })
      .map(candidate => candidate.properties as ShapeProperties) ?? [], onPeriod).list;
    const display = displayOn(currentDay, period);
    // Compare (CIV-844): the row reads both maps, each on its own day and time.
    return compareListSideB ? { ...display, compare: { A: display, B: displayOn(compareListSideB.day, compareListSideB.period) } } : display;
  }, [nonCorridorLayers, period, currentDay, compareListSideB]);
  return { notableRoutes, suggestedRoutes, displayForRouteKey };
}
