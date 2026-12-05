import { useMemo } from 'react';
import { searchAreas, type AreaSearchResult } from '../../../../shared/areaSearch';
import type { Agency } from '../../../App';
import type { ViewportBounds } from '../../../hooks/useIntervalStats';
import { searchAgencyGroups, prepareAgencyGroupsForDisplay, SEARCH_AGENCY_DISPLAY_LIMIT } from '../../../utils/agencySearch';
import {
  splitAgencyGroups,
  splitRouteResults,
  splitStopResults,
  prepareRouteResultsForDisplay,
  SEARCH_ROUTE_DISPLAY_LIMIT,
  SEARCH_STOP_DISPLAY_LIMIT,
  type RouteSearchResult,
  type StopSearchResult,
} from '../../../utils/searchResults';
import { searchGroupHeadLabel } from '../../../../shared/noticeCopy';

/** What the search panel lists: matched agencies, areas, routes and stops, cut to the display limits unless "show more" was pressed. */
export function useSearchDisplay({ agencies, query, bounds, layers, searchFocused, showAllSearchResults, searchMatchResults, searchStopMatchResults, onSelectArea }: {
  agencies: Agency[];
  query: string;
  bounds: ViewportBounds | null;
  layers: Record<string, GeoJSON.FeatureCollection>;
  searchFocused: boolean;
  showAllSearchResults: boolean;
  searchMatchResults: RouteSearchResult[] | null;
  searchStopMatchResults: StopSearchResult[] | null;
  onSelectArea?: (area: AreaSearchResult) => void;
}) {
  const matchedAgencyGroups = useMemo(() => {
    if (!query.trim() || !searchFocused) return [];
    return searchAgencyGroups(agencies, query, bounds, new Set(Object.keys(layers)));
  }, [agencies, query, bounds, layers, searchFocused]);

  const agencySearchDisplay = useMemo(
    () => prepareAgencyGroupsForDisplay(
      matchedAgencyGroups,
      showAllSearchResults ? matchedAgencyGroups.length : SEARCH_AGENCY_DISPLAY_LIMIT,
    ),
    [matchedAgencyGroups, showAllSearchResults],
  );
  const areaSearchResults = useMemo(
    () => (!searchFocused || !query.trim() || !onSelectArea ? [] : searchAreas(query, new Set(agencies.map(a => a.slug)), undefined, undefined, undefined, slug => agencies.find(a => a.slug === slug)?.parentAgency)),
    [agencies, query, searchFocused, onSelectArea],
  );
  const displayAgencyGroups = agencySearchDisplay.groups;
  const agencySections = useMemo(() => splitAgencyGroups(displayAgencyGroups), [displayAgencyGroups]);
  const routeSearchDisplay = useMemo(
    () => prepareRouteResultsForDisplay(
      query,
      searchMatchResults ?? [],
      matchedAgencyGroups,
      showAllSearchResults ? Number.MAX_SAFE_INTEGER : SEARCH_ROUTE_DISPLAY_LIMIT,
    ),
    [query, searchMatchResults, matchedAgencyGroups, showAllSearchResults],
  );
  const displayRouteResults = routeSearchDisplay.routes;
  const routeSections = useMemo(
    () => splitRouteResults(displayRouteResults),
    [displayRouteResults],
  );
  const stopSearchDisplay = useMemo(() => {
    const list = searchStopMatchResults ?? [];
    // Truncated only while some stops are hidden, as for agencies and routes (CIV-3874).
    const stops = list.slice(0, showAllSearchResults ? list.length : SEARCH_STOP_DISPLAY_LIMIT);
    return { stops, totalMatches: list.length, truncated: stops.length < list.length };
  }, [searchStopMatchResults, showAllSearchResults]);

  const stopResultsHeadLabel = searchGroupHeadLabel('stops', stopSearchDisplay.totalMatches, stopSearchDisplay.stops.length);

  const stopSections = useMemo(
    () => splitStopResults(stopSearchDisplay.stops),
    [stopSearchDisplay],
  );

  return {
    matchedAgencyGroups, agencySearchDisplay, areaSearchResults, displayAgencyGroups, agencySections,
    routeSearchDisplay, displayRouteResults, routeSections, stopSearchDisplay, stopResultsHeadLabel, stopSections,
  };
}
