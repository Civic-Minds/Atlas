import { useMemo } from 'react';
import type { TimePeriod, DayType } from '../../../hooks/useIntervalStats';
import type { Agency } from '../../../App';
import { buildCurrentRoute, routeVariantFamily } from '../../../../shared/routeCardRoute';
import { buildDirectionGroups, routeDirectionOverrides } from '../../../../shared/routeCardDirectionGroups';
import type { CompareSide } from '../../../utils/compareSides';

/** The selected route's card data: the route, its variant family and direction rows, and map B's own copy when comparing. */
export function useRouteCardData({ selectedRoute, nonCorridorLayers, currentDay, period, agencies, compareActive, compareSideB, nightServiceView }: {
  selectedRoute: string | null;
  nonCorridorLayers: Record<string, GeoJSON.FeatureCollection>;
  currentDay: DayType;
  period: TimePeriod;
  agencies: Agency[];
  compareActive: boolean;
  compareSideB: CompareSide | null;
  nightServiceView: boolean;
}) {
  const currentRoute = useMemo(
    () => buildCurrentRoute(selectedRoute, nonCorridorLayers, currentDay, period),
    [selectedRoute, nonCorridorLayers, currentDay, period],
  );

  // Lettered variant family (GRTC 1/1A/1B/1C style) for the selected route
  const variantFamily = useMemo(
    () => routeVariantFamily(currentRoute, nonCorridorLayers, currentDay, period),
    [currentRoute, nonCorridorLayers, currentDay, period],
  );

  const { directionLabels: directionLabelOverrides, directionHeadsigns } = useMemo(
    () => (currentRoute ? routeDirectionOverrides(agencies, (currentRoute as any).agencySlug as string | undefined, currentRoute.routeShortName) : {}),
    [agencies, currentRoute],
  );

  // Compare (CIV-844): map B's own card, from the same route on B's day and time.
  const sideB = compareActive ? compareSideB : null;
  const currentRouteB = useMemo(
    () => (sideB ? buildCurrentRoute(selectedRoute, nonCorridorLayers, sideB.day, sideB.period) : null),
    [sideB, selectedRoute, nonCorridorLayers],
  );
  const variantFamilyB = useMemo(
    () => (sideB ? routeVariantFamily(currentRouteB, nonCorridorLayers, sideB.day, sideB.period) : null),
    [sideB, currentRouteB, nonCorridorLayers],
  );

  // Group directions by directionId so outbound/inbound are visually separated,
  // and collapse multiple span patterns in the same group into one row.
  // The Night mode's route card ignores the map's period (CIV-934): its rows are the route's own, read at night.
  const cardPeriod: TimePeriod = nightServiceView ? 'all' : period;
  const directionGroups = useMemo(
    () => buildDirectionGroups(currentRoute, cardPeriod, directionLabelOverrides, directionHeadsigns),
    [currentRoute, directionLabelOverrides, directionHeadsigns, cardPeriod],
  );

  const directionGroupsB = useMemo(
    () => (sideB && currentRouteB ? buildDirectionGroups(currentRouteB, sideB.period, directionLabelOverrides, directionHeadsigns) : []),
    [sideB, currentRouteB, directionLabelOverrides, directionHeadsigns],
  );
  return { currentRoute, variantFamily, sideB, currentRouteB, variantFamilyB, cardPeriod, directionGroups, directionGroupsB };
}
