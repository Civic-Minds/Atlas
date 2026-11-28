import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { RouteTitleName } from '../../components/RouteRowName';
import { PanelBody } from '../../components/ui/Panel';
import StudioPanel from '../../components/ui/WidePanel';
import Widget from '../../components/Live/tool/Widget';
import { PanelSectionsProvider } from '../../components/Live/panelSections';
import { CardHelpNotice, SidebarCardHeader, SidebarCardHeaderBlock, SidebarCardShell } from '../../components/Interval/cardUi';
import PanelEmpty from '../../components/ui/PanelEmpty';
import ViewLoadingPanel from '../../components/ViewLoadingPanel';
import { LIVE_NOTHING_ACTIVE, LIVE_NOTHING_ACTIVE_HINT } from '../../content/noticeCopy';
import { usePageMapOverlay } from '../../context/PageMapOverlay';
import { useLiveVehiclesMapOverlay, type LiveVehicle } from '../../context/LiveVehiclesMapOverlay';
import { useLiveFeeds } from '../../hooks/useLiveFeeds';
import { liveFollowsRoute } from '../../../shared/livePollingConfig';
import { useStudioMapFrame } from '../../context/StudioMapFrame';
import { useAgencyGeo } from '../../hooks/useAgencyGeo';
import { useLiveAgencyName } from '../../hooks/useLiveAgencyName';
import type { ShapeProperties } from '../../hooks/useIntervalStats';
import { buildRouteFacts, type RouteLabel } from '../../utils/routeFacts';
import { fleetNetworkTitle } from '../../../shared/studioWording';
import { StudioRouteSearch, useStudioSearchOpen } from './StudioSearch';
import StudioChips, { type StudioMenu } from './StudioChips';
import RouteRightNow from './RouteRightNow';
import { FleetNowTable } from './Fleet';

/**
 * CIV-3188 (b), CIV-3173 (Ryan picked 1: "Until each has a week of data, Studio lists all 5 with live buses only"): Studio
 * Live for a city the Live map shows vehicles for that has no weekly figures yet. Only Studio's existing live parts: the
 * agency panel's "In service now" table (Fleet's), the top bar's route search, and a route's own Right now rows
 * (RouteRightNow, the map card's), with the Live map's vehicle dots on the map. No week figures, so no Time chip, no Views and no segments on the map.
 */
const NO_VEHICLES: LiveVehicle[] = [];

export default function LiveVehiclesOnly({ slug, route, setRoute, agencyMenu, headerPortal, frameStyle, frameTo }: {
  slug: string;
  route: string | null;
  setRoute: (r: string | null) => void;
  agencyMenu: StudioMenu | null;
  headerPortal: Element | null;
  frameStyle: CSSProperties;
  /** The city's corners (longitude, latitude), so the map moves to it as the no-data note does (no lines drawn). */
  frameTo?: readonly [number, number][] | null;
}) {
  const agencyName = useLiveAgencyName(slug);
  const geo = useAgencyGeo(slug);
  const cardRef = useRef<HTMLDivElement | null>(null);
  // Only the routes Live follows here (YRT: Viva Blue), so the search never opens a route Live has no vehicles for.
  const routes = useMemo(() => {
    const seen = new Map<string, { route: string; longName: string | null; routeType: number | null; label: RouteLabel }>();
    for (const f of geo?.features ?? []) {
      const p = f.properties as ShapeProperties | null;
      if (p?.routeShortName && !seen.has(p.routeShortName) && liveFollowsRoute(slug, p.routeShortName)) seen.set(p.routeShortName, { route: p.routeShortName, longName: p.routeLongName ?? null, routeType: p.routeType ?? null, label: buildRouteFacts(p, slug).label });
    }
    return [...seen.values()];
  }, [geo, slug]);
  const routeRow = route ? routes.find(r => r.route === route) ?? null : null;
  // The route's one label, from route facts (CIV-984), as every route list and card shows it.
  const label = routeRow?.label ?? null;

  const { setOverlay } = usePageMapOverlay();
  const { frameKey, framedMemory } = useStudioMapFrame();
  useEffect(() => {
    setOverlay({ layer: { kind: 'lines', lines: [], frameTo: frameTo ?? undefined }, selected: null, onPick: () => {}, frameKey, framedMemory, frameCard: cardRef });
  }, [setOverlay, frameTo, frameKey, framedMemory]);
  useEffect(() => () => setOverlay(null), [setOverlay]);
  // The live vehicles on the map, drawn by the map's own Live vehicle layer (the Live map's dots); an open route stays at
  // full strength and the others fade, as on the Live map.
  const { vehiclesBySlug, errorBySlug } = useLiveFeeds(true, [slug], slug);
  const feedError = errorBySlug[slug] ?? null;
  const vehicles = vehiclesBySlug[slug] ?? NO_VEHICLES;
  // "In service now" counts the vehicles the map draws (the same live answer), so the panel and the map agree.
  const runningNow = useMemo(() => (vehiclesBySlug[slug] ? { onTrip: vehicles.length, noTrip: null } : null), [vehiclesBySlug, slug, vehicles.length]);
  const { setOverlay: setVehicleOverlay } = useLiveVehiclesMapOverlay();
  useEffect(() => {
    setVehicleOverlay({ vehicles, focus: route ? { agencySlug: slug, routeShortName: route } : null });
  }, [setVehicleOverlay, vehicles, slug, route]);
  useEffect(() => () => setVehicleOverlay(null), [setVehicleOverlay]);

  const searchOpen = useStudioSearchOpen();
  return (
    <>
      <StudioChips container={headerPortal} menus={[agencyMenu]} />
      {searchOpen ? (
        <StudioRouteSearch agencySlug={slug} agencyName={agencyName} routes={routes} onPick={setRoute} frameStyle={frameStyle} />
      ) : route && label ? (
        <StudioPanel ref={cardRef} style={frameStyle} aria-label={label.text}>
          <PanelBody className="px-4 pt-4 pb-2">
            <SidebarCardShell>
              <SidebarCardHeaderBlock>
                <SidebarCardHeader back={{ to: agencyName, onClick: () => setRoute(null) }} title={<RouteTitleName label={label} />} />
              </SidebarCardHeaderBlock>
              <PanelSectionsProvider>
                <RouteRightNow slug={slug} routeShortName={route} />
              </PanelSectionsProvider>
            </SidebarCardShell>
          </PanelBody>
        </StudioPanel>
      ) : !vehiclesBySlug[slug] && !feedError ? (
        <ViewLoadingPanel what={agencyName} />
      ) : !vehicles.length ? (
        // A feed that isn't answering, or no vehicle running: the Live map's own lines (LiveVehicles), never an empty panel.
        <StudioPanel ref={cardRef} style={frameStyle} aria-label={agencyName}>
          <PanelEmpty kind={feedError ? 'error' : 'empty'} detail={feedError ? undefined : <CardHelpNotice message={LIVE_NOTHING_ACTIVE_HINT} />}>{feedError ?? LIVE_NOTHING_ACTIVE}</PanelEmpty>
        </StudioPanel>
      ) : (
        <StudioPanel ref={cardRef} style={frameStyle} aria-label={agencyName}>
          <PanelBody className="px-4 pt-3 pb-3">
            <PanelSectionsProvider>
              <Widget title={fleetNetworkTitle(undefined)}>
                <FleetNowTable modes={undefined} runningNow={runningNow} scheduledNow={null} />
              </Widget>
            </PanelSectionsProvider>
          </PanelBody>
        </StudioPanel>
      )}
    </>
  );
}
