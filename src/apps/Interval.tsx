import { mapCountsReady } from '../utils/mapContext';
import { FOOTER_NOTICE_MEDIA_QUERY, PHONE_MEDIA_QUERY, phoneModeFlags, useMediaQuery } from '../hooks/useMediaQuery';
import { useOnDemandStatus } from '../hooks/useOnDemandData';
import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { useViewportLoadGate } from '../hooks/useViewportLoadGate';
import { centreAgencySlugs, useAgencyData, viewportAgencySlugs } from '../hooks/useAgencyData';
import { useIntervalStats, routeKey } from '../hooks/useIntervalStats';
import { useNearbyRoutes } from '../hooks/useNearbyRoutes';
import { MapCanvas } from '../components/Interval/MapCanvas';
import { PersistentMapLegend } from '../components/Interval/PersistentMapLegend';
import { contextLayerAvailable } from '../components/Interval/map/useContextLayer';
import type { ContextMetric } from '../utils/contextLayer';
import { SidebarControls } from '../components/Interval/SidebarControls';
import { mapFooterStyle, TRANSITION_BASE, Z_PANEL_RAISED } from '../styles';
import type { Agency } from '../App';
import { mapDrawsOnDemand, mapViewKind, viewAllowsOnDemand } from '../../shared/viewLayers';
import { FEATURES } from '../../shared/config';
import type * as maplibregl from 'maplibre-gl';
import { CompareSideBar, CompareLinkToggle, CompareTab, CompareMenuItem } from '../components/Interval/CompareControl';
import { compareSideBView } from '../utils/compareMapSync';
import { ModeEnter, ModeLoadingLabel, ModeSplitPane, modeFadeWhen } from '../components/ModeTransition';
import { MAP_URL, readUrlParam, urlParamUpdate } from '../utils/urlSchema';
import { syncUrlParams } from '../utils/syncUrlParams';
import { parseAreaBounds, parseRouteChooserParam, ROUTE_CHOOSER_PARAM } from '../utils/shareUrlState';
import { comparePanelTop, searchOverlayHidesPanel } from '../../shared/format';
import { CompareCardTopProvider } from '../context/SidebarFrame';
import { parseUrlView } from '../utils/regionView';
import type { AreaSearchResult } from '../../shared/areaSearch';
import { onDemandSelectionZoneId, resolveSelectedOnDemandSlug } from '../utils/onDemandSelection';
import { loadingText, NEAR_YOU_TITLE, LOCATE_ME_LABEL, DEFAULT_EXPORT_TITLE } from '../../shared/noticeCopy';
import { resolveRouteCardBack, type ListOpenedRoute } from '../utils/routeCardBack';
import { NIGHT_LIST_TITLE } from '../content/researchRules';
import { BUSTANG_LIST_TITLE } from '../utils/bustangConnections';
import { isInCardLayer } from '../utils/cardLayer';
import type { IntervalProps } from './intervalView/intervalProps';
import { EMPTY_LAYERS, COMPARE_DIVIDER, CompareSideSlot } from './intervalView/intervalParts';
import { useSelectionAnalytics, useFilterAnalytics } from './intervalView/useIntervalAnalytics';
import { useMapFilters, useMapFilterPersistence, useFilterUrlSync, useLinkPathRewrite } from './intervalView/useMapFilters';
import { useHoveredBranch, useStopBackTarget, useStopCardBack, useMissingSelection } from './intervalView/useSelectionState';
import { useConnectionsBar, usePendingRouteHandoffs, useLiveHandoff, useSelectionLinkSync } from './intervalView/useRouteHandoffs';
import { useCompareState, useCompareSides, useCompareView } from './intervalView/useCompareMode';
import { useViewportBounds, useMapErrorsCard, useMergedSearch, useResearchCounts, useSelectedRouteOutOfFilter, useFooterHeight } from './intervalView/useMapViewState';
import { MapFooterRow } from './intervalView/MapFooterRow';
import { SelectionCards } from './intervalView/SelectionCards';
import { HeaderControls } from './intervalView/HeaderControls';

export type { ConnectionsBarState } from './intervalView/intervalProps';

export default function Interval({ agencies, allAgencies, lightMode, setLightMode, query, setQuery, onStatsChange, resetViewKey, showUi = true, showSelectionUi = false, showRouteLayers = true, liveRoutesOnly = false, filterToAgencies = false, agencyFilterSlugs = null, focusAgencySlugs = null, onHistoryRouteClick, onInfoOpen, selectedAgencySlug, setSelectedAgencySlug, onAgencyCardClose, historyView, onMapDismiss, externalPanelOpen = false, pendingLiveRoute, onPendingLiveRouteHandled, pendingNightRoute, onPendingNightRouteHandled, bustangView = false, pendingBustangRoute, connectionsBar = null, onPendingBustangRouteHandled, routeCardExtra, stopCardExtra, fallbackMapBounds = null, searchFocused = false, setSearchFocused, hideFilterPanel = false, studioFilters = false, pageView = false, day, setDay, onLayersChange, onViewportAgencySlugsChange, onCentreAgencySlugsChange, onUserMoveMap, onSelectedMapAgencyChange, onSelectionActiveChange, onLiveRouteSelected, onCompareActiveChange, headerPortalContainer, viewTabsPortalContainer, compareTabElsewhere, moreMenuPortalContainer, onMoreMenuDone, nightServiceView = false, nightServiceFrequency = 60, setNightServiceFrequency, frequentServiceView = false, frequentServiceDays = ['Weekday'], frequentServiceFrequency = 15, frequentServiceWindow = 'daytime', setFrequentServiceDays, setFrequentServiceFrequency, setFrequentServiceWindow, showMapContext = false, showMatchPercentage = false, sidebarLeft, searchBarWidth, searchEnterRef, analyticsApp = 'frequency', hideLowQuality, setHideLowQuality, feedQualityEnabled = false, showMapLegend, setShowMapLegend, dataSaver, slowConnectionActive = false, setDataSaver, exportEnabled = false, exportTitle = DEFAULT_EXPORT_TITLE }: IntervalProps) {
  const [searchParams] = useSearchParams();
  // Router path: Compare has its own address (/apps/compare); the link sync below also follows it.
  const { pathname } = useLocation();
  const navigate = useNavigate();
  // Population / income shading (beta trial, CIV-482). Off until chosen, never saved.
  const [contextMetric, setContextMetric] = useState<ContextMetric | null>(null);
  const [contextYear, setContextYear] = useState<number | null>(null);
  const [mapContextOpen, setMapContextOpen] = useState(false);
  const [mapContextView, setMapContextView] = useState<'agencies' | 'routes'>('routes');
  const [mapContextAgencyCount, setMapContextAgencyCount] = useState<number | null>(null);
  const [mapContextRouteCount, setMapContextRouteCount] = useState<number | null>(null);

  const initialMapCenter = useMemo(() => {
    return parseUrlView(searchParams);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ?area=<slug>: fit the map to that area. Explicit lat/lon/z win.
  const initialMapBounds = useMemo(
    () => (initialMapCenter ? null : parseAreaBounds(searchParams) ?? fallbackMapBounds),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // An area chosen in search: the map zooms to it like opening ?area=<slug>. The nonce re-fits a repeat pick.
  const [areaFocus, setAreaFocus] = useState<{ bbox: [number, number, number, number]; nonce: number } | null>(null);
  const handleSelectArea = useCallback((area: AreaSearchResult) => {
    setAreaFocus(prev => ({ bbox: area.bbox, nonce: (prev?.nonce ?? 0) + 1 }));
  }, []);
  const [selectedRoute, setSelectedRoute] = useState<string | null>(() => (pageView ? null : readUrlParam(searchParams, MAP_URL.route) ?? null));
  const [selectedStop, setSelectedStop] = useState<string | null>(() => (pageView ? null : readUrlParam(searchParams, MAP_URL.stop) ?? null));
  // Research modes never show on-demand, so a shared link's on-demand mode (or ?ondemand=) is dropped there.
  const onDemandAllowed = viewAllowsOnDemand(mapViewKind({ nightServiceView, frequentServiceView, liveRoutesOnly }));
  const [onDemandStopAgencySlug, setOnDemandStopAgencySlug] = useState<string | null>(() => onDemandAllowed ? readUrlParam(searchParams, MAP_URL.onDemand) ?? null : null);
  useSelectionAnalytics({ analyticsApp, selectedRoute, selectedStop });
  // Debug-only: draw extra routes on the map in distinct colors, independent of the normal
  // single-route selection/sidebar/fit-bounds flow. ?highlight=agency::routeId,agency::routeId2 --
  // same key format as ?route=. Not surfaced in any UI; for investigating cases like #294 where
  // seeing whether two routes' shapes actually overlap settles the question faster than reasoning
  // about it in the abstract. Read-only from the URL on load, never written back.
  const [highlightRoutes] = useState<string[]>(() => readUrlParam(searchParams, MAP_URL.highlight) ?? []);
  const [disambiguationRoutes, setDisambiguationRoutes] = useState<string[] | null>(null);
  // #1957: a route or stop picked on Studio's own map lets go once a Studio page opens and takes the map's clicks.
  useEffect(() => {
    if (!pageView) return;
    setSelectedRoute(null);
    setSelectedStop(null);
    setDisambiguationRoutes(null);
    // The URL sync below keeps ?route= for a page, so the map's own picks are taken out of the address here.
    syncUrlParams({ ...urlParamUpdate(MAP_URL.route, null), ...urlParamUpdate(MAP_URL.stop, null), [ROUTE_CHOOSER_PARAM]: null });
  }, [pageView]); // eslint-disable-line react-hooks/exhaustive-deps
  // A link's ?routes= chooser (CIV-919) waits here until those routes' agencies load, so it never
  // shows raw route keys. A link that also opens a route or stop shows that card instead.
  const [pendingRouteChooser, setPendingRouteChooser] = useState<string[] | null>(() => (
    readUrlParam(searchParams, MAP_URL.route) || readUrlParam(searchParams, MAP_URL.stop) ? null : parseRouteChooserParam(searchParams)
  ));
  const { hoveredBranch, setHoveredBranch } = useHoveredBranch();

  const handleOnDemandStopClick = useCallback((slug: string) => {
    setOnDemandStopAgencySlug(slug);
    setSelectedAgencySlug?.(null);
  }, [setSelectedAgencySlug]);

  const handleOnDemandZoneClick = useCallback(({ slug, zoneId }: { slug: string; zoneId: string }) => {
    setOnDemandStopAgencySlug(`${slug}::${zoneId}`);
    setSelectedAgencySlug?.(null);
  }, [setSelectedAgencySlug]);

  const selectedOnDemandSelection = onDemandStopAgencySlug;
  const selectedOnDemandSlug = resolveSelectedOnDemandSlug(onDemandStopAgencySlug, selectedAgencySlug, agencies);
  const selectedOnDemandZoneId = onDemandSelectionZoneId(selectedOnDemandSelection);

  useEffect(() => {
    syncUrlParams(urlParamUpdate(MAP_URL.onDemand, selectedOnDemandSelection));
  }, [selectedOnDemandSelection]);

  // An agency selection replaces route disambiguation. Keeping both active
  // leaves two sidebar cards competing for the same space.
  useEffect(() => {
    if (selectedAgencySlug && disambiguationRoutes?.length) setDisambiguationRoutes(null);
  }, [selectedAgencySlug, disambiguationRoutes]);


  const prevSearchFocused = useRef(searchFocused);
  const agencyCardRef = useRef<HTMLDivElement>(null);

  const stopBackTargetState = useStopBackTarget({ searchParams, selectedRoute, selectedStop, selectedAgencySlug, onDemandStopAgencySlug, searchFocused, onAgencyCardClose, setOnDemandStopAgencySlug, agencyCardRef });

  useEffect(() => {
    if (searchFocused && !prevSearchFocused.current) {
      setSelectedRoute(null);
      setSelectedStop(null);
      setDisambiguationRoutes(null);
      setHoveredBranch(null);
    }
    prevSearchFocused.current = searchFocused;
  }, [searchFocused]);

  const {
    maxHeadway, setMaxHeadway,
    selectedAgencies, setSelectedAgencies, setSelectedAgenciesByUser,
    agencyUrlRuleRef, agencySelectionUserChangedRef,
    selectedModes, setSelectedModes,
    period, setPeriod,
    hideSpan, setHideSpan,
    hideLimitedService, setHideLimitedService,
    livePollingOnly, setLivePollingOnly,
  } = useMapFilters({ searchParams, agencies, onDemandAllowed, selectedRoute, selectedStop });

  // Compare mode (beta): side A is the normal day, time and frequency; side B has its own day, time
  // and frequency. Modes, agencies and the irregular-route settings are shared by both maps.
  const isPhoneScreen = useMediaQuery(PHONE_MEDIA_QUERY);
  // From 768 up the on-demand failed notice sits in the footer row beside the agencies loading pill (CIV-1057, Ryan:
  // "Just move the on demand notice to beside the 6/11 networks then"). Narrower, the row has no room once the counts
  // load, so 640-767 keeps the centred spot above the row and phones show it in the map's "Error" pill.
  const footerHasNoticeRoom = useMediaQuery(FOOTER_NOTICE_MEDIA_QUERY);
  const onDemandStatus = useOnDemandStatus();
  // #1635: only where the map draws on-demand areas (the same test as MapCanvas's); Studio draws none, so no notice.
  const onDemandFailedInFooter = footerHasNoticeRoom && onDemandStatus === 'error' && FEATURES.onDemand
    && mapDrawsOnDemand(mapViewKind({ nightServiceView, frequentServiceView, liveRoutesOnly }), selectedModes, showRouteLayers, maxHeadway);
  const compareAvailable = phoneModeFlags(isPhoneScreen).compareMode && showRouteLayers && !nightServiceView
    && !frequentServiceView && !liveRoutesOnly && !filterToAgencies;
  const { compareSide, setCompareSide, compareActive, compareLinked, setCompareLinked } = useCompareState({ searchParams, pathname, compareAvailable, day, period, maxHeadway });

  useFilterAnalytics({ agencies, analyticsApp, day, hideSpan, livePollingOnly, maxHeadway, period, selectedAgencies, selectedModes });

  // Frequent Service draws its route card over the research info card, so a selection there counts too.
  const selectionUiVisible = (showSelectionUi || frequentServiceView) && (!!selectedRoute || !!selectedStop || !!disambiguationRoutes?.length || !!selectedAgencySlug);
  const showSidebar = showUi || selectionUiVisible;

  useEffect(() => {
    const selectedAgency = selectedRoute?.split('::')[0] ?? selectedStop?.split('::')[0] ?? selectedAgencySlug ?? null;
    onSelectedMapAgencyChange?.(selectedAgency);
  }, [onSelectedMapAgencyChange, selectedRoute, selectedStop, selectedAgencySlug]);

  useEffect(() => {
    onSelectionActiveChange?.(selectionUiVisible);
  }, [onSelectionActiveChange, selectionUiVisible]);

  const { bounds, mapZoom, onBoundsChange, boundsB, zoomB, onBoundsChangeB } = useViewportBounds({ initialMapCenter, initialMapBounds, agencies });
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null);
  const nearbyPanelRef = useRef<HTMLDivElement>(null);
  const onLocate = useCallback((lat: number, lon: number) => setUserLocation({ lat, lon }), []);
  const clearUserLocation = useCallback(() => setUserLocation(null), []);
  const [isTilesLoading, setIsTilesLoading] = useState(false);
  const [isBasemapLoading, setIsBasemapLoading] = useState(false);

  // The map draws its routes from the tiles. Agency JSON is fetched first for what is selected or
  // pending, and for the rest of the viewport only after the tiles settle (or at once for modes that
  // draw from it, and when the search box is open for its suggestions).
  const viewportLoadOpen = useViewportLoadGate(isTilesLoading);
  const compareViewB = compareSideBView(compareLinked, { bounds, zoom: mapZoom }, { bounds: boundsB, zoom: zoomB });
  // Unlinked, map B may sit over agencies map A is not near: they load first, like a selected route's.
  const compareBSlugKey = useMemo(
    () => (compareActive && !compareLinked ? viewportAgencySlugs(agencies, compareViewB.bounds, compareViewB.zoom).sort().join('|') : ''),
    [compareActive, compareLinked, agencies, compareViewB.bounds, compareViewB.zoom],
  );
  const priorityAgencySlugs = useMemo(() => {
    const slugOf = (key: string | null | undefined) => (key ? key.split('::')[0] : null);
    const stopBackRouteSlug = selectedStop && stopBackTargetState?.kind === 'route' ? slugOf(stopBackTargetState.route) : null;
    return [slugOf(selectedRoute), slugOf(selectedStop), stopBackRouteSlug, pendingLiveRoute?.slug, pendingNightRoute?.slug, pendingBustangRoute?.slug, ...(pendingRouteChooser ?? []).map(slugOf)]
      .filter((slug): slug is string => !!slug)
      .filter((slug, index, slugs) => slugs.indexOf(slug) === index)
      .concat(compareBSlugKey ? compareBSlugKey.split('|') : []);
  }, [selectedRoute, selectedStop, stopBackTargetState, pendingLiveRoute?.slug, pendingNightRoute?.slug, pendingBustangRoute?.slug, pendingRouteChooser, compareBSlugKey]);
  const { layers, loadedCount, requestedCount, isLoading, failedSlugs, unpublishedSlugs } = useAgencyData(agencies, bounds, {
    showCorridorBand: false,
    searchQuery: searchFocused ? query : '',
    zoom: mapZoom,
    dataSaver: dataSaver || slowConnectionActive,
    selectedAgencySlug,
    priorityAgencySlugs,
    urgentViewport: searchFocused || nightServiceView || frequentServiceView || userLocation !== null || compareActive,
    viewportLoadOpen,
  });
  const countsReady = mapCountsReady({ showMapContext, isLoading, inViewRouteCount: mapContextRouteCount });


  useEffect(() => {
    onLayersChange?.(layers);
  }, [layers, onLayersChange]);

  const viewportSlugKey = useMemo(() => viewportAgencySlugs(agencies, bounds, mapZoom).sort().join('|'), [agencies, bounds, mapZoom]);
  // #1692: an agency credited only for its feed's publisher (511) shows that publisher's line, not its own name.
  // CIV-3120 (Ryan, 2026-11-27: "Credit an agency in the pill only while at least one of its routes is drawn on the map"):
  // the agencies with a route drawn, from the same drawn routes the route count reads (MapCanvas → drawnAgencySlugs).
  const [drawnSlugKey, setDrawnSlugKey] = useState('');
  const drawnAgencySlugs = useMemo(() => (drawnSlugKey ? drawnSlugKey.split('|') : []), [drawnSlugKey]);
  useEffect(() => {
    onViewportAgencySlugsChange?.(viewportSlugKey ? viewportSlugKey.split('|') : []);
  }, [viewportSlugKey, onViewportAgencySlugsChange]);
  const centreSlugKey = useMemo(() => centreAgencySlugs(agencies, bounds).sort().join('|'), [agencies, bounds]);
  useEffect(() => {
    onCentreAgencySlugsChange?.(centreSlugKey ? centreSlugKey.split('|') : []);
  }, [centreSlugKey, onCentreAgencySlugsChange]);

  // Near You sits in the left card slot (CIV-930), so it shows only while no other card is there. A route
  // opened from it gets "← Near You", which closes the route and shows Near You again.
  const [nearYouRoute, setNearYouRoute] = useState<string | null>(null);
  useEffect(() => { if (!userLocation) setNearYouRoute(null); }, [userLocation]);
  const nearYouCovered = !!(selectedRoute || selectedStop || selectedAgencySlug || onDemandStopAgencySlug
    || disambiguationRoutes?.length || mapContextOpen || searchOverlayHidesPanel(searchFocused, query));
  const { phoneMapErrors, setPhoneMapErrors, listedMapErrors, setListedMapErrors, phoneErrorsInRow, countsRowShown, mapErrorsPanelRef } = useMapErrorsCard({ isPhoneScreen, showUi, nightServiceView });
  const mapErrorsShown = (showUi || countsRowShown) && !!listedMapErrors && !nearYouCovered;
  const nearYouShown = showUi && !!userLocation && !nearYouCovered && !mapErrorsShown;
  const openNearYouRoute = useCallback((key: string | null) => {
    setNearYouRoute(key);
    setSelectedRoute(key);
  }, []);
  // A route opened from the Night Service list gets "← Overnight service", which closes the route and puts the
  // map back where the list was (#1326). Other routes keep their agency card as the back target.
  const [nightListRoute, setNightListRoute] = useState<ListOpenedRoute | null>(null);
  useEffect(() => { if (!nightServiceView && !bustangView) setNightListRoute(null); }, [nightServiceView, bustangView]);

  const { focusRoutes, connectionsBarControls } = useConnectionsBar({ connectionsBar, selectedRoute, day, layers });
  // Once another route (or none) is open, the list no longer opened what is shown.
  useEffect(() => {
    setNightListRoute(current => (current && current.routeKey !== selectedRoute ? null : current));
  }, [selectedRoute]);

  useEffect(() => {
    if (!nearYouShown) return;
    function onPointerDown(e: PointerEvent) {
      const target = e.target as Node;
      if (nearbyPanelRef.current?.contains(target) || isInCardLayer(target)) return;
      if ((target as Element).closest?.(`[aria-label="${LOCATE_ME_LABEL}"]`)) return;
      clearUserLocation();
    }
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [nearYouShown, clearUserLocation]);

  const nearbyRoutes = useNearbyRoutes(userLocation, layers, day, period);
  // Bustang connections draws its agencies' routes at any frequency, whatever the map's own (hidden) filters say: Bustang
  // runs a few trips a day, so a saved frequency, span or limited-service filter would hide the very routes the view is
  // about. The saved filters themselves stay as they are.
  const mapMaxHeadway = bustangView ? Infinity : maxHeadway;
  const { stats, searchMatches, searchMatchResults: loadedRouteMatches, searchStopMatchResults: loadedStopMatches, matchesQuery, q, filteredLayers, mapFilteredLayers, routesForStop, tileFilter } = useIntervalStats(layers, {
    query,
    maxHeadway: mapMaxHeadway,
    agencies: selectedAgencies,
    modes: selectedModes,
    day,
    period,
    selectedStop,
    selectedRoute,
    bounds,
    hideSpan: hideSpan && !bustangView,
    hideLimitedService: hideLimitedService && !bustangView,
    livePollingOnly,
    showCorridors: false,
    showCorridorBand: false,
    hoveredBranch,
  });

  const { indexSearch, searchMatchResults, searchStopMatchResults } = useMergedSearch({ agencies, searchFocused, query, bounds, layers, loadedRouteMatches, loadedStopMatches });

  // Side B runs the shared filter with its own day, time and frequency. With compare off it gets
  // no layers, so the extra pass costs nothing.
  const { compareA, compareB } = useCompareSides({ day, period, maxHeadway, compareSide });
  const compareStats = useIntervalStats(compareActive ? layers : EMPTY_LAYERS, {
    query,
    maxHeadway: compareB.maxHeadway,
    agencies: selectedAgencies,
    modes: selectedModes,
    day: compareB.day,
    period: compareB.period,
    selectedStop,
    selectedRoute,
    bounds: compareViewB.bounds,
    hideSpan,
    hideLimitedService,
    livePollingOnly,
    showCorridors: false,
    showCorridorBand: false,
    hoveredBranch,
  });

  // Linked (the default), the two maps share one view: whichever one the user moves leads. Unlinked,
  // each map moves on its own. Linking again snaps B to A's view. Resets to linked whenever compare opens.
  const [mapA, setMapA] = useState<maplibregl.Map | null>(null);
  const [mapB, setMapB] = useState<maplibregl.Map | null>(null);
  const {
    compareTransitions, compareEntering, compareEasing, compareLeaving, compareFadeIn, compareBDrawn,
    startCompare, exitCompare, setRenderedA, setRenderedB,
    shownLabelA, shownCountA, shownLabelB, shownCountB, compareSideAShown, compareSideBShown,
  } = useCompareView({ compareActive, compareLinked, setCompareLinked, compareSide, setCompareSide, compareA, compareB, mapA, mapB, onCompareActiveChange, navigate });
  const routeCardBack = useMemo(() => {
    const target = resolveRouteCardBack({ selectedRoute, nightServiceView, bustangView, nightListRoute, nearYouRoute, hasUserLocation: !!userLocation });
    if (target?.kind === 'nearYou') return { to: NEAR_YOU_TITLE, onClick: () => setSelectedRoute(null) };
    if (target?.kind === 'nightList' || target?.kind === 'bustangList') {
      return {
        to: target.kind === 'nightList' ? NIGHT_LIST_TITLE : BUSTANG_LIST_TITLE,
        onClick: () => {
          setSelectedRoute(null);
          setNightListRoute(null);
          if (target.camera) mapA?.jumpTo(target.camera);
        },
      };
    }
    return undefined;
  }, [selectedRoute, nightServiceView, bustangView, nightListRoute, nearYouRoute, userLocation, mapA]);

  const { researchCounts, researchEmptyNotice } = useResearchCounts({ nightServiceView, nightServiceFrequency, frequentServiceView, frequentServiceDays, frequentServiceFrequency, frequentServiceWindow, selectedModes, layers, agencies, isLoading });

  const selectedRouteOutOfFilter = useSelectedRouteOutOfFilter({ selectedRoute, frequentServiceView, nightServiceView, bustangView, maxHeadway, period, day, layers, selectedAgencies, selectedModes, hideSpan, hideLimitedService, livePollingOnly, routesForStop });

  useMapFilterPersistence({ maxHeadway, day, hideSpan, hideLimitedService, selectedAgencies, agencies, selectedModes, agencyUrlRuleRef, agencySelectionUserChangedRef });

  useEffect(() => {
    onStatsChange?.(stats);
  }, [stats, onStatsChange]);
  usePendingRouteHandoffs({ layers, day, mapA, setSelectedRoute, setNightListRoute, pendingLiveRoute, onPendingLiveRouteHandled, pendingNightRoute, onPendingNightRouteHandled, pendingBustangRoute, onPendingBustangRouteHandled });

  // Clear map selection states when switching away from the Frequency app
  useEffect(() => {
    if (!showUi && !showSelectionUi) {
      setSelectedRoute(null);
      setSelectedStop(null);
      setDisambiguationRoutes(null);
      setOnDemandStopAgencySlug(null);
      setSelectedAgencySlug?.(null);
    }
  }, [showUi, showSelectionUi]);

  useEffect(() => { if (selectedRoute) { setOnDemandStopAgencySlug(null); onAgencyCardClose?.(); } }, [selectedRoute, onAgencyCardClose]);
  useEffect(() => { if (selectedStop) { setOnDemandStopAgencySlug(null); onAgencyCardClose?.(); } }, [selectedStop, onAgencyCardClose]);

  const stopCardBack = useStopCardBack({ stopBackTargetState, agencies, layers, setSelectedStop, setSelectedRoute, setOnDemandStopAgencySlug, setSelectedAgencySlug });
  useEffect(() => { setHoveredBranch(null); }, [selectedRoute, selectedStop]);

  const clearMapSelection = useCallback(() => {
    setSelectedRoute(null);
    setSelectedStop(null);
    setDisambiguationRoutes(null);
    setHoveredBranch(null);
    setOnDemandStopAgencySlug(null);
    onAgencyCardClose?.();
  }, [onAgencyCardClose]);
  // An agency or on-demand card's "← Map" (CIV-929): closes the card, as a click on the map outside it does.
  const closeAgencyCard = useCallback(() => {
    setOnDemandStopAgencySlug(null);
    onAgencyCardClose?.();
  }, [onAgencyCardClose]);
  // The user dismissing the map's selection (empty-map click, Escape): clears it and tells any other
  // view's panel over the map to close the same way (History, #1031). Data-driven clears don't.
  const dismissMapSelection = useCallback(() => {
    clearMapSelection();
    // An empty-map click closes Near You too, not just a route opened from it.
    clearUserLocation();
    onMapDismiss?.();
  }, [clearMapSelection, clearUserLocation, onMapDismiss]);

  const { missingRoute, setMissingRoute, missingLinkCard, dismissMissingLinkCard } = useMissingSelection({ agencies, allAgencies, selectedRoute, selectedStop, selectedAgencySlug, searchFocused, onDemandStopAgencySlug, layers, day, clearMapSelection, onLiveRouteSelected, setSelectedRoute, setOnDemandStopAgencySlug });

  // Route card is hidden while search is focused — blur so the card appears on map select.
  useEffect(() => {
    if (selectedRoute) setSearchFocused?.(false);
  }, [selectedRoute, setSearchFocused]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (!selectedRoute && !selectedStop && !disambiguationRoutes?.length && !selectedAgencySlug && !onDemandStopAgencySlug && !externalPanelOpen) return;
      dismissMapSelection();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedRoute, selectedStop, disambiguationRoutes, selectedAgencySlug, onDemandStopAgencySlug, externalPanelOpen, dismissMapSelection]);

  const { liveOverlay, handedToLiveRef, liveMapRoute } = useLiveHandoff({ onLiveRouteSelected, selectedRoute, layers, setSelectedRoute });

  useSelectionLinkSync({ selectedRoute, selectedStop, pageView, handedToLiveRef, stopBackTargetState, disambiguationRoutes, setDisambiguationRoutes, pendingRouteChooser, setPendingRouteChooser, selectedAgencySlug, onDemandStopAgencySlug, showUi, showSelectionUi, layers, failedSlugs });

  // Sync filter state (maxHeadway, period) to URL for active view persistence (refresh/share).
  useFilterUrlSync({ maxHeadway, period });
  useLinkPathRewrite({ pathname, showUi, showSelectionUi, maxHeadway, period, hideSpan, hideLimitedService, selectedRoute, selectedStop, selectedOnDemandSelection, agencies, selectedAgencies, selectedModes, compareActive, compareSide });

  // Search-result hover → highlight that route on the map, fading the rest
  const [hoveredSearchRoute, setHoveredSearchRoute] = useState<string | null>(null);
  useEffect(() => {
    if (!searchFocused) setHoveredSearchRoute(null);
  }, [searchFocused]);

  const { footerRowRef, footerHeight } = useFooterHeight();

  // The settings panel's, in its two places.
  const filterPanelProps = {
    lightMode, setLightMode, hideSpan, hideLimitedService, setHideSpan, setHideLimitedService, livePollingOnly,
    setLivePollingOnly, onInfoOpen, maxHeadway, setMaxHeadway, selectedModes, setSelectedModes, day, setDay, period,
    setPeriod, agencies, allAgencies, selectedAgencies, bounds, hideLowQuality, setHideLowQuality, feedQualityEnabled,
    showMapLegend, setShowMapLegend, dataSaver, setDataSaver,
    limitedServiceRouteCount: isLoading ? null : stats?.limitedService ?? null,
    inFrequency: showUi,
    setSelectedAgencies: setSelectedAgenciesByUser,
    compare: compareAvailable ? { side: compareActive ? compareSide : null, onStart: startCompare, onExit: exitCompare, onChange: setCompareSide } : undefined,
  };
  // The map's and the comparison map's; each still passes its own layers, day, filters and callbacks.
  const sharedMapProps = {
    contextMetric, agencies, layers, selectedRoute, highlightRoutes, hoveredSearchRoute, hoveredBranch,
    setSelectedRoute, selectedStop, setSelectedStop, setDisambiguationRoutes, lightMode, resetViewKey, areaFocus,
    onLocate, mapContextOpen, mapContextView, showRouteLayers, liveRoutesOnly, filterToAgencies, agencyFilterSlugs, focusAgencySlugs,
    onHistoryRouteClick, selectedAgencySlug, setSelectedAgencySlug, selectedOnDemandZoneId, nightServiceView,
    nightServiceFrequency, exportTitle, frequentServiceView, frequentServiceDays, frequentServiceFrequency,
    frequentServiceWindow, selectedModes, selectedAgencies, initialMapCenter, initialMapBounds, setQuery,
    onMapDismiss, sidebarLeft, searchBarWidth,
    onOnDemandStopClick: handleOnDemandStopClick,
    onOnDemandZoneClick: handleOnDemandZoneClick,
    selectedOnDemandSlug: selectedRoute || selectedStop ? null : selectedOnDemandSlug,
    agencyDataLoading: isLoading,
    agencyDataFailedCount: failedSlugs.size,
    onClearSelection: clearMapSelection,
  };
  return (
    // #1792: in Compare every sidebar card opens below map A's filter pill (Panel reads this).
    <CompareCardTopProvider top={comparePanelTop(compareActive, searchFocused, query)}>
    <div className={`relative w-full h-full transition-colors ${TRANSITION_BASE}`} style={mapFooterStyle(footerHeight)}>

      <div className={`absolute inset-0 flex ${compareActive ? 'flex-col sm:flex-row gap-1 bg-[var(--text-primary)]' : ''}`}>
        {/* Map A: while Compare's split eases in, it glides to the centre of its half and resizes once at the end. */}
        <ModeSplitPane enabled={FEATURES.modeTransitions} anchor="center" entering={compareEntering} easing={compareEasing} leaving={compareLeaving} divider={COMPARE_DIVIDER} className="relative flex-1 min-h-0 min-w-0"
          overlay={compareActive && (
            <CompareSideSlot side="A" className={modeFadeWhen(compareTransitions, compareSideAShown)}>
              <CompareSideBar
                side="A"
                settings={compareA}
                labelSettings={shownLabelA}
                onChange={next => { setDay(next.day); setPeriod(next.period); setMaxHeadway(next.maxHeadway); }}
                counts={shownCountA}
              />
            </CompareSideSlot>
          )}
        >
          <MapCanvas
            {...sharedMapProps}
            onContextYearChange={setContextYear}
            filteredLayers={filteredLayers}
            mapFilteredLayers={mapFilteredLayers}
            maxHeadway={mapMaxHeadway}
            period={period}
            q={q}
            liveSelectedRoute={liveMapRoute}
            focusRoutes={focusRoutes}
            matchesQuery={matchesQuery}
            routesForStop={routesForStop}
            onBoundsChange={onBoundsChange}
            onUserMove={onUserMoveMap}
            showMapContext={showMapContext}
            onMapContextOpenChange={setMapContextOpen}
            onMapContextAgencyCountChange={setMapContextAgencyCount}
            onMapContextRouteCountChange={setMapContextRouteCount}
            onDrawnAgencySlugsChange={setDrawnSlugKey}
            day={day}
            hideSpan={hideSpan && !bustangView}
            tileFilter={tileFilter}
            exportEnabled={exportEnabled && !compareActive}
            initialOnDemandSlug={initialMapCenter || !onDemandAllowed ? null : readUrlParam(searchParams, MAP_URL.onDemand)?.split('::', 1)[0] ?? null}
            onTileLoadingChange={setIsTilesLoading}
            onBasemapLoadingChange={setIsBasemapLoading}
            onMapReady={setMapA}
            pageView={pageView}
            onPhoneErrorsChange={setPhoneMapErrors}
            showMapControls={!compareActive}
        onRenderedRouteKeysChange={compareActive ? setRenderedA : undefined}
          />
        </ModeSplitPane>
        {(compareActive || compareLeaving) && (
          // Map B's half: slides in as a plain panel already showing "Loading map…"; map B is set up once it has arrived.
          // Closing, map B goes at once and its half slides back out as a plain panel (CIV-1567).
          <ModeSplitPane enabled={compareTransitions || compareLeaving} anchor="left" entering={compareEntering} easing={compareEasing} leaving={compareLeaving} divider={COMPARE_DIVIDER} className="relative flex-1 min-h-0 min-w-0"
            placeholder={<ModeLoadingLabel label={loadingText('map')} />}>
            <ModeEnter enabled={compareTransitions} ready={compareBDrawn} label={loadingText('map')}>
              <MapCanvas
            {...sharedMapProps}
                filteredLayers={compareStats.filteredLayers}
                mapFilteredLayers={compareStats.mapFilteredLayers}
                maxHeadway={compareB.maxHeadway}
                period={compareB.period}
                q={compareStats.q}
                matchesQuery={compareStats.matchesQuery}
                routesForStop={compareStats.routesForStop}
                onBoundsChange={onBoundsChangeB}
                showMapContext={false}
                day={compareB.day}
                hideSpan={hideSpan}
                tileFilter={compareStats.tileFilter}
                exportEnabled={false}
                initialOnDemandSlug={null}
                secondary
                showMapControls
                onMapReady={setMapB}
        onRenderedRouteKeysChange={setRenderedB}
              />
            <CompareSideSlot side="B" className={modeFadeWhen(compareTransitions, compareSideBShown)}>
              <CompareSideBar
                side="B"
                settings={compareSide!}
                labelSettings={shownLabelB}
                onChange={setCompareSide}
                counts={shownCountB}
              />
            </CompareSideSlot>
            </ModeEnter>
          </ModeSplitPane>
        )}
        {compareActive && (
          <div data-map-overlay="compare-link" className={`absolute left-1/2 top-1/2 ${Z_PANEL_RAISED} -translate-x-1/2 -translate-y-1/2 max-sm:hidden ${compareFadeIn}`}>
            <CompareLinkToggle linked={compareLinked} onChange={setCompareLinked} />
          </div>
        )}
      </div>

      {showMapLegend && !nightServiceView && !pageView && <PersistentMapLegend contextMetric={contextLayerAvailable() ? contextMetric : null} />}

      <MapFooterRow
        footerRowRef={footerRowRef}
        compareActive={compareActive}
        contextMetric={contextMetric}
        contextYear={contextYear}
        liveOverlay={liveOverlay}
        agencies={agencies}
        drawnAgencySlugs={drawnAgencySlugs}
        onInfoOpen={onInfoOpen}
        countsRowShown={countsRowShown}
        isLoading={isLoading}
        isTilesLoading={isTilesLoading}
        isBasemapLoading={isBasemapLoading}
        onDemandFailedInFooter={!!onDemandFailedInFooter}
        stats={stats}
        researchCounts={researchCounts}
        researchEmptyNotice={researchEmptyNotice}
        failedSlugs={failedSlugs}
        phoneErrorsInRow={phoneErrorsInRow}
        loadedCount={loadedCount}
        requestedCount={requestedCount}
        listedMapErrors={listedMapErrors}
        setListedMapErrors={setListedMapErrors}
        phoneMapErrors={phoneMapErrors}
        frequentServiceView={frequentServiceView}
        frequentServiceFrequency={frequentServiceFrequency}
        nightServiceView={nightServiceView}
        nightServiceFrequency={nightServiceFrequency}
        countsReady={countsReady}
        showMapContext={showMapContext}
        mapContextRouteCount={mapContextRouteCount}
        mapContextAgencyCount={mapContextAgencyCount}
        mapContextOpen={mapContextOpen}
        mapContextView={mapContextView}
        setMapContextView={setMapContextView}
        setMapContextOpen={setMapContextOpen}
        showMatchPercentage={showMatchPercentage}
      />

      <SelectionCards
        showUi={showUi}
        showSelectionUi={showSelectionUi}
        agencies={agencies}
        layers={layers}
        day={day}
        period={period}
        maxHeadway={maxHeadway}
        selectedModes={selectedModes}
        hideSpan={hideSpan}
        hideLimitedService={hideLimitedService}
        sidebarLeft={sidebarLeft}
        searchBarWidth={searchBarWidth}
        onInfoOpen={onInfoOpen}
        onAgencyCardClose={onAgencyCardClose}
        searchFocused={searchFocused}
        query={query}
        selectedRoute={selectedRoute}
        setSelectedRoute={setSelectedRoute}
        selectedStop={selectedStop}
        selectedAgencySlug={selectedAgencySlug}
        setSelectedAgencySlug={setSelectedAgencySlug}
        disambiguationRoutes={disambiguationRoutes}
        selectedOnDemandSlug={selectedOnDemandSlug}
        selectedOnDemandZoneId={selectedOnDemandZoneId}
        setOnDemandStopAgencySlug={setOnDemandStopAgencySlug}
        handleOnDemandZoneClick={handleOnDemandZoneClick}
        agencyCardRef={agencyCardRef}
        closeAgencyCard={closeAgencyCard}
        clearMapSelection={clearMapSelection}
        missingRoute={missingRoute}
        setMissingRoute={setMissingRoute}
        missingLinkCard={missingLinkCard}
        dismissMissingLinkCard={dismissMissingLinkCard}
        failedSlugs={failedSlugs}
        unpublishedSlugs={unpublishedSlugs}
        mapErrorsShown={mapErrorsShown}
        mapErrorsPanelRef={mapErrorsPanelRef}
        listedMapErrors={listedMapErrors}
        nearYouShown={nearYouShown}
        nearbyPanelRef={nearbyPanelRef}
        nearbyRoutes={nearbyRoutes}
        isLoading={isLoading}
        openNearYouRoute={openNearYouRoute}
        userLocation={userLocation}
      />

      {viewTabsPortalContainer && (compareAvailable || compareTabElsewhere) && createPortal(
        <CompareTab active={compareActive} onStart={compareAvailable ? startCompare : compareTabElsewhere!} onExit={exitCompare} />,
        viewTabsPortalContainer,
      )}

      {moreMenuPortalContainer && compareAvailable && createPortal(
        <CompareMenuItem active={compareActive} onStart={startCompare} onExit={exitCompare} onDone={() => onMoreMenuDone?.()} />,
        moreMenuPortalContainer,
      )}
      <HeaderControls
        headerPortalContainer={headerPortalContainer}
        showUi={showUi}
        hideFilterPanel={hideFilterPanel}
        nightServiceView={nightServiceView}
        historyView={historyView}
        connectionsBar={connectionsBar}
        studioFilters={studioFilters}
        selectedModes={selectedModes}
        setSelectedModes={setSelectedModes}
        allAgencies={allAgencies}
        agencies={agencies}
        selectedAgencies={selectedAgencies}
        setSelectedAgenciesByUser={setSelectedAgenciesByUser}
        bounds={bounds}
        maxHeadway={maxHeadway}
        setMaxHeadway={setMaxHeadway}
        day={day}
        setDay={setDay}
        period={period}
        setPeriod={setPeriod}
        frequentServiceView={frequentServiceView}
        frequentServiceDays={frequentServiceDays}
        setFrequentServiceDays={setFrequentServiceDays}
        frequentServiceFrequency={frequentServiceFrequency}
        setFrequentServiceFrequency={setFrequentServiceFrequency}
        frequentServiceWindow={frequentServiceWindow}
        setFrequentServiceWindow={setFrequentServiceWindow}
        nightServiceFrequency={nightServiceFrequency}
        setNightServiceFrequency={setNightServiceFrequency}
        compareActive={compareActive}
        connectionsBarControls={connectionsBarControls}
        filterPanelProps={filterPanelProps}
        contextMetric={contextMetric}
        setContextMetric={setContextMetric}
        isLoading={isLoading}
        stats={stats}
      />

      <div className={`transition-opacity ${TRANSITION_BASE} ${showSidebar ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      <SidebarControls
        query={query}
        setQuery={setQuery}
        searchFocused={searchFocused}
        setSearchFocused={setSearchFocused}
        onSearchRouteHover={setHoveredSearchRoute}
        searchMatches={searchMatches}
        searchMatchResults={searchMatchResults}
        searchStopMatchResults={searchStopMatchResults}
        searchPending={indexSearch.pending}
        maxHeadway={maxHeadway}
        agencies={agencies}
        period={period}
        setPeriod={setPeriod}
        selectedStop={selectedStop}
        setSelectedStop={setSelectedStop}
        selectedRoute={selectedRoute}
        setSelectedRoute={setSelectedRoute}
        disambiguationRoutes={disambiguationRoutes}
        setDisambiguationRoutes={setDisambiguationRoutes}
        layers={layers}
        currentDay={day}
        hideSpan={hideSpan}
        setSelectedAgencySlug={setSelectedAgencySlug}
        onSelectArea={handleSelectArea}
        nightServiceView={nightServiceView}
        sidebarLeft={sidebarLeft}
        searchBarWidth={searchBarWidth}
        analyticsApp={analyticsApp}
        bounds={bounds}
        hoveredBranch={hoveredBranch}
        setHoveredBranch={setHoveredBranch}
        selectedRouteOutOfFilter={selectedRouteOutOfFilter && !compareActive}
        compareActive={compareActive}
        compareSideB={compareActive ? compareSide : null}
        setCompareSideB={setCompareSide}
        onInfoOpen={onInfoOpen}
        searchEnterRef={searchEnterRef}
        stopBack={stopCardBack}
        routeBack={routeCardBack}
        routeCardExtra={routeCardExtra}
        stopCardExtra={stopCardExtra}
        drawnAgencySlugs={drawnAgencySlugs}
      />
      </div>
    </div>
    </CompareCardTopProvider>
  );
}
