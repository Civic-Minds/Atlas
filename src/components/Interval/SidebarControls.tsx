import { stopCardSiblings } from '../../utils/stopStation';
import { searchAreas, type AreaSearchResult } from '../../../shared/areaSearch';
import React, { useMemo, useRef, useEffect, useCallback, useState } from 'react';
import { useColorMode } from '../../hooks/useColorMode';
import type { ShapeProperties, TimePeriod, DayType, HoveredBranch, ViewportBounds } from '../../hooks/useIntervalStats';
import type { Agency } from '../../App';
import { buildCurrentRoute, routeCardFeedDates, routeVariantFamily } from '../../utils/routeCardRoute';
import { routeLabels, searchOverlayHidesPanel, comparePanelTop, COMPARE_PANEL_LEFT } from '../../utils/format';
import { agencyNames } from '../../utils/agencyName';
import { type RouteListDisplay } from '../../utils/effectiveHeadway';
import { routeReading } from '../../utils/routeReading';
import { combineSuggestedRouteNames, suggestedRouteGroupKey } from '../../utils/routeSuggestion';
import { buildDirectionGroups, routeDirectionOverrides } from '../../utils/routeCardDirectionGroups';
import { searchAgencyGroups, prepareAgencyGroupsForDisplay, SEARCH_AGENCY_DISPLAY_LIMIT } from '../../utils/agencySearch';
import {
  splitAgencyGroups,
  splitRouteResults,
  splitStopResults,
  prepareRouteResultsForDisplay,
  SEARCH_ROUTE_DISPLAY_LIMIT,
  resolveSearchEnterAction,
  routesBeforeAgencies,
  type RouteSearchResult,
  type StopSearchResult,
} from '../../utils/searchResults';
import { TRANSITION_BASE, Z_PANEL, Z_DROPDOWN, sidebarFrameStyle, sidebarCardFrame } from '../../styles';
import { compareSearchMaxWidth } from '../../mapOverlayLayout';
import { DisambiguationPanel } from './panels/DisambiguationPanel';
import { StopCard } from './panels/StopCard';
import type { StopRoute, NearbyConnection, StopCardBack } from './panels/StopCard';
import { RouteCardHeadway } from './panels/RouteCardHeadway';
import type { OpenInfoFn } from '../InfoPanel';
import { SearchSuggestionsPanel } from './SearchSuggestionsPanel';
import { SearchResultsList } from './SearchResultsList';
import { buildRouteFacts, labelShortNameOf, type RouteLabel } from '../../utils/routeFacts';
import { collectStopHubSiblings, nearbyRouteClosestStops, stopHubCandidates } from '../../utils/stopHub';
import { applyNearbyRoutesRule } from '../../utils/nearbyRoutesRule';
import { NEARBY_ROUTES_METERS } from '../../../shared/connections';
import { splitRouteKey } from '../../utils/routeKey';
import { trackEvent } from '../../lib/analytics';
import type { CompareSide } from '../../utils/compareSides';
import { FEATURES } from '../../../shared/config';
import { PHONE_MEDIA_QUERY, useMediaQuery } from '../../hooks/useMediaQuery';
import { buildStopRoutes, stopCardAgencies } from '../../utils/stopRoutes';
import { compareAgencyName, compareHeadwayThenNumber, compareRouteNumber } from '../../utils/sortCompare';
import { SIDEBAR_CARD_BODY } from './cardUi';
import { useRecentSearches } from '../../hooks/useRecentSearches';
import { useFadePresence } from '../../hooks/useFadePresence';
import { bottomSheetFrameClass, BottomSheetHandle, bottomSheetBodyClass, useBottomSheet } from '../ui/BottomSheet';
import { chooserRouteRow } from '../../utils/chooserRoutes';
import { countOf } from '../../../shared/overflowText';
import { HEADWAY_NO_SERVICE_FROM } from '../../../shared/rules/limits';

interface SidebarControlsProps {
  query: string;
  setQuery: (q: string) => void;
  searchFocused: boolean;
  setSearchFocused?: (focused: boolean) => void;
  searchMatches: number | null;
  searchMatchResults: RouteSearchResult[] | null;
  searchStopMatchResults: StopSearchResult[] | null;
  /** The search index is still loading for this query (CIV-1048). */
  searchPending?: boolean;
  maxHeadway: number;
  agencies: Agency[];
  period: TimePeriod;
  setPeriod: (p: TimePeriod) => void;
  selectedStop: string | null;
  setSelectedStop: (s: string | null) => void;
  selectedRoute: string | null;
  setSelectedRoute: (r: string | null) => void;
  disambiguationRoutes: string[] | null;
  setDisambiguationRoutes: (routes: string[] | null) => void;
  layers: Record<string, GeoJSON.FeatureCollection>;
  currentDay: DayType;
  hideSpan: boolean;
  setSelectedAgencySlug?: (slug: string | null) => void;
  /** Zoom the map to a metro area chosen in search. */
  onSelectArea?: (area: AreaSearchResult) => void;
  nightServiceView?: boolean;
  sidebarLeft?: number;
  searchBarWidth?: number;
  bounds?: ViewportBounds | null;
  hoveredBranch: HoveredBranch | null;
  setHoveredBranch: (b: HoveredBranch | null) => void;
  selectedRouteOutOfFilter?: boolean;
  /**
   * Compare mode: each map's label and controls sit in a row at the top, so the panel starts
   * below that row instead of covering map A's settings.
   */
  compareActive?: boolean;
  /** Compare: map B's day, time and frequency, for the route card on map B (CIV-844); its period menu sets B's time. */
  compareSideB?: CompareSide | null;
  setCompareSideB?: (side: CompareSide) => void;
  onInfoOpen?: OpenInfoFn;
  searchEnterRef?: React.MutableRefObject<(() => void) | null>;
  /** The stop card's back link: where it goes and its words (CIV-832). */
  stopBack?: StopCardBack;
  /** The route card's back link when it isn't the agency card: "← Near You" for a route opened from Near You (CIV-930). */
  routeBack?: { to: string; onClick: () => void };
  analyticsApp?: string;
  onSearchRouteHover?: (key: string | null) => void;
  /** A research mode's own section on the route card (Bustang departures, CIV-101); none on the regular map. */
  routeCardExtra?: (routeKey: string) => React.ReactNode;
  /** A research mode's own section on the stop card (Bustang connections, CIV-101); none on the regular map. */
  stopCardExtra?: (stop: StopCardExtraInput) => React.ReactNode;
  /**
   * The agencies with a route drawn on the map now (the attribution pill's list). Suggested routes come only from these,
   * so a network loaded earlier but off screen (NYC subway while looking at Toronto) isn't suggested. Unset: every layer.
   */
  drawnAgencySlugs?: readonly string[];
}

/** What a research mode reads to find a picked stop: the stop, its agency and the stops grouped with it. */
export interface StopCardExtraInput {
  agencySlug?: string;
  stopId?: string;
  lat?: number;
  lon?: number;
  siblingIdsByAgency?: Record<string, Set<string>>;
}

/**
 * Phone bottom sheet while comparing: map B is the lower half, with its label and Frequency, Day and
 * Time chips about 108px into it. The short sheet starts below them, so they stay usable with a card
 * open; dragging the sheet up still covers them on purpose.
 */
const COMPARE_SHEET_HEIGHT = 'h-[calc(50dvh-108px)]';

export const SidebarControls: React.FC<SidebarControlsProps> = ({
  query,
  setQuery,
  searchFocused,
  setSearchFocused,
  searchMatches,
  searchMatchResults,
  searchStopMatchResults,
  searchPending = false,
  maxHeadway,
  agencies,
  period,
  setPeriod,
  selectedStop,
  setSelectedStop,
  selectedRoute,
  setSelectedRoute,
  disambiguationRoutes,
  setDisambiguationRoutes,
  layers,
  currentDay,
  hideSpan,
  setSelectedAgencySlug,
  onSelectArea,
  nightServiceView = false,
  sidebarLeft,
  searchBarWidth,
  bounds = null,
  hoveredBranch,
  setHoveredBranch,
  selectedRouteOutOfFilter = false,
  compareActive = false,
  compareSideB = null,
  setCompareSideB,
  onInfoOpen,
  searchEnterRef,
  stopBack,
  routeBack,
  onSearchRouteHover,
  analyticsApp = 'frequency',
  routeCardExtra,
  stopCardExtra,
  drawnAgencySlugs,
}) => {
  const colorMode = useColorMode();
  const nonCorridorLayers = useMemo(() => {
    const result: Record<string, GeoJSON.FeatureCollection> = {};
    for (const [slug, fc] of Object.entries(layers)) {
      if (!slug.endsWith('-corridors')) {
        result[slug] = fc;
      }
    }
    return result;
  }, [layers]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  // The card body as state too, so the fade's observers follow it when it remounts (#1187).
  const [scrollBody, setScrollBody] = useState<HTMLDivElement | null>(null);
  const setScrollRef = useCallback((el: HTMLDivElement | null) => { scrollRef.current = el; setScrollBody(el); }, []);
  const [canScrollMore, setCanScrollMore] = useState(false);
  const [stopAgencyFilter, setStopAgencyFilter] = useState<string | null>(null);
  const { recentSearches, saveRecentSearch, clearRecentSearches } = useRecentSearches(!!searchFocused);
  const [recentlyViewed, setRecentlyViewed] = useState<Array<{ key: string; shortName: string; longName: string; agencyName: string; routeType?: number }>>([]);
  const [showAllSearchResults, setShowAllSearchResults] = useState(false);

  const selectRoute = useCallback((key: string | null) => {
    if (key === null) {
      setSelectedRoute(null);
      return;
    }
    const allFeatures = Object.entries(nonCorridorLayers).flatMap(([slug, fc]) =>
      fc.features.map(f => ({ slug, properties: f.properties as unknown as ShapeProperties })),
    );
    const exact = allFeatures.find(({ slug, properties }) => buildRouteFacts(properties, slug).key === key);
    if (exact) {
      setSelectedRoute(key);
      return;
    }

    // Older/search-derived keys can use an agency display name before the
    // route ID. Resolve those to the canonical loaded agency key when unique.
    const { routeId } = splitRouteKey(key);
    const matches = new Map<string, string>();
    for (const { slug, properties } of allFeatures) {
      if (String(properties.routeId) !== routeId) continue;
      const facts = buildRouteFacts(properties, slug);
      matches.set(facts.key, facts.key);
    }
    setSelectedRoute(matches.size === 1 ? [...matches.values()][0] : key);
  }, [nonCorridorLayers, setSelectedRoute]);

  const pickRoute = useCallback((key: string) => {
    setSearchFocused?.(false);
    selectRoute(key);
  }, [selectRoute, setSearchFocused]);

  const loadRecents = useCallback(() => {
    try {
      const rRecents = localStorage.getItem('atlas_recently_viewed_routes');
      if (rRecents) {
        const parsed: Array<{ key: string; shortName: string; longName: string; agencyName: string; routeType?: number }> = JSON.parse(rRecents);
        // Defends against a stale localStorage entry saved by an older, buggy build (e.g. the
        // raw "agencySlug::routeId" key leaking into shortName instead of a real display name)
        // -- a code fix can't retroactively clean up what's already sitting in a browser's own
        // localStorage, so this has to be re-checked every load, not just fixed at the save site.
        const cleaned = parsed.filter(r => r.shortName && !r.shortName.includes('::'));
        if (cleaned.length !== parsed.length) {
          localStorage.setItem('atlas_recently_viewed_routes', JSON.stringify(cleaned));
        }
        setRecentlyViewed(cleaned);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    if (searchFocused) {
      loadRecents();
    }
  }, [searchFocused, loadRecents]);

  useEffect(() => {
    setShowAllSearchResults(false);
  }, [query]);


  // Save recently viewed route
  useEffect(() => {
    if (!selectedRoute) return;
    const [slug, routeId] = selectedRoute.split('::');
    const fc = nonCorridorLayers[slug];
    if (!fc) return;
    const feat = fc.features.find(f => {
      const p = f.properties as any;
      return p.routeId === routeId && (p.day === undefined || p.day === currentDay);
    });
    if (feat) {
      const facts = buildRouteFacts(feat.properties as ShapeProperties, slug);
      const shortName = facts.shortName;
      const label = facts.label;
      const longName = facts.longName || '';
      const agencyName = agencyNames(facts.agencyName).name;

      try {
        const recentsRaw = localStorage.getItem('atlas_recently_viewed_routes');
        const recents: Array<{ key: string; shortName: string; label?: RouteLabel; longName: string; agencyName: string; routeType?: number }> = recentsRaw ? JSON.parse(recentsRaw) : [];
        const filtered = recents.filter(r => r.key !== selectedRoute);
        filtered.unshift({
          key: selectedRoute,
          shortName,
          label,
          longName,
          agencyName,
          routeType: facts.routeType,
        });
        const limited = filtered.slice(0, 5);
        localStorage.setItem('atlas_recently_viewed_routes', JSON.stringify(limited));
        setRecentlyViewed(limited);
      } catch (e) {
        console.error(e);
      }
    }
  }, [selectedRoute, nonCorridorLayers, currentDay]);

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

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollMore(el.scrollHeight - el.scrollTop - el.clientHeight > 8);
  }, []);

  useEffect(() => {
    checkScroll();
  }, [checkScroll, agencies, selectedRoute, selectedStop]);

  // Reset agency filter when stop changes
  useEffect(() => {
    setStopAgencyFilter(null);
  }, [selectedStop]);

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

  const currentStop = useMemo(() => {
    if (!selectedStop) return null;
    const allFeatures = Object.entries(nonCorridorLayers).flatMap(([slug, fc]) =>
      fc.features.map(f => ({ ...f, properties: { ...f.properties, agencySlug: slug } }))
    );
    const stop = allFeatures.find(f => {
      const p = f.properties as any;
      const compositeId = p.agencySlug && p.stopId ? `${p.agencySlug}::${p.stopId}` : p.stopId;
      return compositeId === selectedStop;
    });
    if (!stop || stop.geometry.type !== 'Point') return null;
    const props = stop.properties as any;

    const stopName = props.stopName;
    const slug = props.agencySlug;
    const [clickLon, clickLat] = stop.geometry.coordinates;

    let siblingIdsByAgency: Record<string, Set<string>> = {};
    let routesByAgency: Record<string, Set<string>> = {};

    if (props.hubId) {
      const siblingFeatures = allFeatures.filter(f => f.geometry.type === 'Point' && (f.properties as any).hubId === props.hubId);
      for (const f of siblingFeatures) {
        const p = f.properties as any;
        const sSlug = p.agencySlug;
        if (!sSlug || !p.stopId) continue;

        if (!siblingIdsByAgency[sSlug]) siblingIdsByAgency[sSlug] = new Set();
        siblingIdsByAgency[sSlug].add(p.stopId);

        if (!routesByAgency[sSlug]) routesByAgency[sSlug] = new Set();
        if (p.routeIds) {
          const rids = Array.isArray(p.routeIds)
            ? p.routeIds
            : (typeof p.routeIds === 'string' ? p.routeIds.split(',') : []);
          for (const rid of rids) {
            routesByAgency[sSlug].add(rid);
          }
        }
      }
    } else {
      const candidates = stopHubCandidates(allFeatures);

      const hub = collectStopHubSiblings(clickLat, clickLon, slug, stopName, candidates);
      siblingIdsByAgency = hub.siblingIdsByAgency;
      routesByAgency = hub.routesByAgency;
    }

    // CIV-1305: the card lists only what stops at the clicked stop or elsewhere in its station; the hub's other stops of
    // the same agency (the stop across the road) stay in the hub for the map and Nearby. Other agencies keep the hub's
    // grouping (GO and UP at TTC Union), since station ids don't cross feeds.
    const ownSiblings = allFeatures
      .filter(f => f.geometry.type === 'Point' && (f.properties as any).agencySlug === slug && siblingIdsByAgency[slug]?.has((f.properties as any).stopId))
      .map(f => f.properties as any);
    const toStation = (p: any) => ({ stopId: p.stopId, stopName: p.stopName, parentStation: p.parentStation, parentStationName: p.parentStationName, routeIds: Array.isArray(p.routeIds) ? p.routeIds : [] });
    const { siblingIdsByAgency: cardSiblingIdsByAgency, routesByAgency: cardRoutesByAgency } = stopCardSiblings(
      slug, toStation(props), ownSiblings.map(toStation), siblingIdsByAgency, routesByAgency,
    );

    // CIV-1052: each route's periods at the stop and its station, so the card can tell a route with no trips here in the period (left off, CIV-1310) from one with trips but no number (#1278).
    const routePeriodBitsByAgency: Record<string, Map<string, Array<number | undefined>>> = {};
    for (const f of allFeatures) {
      const p = f.properties as any;
      if (f.geometry.type !== 'Point' || !p?.stopId || !p.agencySlug || !cardSiblingIdsByAgency[p.agencySlug]?.has(p.stopId)) continue;
      const rids: string[] = Array.isArray(p.routeIds) ? p.routeIds : [];
      const bits: unknown[] | undefined = Array.isArray(p.routePeriodBits) ? p.routePeriodBits : undefined;
      const byRoute = routePeriodBitsByAgency[p.agencySlug] ??= new Map();
      rids.forEach((rid, i) => {
        const list = byRoute.get(rid) ?? [];
        list.push(typeof bits?.[i] === 'number' ? bits[i] as number : undefined);
        byRoute.set(rid, list);
      });
    }

    return {
      ...props,
      siblingIdsByAgency,
      routesByAgency,
      cardSiblingIdsByAgency,
      cardRoutesByAgency,
      routePeriodBitsByAgency,
      lat: clickLat,
      lon: clickLon,
    };
  }, [selectedStop, nonCorridorLayers]);

  // The stop card's routes and destination rows, built in one tested place (utils/stopRoutes.ts, CIV-997).
  const stopRoutes = useMemo(() => (currentStop
    ? buildStopRoutes({
      siblingIdsByAgency: currentStop.cardSiblingIdsByAgency || {},
      routesByAgency: currentStop.cardRoutesByAgency || {},
      routePeriodBitsByAgency: currentStop.routePeriodBitsByAgency,
      layers: nonCorridorLayers,
      day: currentDay,
      period,
    })
    : []), [currentStop, nonCorridorLayers, currentDay, period]);

  const stopAgencies = useMemo(() => stopCardAgencies(stopRoutes, selectedStop, agencies), [stopRoutes, selectedStop, agencies]);

  const filteredStopRoutes = useMemo(() =>
    stopAgencyFilter ? stopRoutes.filter(r => r.agencyName === stopAgencyFilter) : stopRoutes,
  [stopRoutes, stopAgencyFilter]);

  const nearbyConnections = useMemo(() => {
    // CIV-3338: local only for now (FEATURES.nearbyRoutes); the stop card hides the section when this is empty.
    if (!FEATURES.nearbyRoutes || !currentStop) return [];
    const { lat, lon } = currentStop as any;
    if (lat == null || lon == null) return [];

    type TransferEntry = {
      rKey: string;
      routeShortName: string;
      label: RouteLabel;
      routeLongName: string;
      agencyName: string;
      agencySlug: string;
      routeType?: number;
      headway: number | null;
      limited?: boolean;
      noRegular?: boolean;
      nearestStopName: string;
      distanceMeters: number;
    };

    const seen = new Map<string, TransferEntry>();
    const connectionRows = new Map<string, ShapeProperties[]>();

    for (const [slug, fc] of Object.entries(nonCorridorLayers)) {
      // Routes at stops within walking distance, other than the card's own stops and routes (CIV-1305, CIV-1345, #1117).
      const routeIdToClosest = nearbyRouteClosestStops(
        fc.features, lat, lon, currentStop.cardSiblingIdsByAgency?.[slug], currentStop.cardRoutesByAgency?.[slug], NEARBY_ROUTES_METERS,
      );
      if (routeIdToClosest.size === 0) continue;

      for (const f of fc.features) {
        // Route vs stop by properties, not geometry: routes with no map shape are Points too.
        const p = f.properties as unknown as ShapeProperties;
        if ((p as any).stopId != null) continue;
        if (!p.routeId || !routeIdToClosest.has(p.routeId)) continue;
        if (p.day !== undefined && p.day !== currentDay) continue;

        const facts = buildRouteFacts(p, slug);
        const mapKey = facts.key;
        const closest = routeIdToClosest.get(p.routeId)!;
        const existing = seen.get(mapKey);
        if (!existing) {
          seen.set(mapKey, {
            rKey: facts.key,
            routeShortName: facts.shortName,
            label: facts.label,
            routeLongName: facts.longName || '',
            agencyName: agencyNames(facts.agencyName).name,
            agencySlug: slug,
            routeType: facts.routeType,
            headway: null,
            nearestStopName: closest.stopName,
            distanceMeters: closest.dist,
          });
          connectionRows.set(mapKey, [p]);
        } else {
          connectionRows.get(mapKey)!.push(p);
          if (closest.dist < existing.distanceMeters) {
            existing.distanceMeters = closest.dist;
            existing.nearestStopName = closest.stopName;
          }
        }
      }
    }

    const departingKeys = new Set<string>();
    for (const route of stopRoutes) {
      for (const branch of route.branches) {
        departingKeys.add(branch.rKey);
      }
    }

    // The same reading the other route lists use (CIV-1447: the route card's own range), not the best branch.
    for (const [mapKey, rows] of connectionRows) {
      const display = routeReading(rows, period).list;
      Object.assign(seen.get(mapKey)!, { headway: display.headway, sharedHeadway: display.sharedHeadway, wideRange: display.wideRange, colorHeadway: display.colorHeadway, edgeText: display.edgeText, limited: display.limited, noRegular: display.noRegular });
    }

    // CIV-3338 (Ryan's pick "1"): within the shared nearby distance, running in the picked period, most frequent first.
    return applyNearbyRoutesRule(Array.from(seen.values()).filter(conn => !departingKeys.has(conn.rKey)));
  }, [currentStop, nonCorridorLayers, currentDay, period, stopRoutes]);

  const disambigDetails = useMemo(() => {
    if (!disambiguationRoutes) return null;
    const details = disambiguationRoutes
      .map(key => chooserRouteRow(key, nonCorridorLayers, agencies, colorMode, currentDay, period))
      .filter((route, index, routes) => {
        const displayKey = `${route.agencyName.trim().toLowerCase()}::${routeLabels({ shortName: route.shortName, longName: route.longName, routeType: route.routeType, agencySlug: route.agencySlug, agencyName: route.agencyName }).text.trim().toLowerCase().replace(/\s+/g, ' ')}`;
        return routes.findIndex(candidate => {
          const candidateKey = `${candidate.agencyName.trim().toLowerCase()}::${routeLabels({ shortName: candidate.shortName, longName: candidate.longName, routeType: candidate.routeType, agencySlug: candidate.agencySlug, agencyName: candidate.agencyName }).text.trim().toLowerCase().replace(/\s+/g, ' ')}`;
          return candidateKey === displayKey;
        }) === index;
      })
      .sort((a, b) => compareAgencyName(a.agencyName, b.agencyName)
        || compareRouteNumber(a.shortName, b.shortName, a.longName, b.longName));
    return details;
  }, [disambiguationRoutes, nonCorridorLayers, colorMode, agencies, currentDay, period]);

  // A recent route saved by an older build has no route type; read it from the loaded route so the row names the route like every other list.
  const recentlyViewedWithType = useMemo(() => recentlyViewed.map(r => {
    if (r.routeType != null) return r;
    const { agencySlug, routeId } = splitRouteKey(r.key);
    const f = nonCorridorLayers[agencySlug]?.features.find(feat => (feat.properties as ShapeProperties | null)?.routeId === routeId);
    const routeType = (f?.properties as ShapeProperties | undefined)?.routeType;
    return routeType == null ? r : { ...r, routeType };
  }), [recentlyViewed, nonCorridorLayers]);

  const hasSuggestions = recentSearches.length > 0 || recentlyViewed.length > 0 || notableRoutes.length > 0;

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
  const SEARCH_STOP_DISPLAY_LIMIT = 10;
  const stopSearchDisplay = useMemo(() => {
    const list = searchStopMatchResults ?? [];
    const truncated = list.length > SEARCH_STOP_DISPLAY_LIMIT;
    return {
      stops: list.slice(0, showAllSearchResults ? list.length : SEARCH_STOP_DISPLAY_LIMIT),
      totalMatches: list.length,
      truncated,
    };
  }, [searchStopMatchResults, showAllSearchResults]);

  const stopResultsHeadLabel = stopSearchDisplay.truncated
    ? `Stops · ${stopSearchDisplay.stops.length} of ${countOf(stopSearchDisplay.totalMatches, 'match', 'matches')}`
    : `Stops · ${countOf(stopSearchDisplay.totalMatches, 'match', 'matches')}`;

  const stopSections = useMemo(
    () => splitStopResults(stopSearchDisplay.stops),
    [stopSearchDisplay],
  );

  // Populate the Enter-to-select ref so App can trigger it from the search input's onKeyDown.
  useEffect(() => {
    if (!searchEnterRef) return;
    searchEnterRef.current = () => {
      // Areas are listed first, so Enter picks the first one when there is any.
      const area = areaSearchResults[0];
      if (area && onSelectArea) {
        trackEvent('search_submitted', { app: analyticsApp, surface: 'global_search', result_type: 'area', result_count: areaSearchResults.length });
        saveRecentSearch(query);
        setQuery('');
        setSearchFocused?.(false);
        onSelectArea(area);
        return;
      }
      const action = resolveSearchEnterAction(displayAgencyGroups, displayRouteResults, stopSearchDisplay.stops);
      if (!action) return;
      trackEvent('search_submitted', {
        app: analyticsApp,
        surface: 'global_search',
        result_type: action.type,
        result_count: displayAgencyGroups.length + displayRouteResults.length + stopSearchDisplay.totalMatches,
      });
      if (action.type === 'agency' && setSelectedAgencySlug) {
        trackEvent('agency_selected', { app: analyticsApp, agency_slug: action.slug, surface: 'global_search' });
        setSelectedAgencySlug(action.slug);
        setQuery('');
        setSearchFocused?.(false);
      } else if (action.type === 'route') {
        setQuery('');
        setSearchFocused?.(false);
        setSelectedRoute(selectedRoute === action.key ? null : action.key);
      } else if (action.type === 'stop') {
        saveRecentSearch(query);
        setQuery('');
        setSearchFocused?.(false);
        setSelectedStop(action.key);
      }
    };
    return () => { searchEnterRef.current = null; };
  }, [searchEnterRef, areaSearchResults, onSelectArea, analyticsApp, displayAgencyGroups, displayRouteResults, stopSearchDisplay.stops, setSelectedAgencySlug, setQuery, setSearchFocused, query, saveRecentSearch, setSelectedRoute, selectedRoute, setSelectedStop]);

  const routesFirst = useMemo(
    () => routesBeforeAgencies(query, displayRouteResults, matchedAgencyGroups),
    [query, displayRouteResults, matchedAgencyGroups],
  );
  const routeResultsHeadLabel = routeSearchDisplay.truncated
    ? `Routes · ${routeSearchDisplay.routes.length} of ${countOf(routeSearchDisplay.totalMatches, 'match', 'matches')}`
    : `Routes · ${countOf(routeSearchDisplay.totalMatches, 'match', 'matches')}`;
  const agencyResultsHeadLabel = `Agencies · ${countOf(agencySearchDisplay.totalMatches, 'match', 'matches')}`;
  const hasMoreSearchResults = agencySearchDisplay.truncated
    || routeSearchDisplay.truncated
    || stopSearchDisplay.truncated;

  const searchPanelActive = searchFocused && query !== '';
  const hasSearchResults = searchPanelActive && (
    searchMatchResults !== null || searchStopMatchResults !== null
  );

  const panelStop = currentStop && !searchOverlayHidesPanel(searchFocused, query);
  const panelRoute = currentRoute && !searchOverlayHidesPanel(searchFocused, query);

  // The card's content arrives after it opens and its tallest size follows the footer row, so the fade is rechecked
  // whenever either changes size (#1187: at 200% zoom the frequency rows sat below the fold with no fade).
  useEffect(() => {
    const el = scrollBody;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const resize = new ResizeObserver(checkScroll);
    const observeChildren = () => {
      resize.disconnect();
      resize.observe(el);
      for (const child of Array.from(el.children)) resize.observe(child);
      checkScroll();
    };
    observeChildren();
    const mutation = new MutationObserver(observeChildren);
    mutation.observe(el, { childList: true });
    return () => { resize.disconnect(); mutation.disconnect(); };
  }, [checkScroll, scrollBody]);

  const hasContent = !!(
    panelStop
    || panelRoute
    || hasSearchResults
    || disambiguationRoutes
    || (searchFocused && query === '' && hasSuggestions)
  );

  // On phones, a route or stop card opens as a bottom sheet: short at first so the map stays
  // visible, and dragged (or tapped) up to read the whole card.
  const isPhone = useMediaQuery(PHONE_MEDIA_QUERY);
  const sheetMode = isPhone && !!(panelRoute || panelStop) && !hasSearchResults;
  // On phones the search box is too narrow to size panels from (#695, #698): search results
  // take the full screen width, and route and stop cards keep a fixed width.
  const matchSearchBarWidth = !!searchBarWidth && !isPhone;
  const phonePanelWidth = isPhone && !searchFocused ? 'max-sm:w-44' : '';
  const sheetSubject = selectedRoute ?? (currentStop as { stopId?: string } | null)?.stopId ?? null;
  const { expanded: sheetExpanded, handle: sheetHandle } = useBottomSheet(sheetSubject);

  const { mounted: panelShouldRender, visible: panelVisible } = useFadePresence(hasContent);

  const routeSlug = selectedRoute
    ? splitRouteKey(selectedRoute).agencySlug
    : currentRoute
      ? (currentRoute as any).agencySlug as string | undefined
      : undefined;
  const routeAgency = routeSlug ? agencies.find(a => a.slug === routeSlug) : undefined;
  const { routeIsStale, expDateStr } = routeCardFeedDates(routeAgency);

  if (!panelShouldRender) return null;

  const compareTop = comparePanelTop(compareActive, searchFocused, query);

  // Map B's card sits in map B's own left corner, as A's does in A's (CIV-844). Desktop and tablet only (Compare is off on phones).
  const showCardB = !sheetMode && compareTop != null && !!panelRoute && !!sideB && !!currentRouteB;

  return (
    <>
    <div
      data-route-card-frame="true"
      className={sheetMode
        ? bottomSheetFrameClass(panelVisible)
        : sidebarCardFrame(panelVisible, { z: searchOverlayHidesPanel(searchFocused, query) ? Z_DROPDOWN : Z_PANEL, extra: phonePanelWidth })}
      style={sheetMode ? undefined : {
        ...sidebarFrameStyle(sidebarLeft, matchSearchBarWidth ? searchBarWidth : undefined, compareTop != null ? { top: compareTop } : null),
        // Compare: search results open under the search box, which stops short of the divider; so do they (CIV-844).
        ...(compareActive && compareTop == null && matchSearchBarWidth ? { maxWidth: compareSearchMaxWidth(sidebarLeft ?? 0) } : {}),
      }}
    >
      {searchFocused && query === '' && (
        <SearchSuggestionsPanel
          recentSearches={recentSearches}
          clearRecentSearches={clearRecentSearches}
          setQuery={setQuery}
          recentlyViewed={recentlyViewedWithType}
          suggestedRoutes={suggestedRoutes}
          pickRoute={pickRoute}
          displayForRouteKey={displayForRouteKey}
        />
      )}
      {disambigDetails && disambigDetails.length > 1 && !selectedRoute && (
        <DisambiguationPanel
          disambigDetails={disambigDetails}
          setSelectedRoute={setSelectedRoute}
          setDisambiguationRoutes={setDisambiguationRoutes}
        />
      )}
      {(panelStop || panelRoute || hasSearchResults) && <div
        ref={setScrollRef}
        onScroll={checkScroll}
        data-report-anchor="true"
        className={sheetMode
          ? bottomSheetBodyClass(sheetExpanded, compareActive ? COMPARE_SHEET_HEIGHT : undefined)
          : `${SIDEBAR_CARD_BODY} transition-colors ${TRANSITION_BASE}`}
      >
        {sheetMode && <BottomSheetHandle expanded={sheetExpanded} handle={sheetHandle} />}
        {panelStop && (
          <StopCard
            currentStop={currentStop}
            back={stopBack}
            hoveredBranch={hoveredBranch}
            setHoveredBranch={setHoveredBranch}
            setSelectedStop={setSelectedStop}
            setSelectedRoute={setSelectedRoute}
            stopAgencies={stopAgencies}
            stopAgencyFilter={stopAgencyFilter}
            setStopAgencyFilter={setStopAgencyFilter}
            filteredStopRoutes={filteredStopRoutes as StopRoute[]}
            stopRoutes={stopRoutes as StopRoute[]}
            period={period}
            nearbyConnections={nearbyConnections as NearbyConnection[]}
            liveStop={FEATURES.live && currentStop.agencySlug && currentStop.stopId
              ? { slug: currentStop.agencySlug as string, stopId: currentStop.stopId as string, lat: currentStop.lat as number, lon: currentStop.lon as number }
              : null}
            extra={stopCardExtra?.(currentStop as StopCardExtraInput)}
          />
        )}

        {panelRoute && (
              <>
                <RouteCardHeadway
                  currentRoute={currentRoute}
                  agencyFeatures={routeSlug ? nonCorridorLayers[routeSlug]?.features : undefined}
                  stableBranchColors={compareActive}
                  variantFamily={variantFamily}
                  routeSlug={routeSlug}
                  routeAgency={routeAgency}
                  setSelectedAgencySlug={setSelectedAgencySlug}
                  setSelectedRoute={setSelectedRoute}
                  back={routeBack}
                  maxHeadway={maxHeadway}
                  period={cardPeriod}
                  setPeriod={setPeriod}
                  directionGroups={directionGroups}
                  hideSpan={hideSpan}
                  routeIsStale={routeIsStale}
                  selectedRouteOutOfFilter={selectedRouteOutOfFilter}
                  hideFilterNotices={nightServiceView}
                  nightView={nightServiceView}
                  expDateStr={expDateStr}
                  hoveredBranch={hoveredBranch}
                  setHoveredBranch={setHoveredBranch}
                  onInfoOpen={onInfoOpen}
                  extra={selectedRoute ? routeCardExtra?.(selectedRoute) : undefined}
                />
              </>
        )}

        {searchPanelActive && (searchMatchResults !== null || searchStopMatchResults !== null) && (
          <SearchResultsList
            query={query}
            areaResults={areaSearchResults}
            onSelectArea={onSelectArea}
            displayAgencyGroups={displayAgencyGroups}
            displayRouteResults={displayRouteResults}
            displayStopResults={stopSearchDisplay.stops}
            agencySections={agencySections}
            routeSections={routeSections}
            stopSections={stopSections}
            routesFirst={routesFirst}
            agencyResultsHeadLabel={agencyResultsHeadLabel}
            routeResultsHeadLabel={routeResultsHeadLabel}
            stopResultsHeadLabel={stopResultsHeadLabel}
            matchedAgencyGroups={matchedAgencyGroups}
            selectedRoute={selectedRoute}
            setSelectedRoute={selectRoute}
            setSelectedStop={setSelectedStop}
            setSelectedAgencySlug={setSelectedAgencySlug}
            setQuery={setQuery}
            setSearchFocused={setSearchFocused}
            saveRecentSearch={saveRecentSearch}
            displayForRouteKey={displayForRouteKey}
            onRouteHover={onSearchRouteHover}
            hasMoreResults={hasMoreSearchResults}
            onShowMoreResults={() => setShowAllSearchResults(true)}
            searchPending={searchPending}
          />
        )}


        {/* CIV-3651 (#2053): sticky, not absolute: the card body is the scroll container, so an absolute fade scrolled up
            with the rows and greyed one partway down the list. The negative top margin keeps it from adding height. */}
        {canScrollMore && (
          <div data-scroll-fade className="pointer-events-none sticky bottom-0 -mx-4 -mt-10 h-10 rounded-b-2xl bg-gradient-to-t from-[var(--bg-panel)] to-transparent" />
        )}
      </div>}

    </div>
    {showCardB && (
      <div
        className={sidebarCardFrame(panelVisible)}
        style={{
          ...sidebarFrameStyle(sidebarLeft, matchSearchBarWidth ? searchBarWidth : undefined),
          top: `${compareTop}px`,
          maxHeight: `calc(100vh - ${compareTop! + 64}px)`,
          // Map B starts half a gap past the middle (the maps sit 4px apart).
          '--sidebar-left': `calc(50% + 2px + ${COMPARE_PANEL_LEFT}px)`,
        } as React.CSSProperties}
        data-compare-card="B"
      >
        <div data-report-anchor="true" className={`${SIDEBAR_CARD_BODY} transition-colors ${TRANSITION_BASE}`}>
          <RouteCardHeadway
            currentRoute={currentRouteB!}
            agencyFeatures={routeSlug ? nonCorridorLayers[routeSlug]?.features : undefined}
            stableBranchColors
            variantFamily={variantFamilyB}
            routeSlug={routeSlug}
            routeAgency={routeAgency}
            setSelectedAgencySlug={setSelectedAgencySlug}
            setSelectedRoute={setSelectedRoute}
            back={routeBack}
            maxHeadway={sideB!.maxHeadway}
            period={sideB!.period}
            setPeriod={next => setCompareSideB?.({ ...sideB!, period: next })}
            directionGroups={directionGroupsB}
            hideSpan={hideSpan}
            routeIsStale={routeIsStale}
            selectedRouteOutOfFilter={false}
            hideFilterNotices={false}
            nightView={false}
            expDateStr={expDateStr}
            hoveredBranch={hoveredBranch}
            setHoveredBranch={setHoveredBranch}
            onInfoOpen={onInfoOpen}
          />
        </div>
      </div>
    )}
    </>
  );
};
