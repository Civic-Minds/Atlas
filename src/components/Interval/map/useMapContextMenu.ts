import { useEffect, useState } from 'react';
import type * as maplibregl from 'maplibre-gl';
import { urlView } from '../../../utils/regionView';
import { mergeUrlSearchParams } from '../../../utils/syncUrlParams';
import { MAP_URL, linkUpdate } from '../../../utils/urlSchema';
import { trackEvent, withShareTags, SHARE_UTM_MEDIUM_LINK, type ShareMedium } from '../../../lib/analytics';
import { CLIPBOARD_DENIED, LOCATION_URL_COPIED } from '../../../../shared/noticeCopy';

/**
 * Right-click a spot to open a small menu: copy a URL pointing at that exact
 * location + current zoom (handy for a bug report or handing someone the
 * precise spot under the cursor), or jump straight to filing a GitHub issue
 * pre-filled with that URL. Also reports the user's own pans and zooms (onUserMove).
 */
export function useMapContextMenu(
  mapRef: React.RefObject<maplibregl.Map | null>,
  mapLoaded: boolean,
  { zoom, secondaryRef, onUserMoveRef, showMapHint }: {
    zoom: number;
    secondaryRef: React.RefObject<boolean>;
    onUserMoveRef: React.RefObject<(() => void) | undefined>;
    showMapHint: (text: string, kind?: 'error' | 'info') => void;
  },
) {
  const [mapContextMenu, setMapContextMenu] = useState<{ x: number; y: number; lat: number; lon: number } | null>(null);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    const onContextMenu = (e: maplibregl.MapMouseEvent) => {
      e.preventDefault();
      if (secondaryRef.current) return;
      setMapContextMenu({ x: e.point.x, y: e.point.y, lat: e.lngLat.lat, lon: e.lngLat.lng });
    };
    const closeMenu = () => setMapContextMenu(null);
    // MapLibre sets originalEvent only on moves the user made, not on fitBounds/flyTo/jumpTo.
    const onMoveStart = (e: { originalEvent?: unknown }) => {
      closeMenu();
      if (e.originalEvent) onUserMoveRef.current?.();
    };
    // Wheel zooms start without originalEvent on movestart, so the wheel itself counts as the user's move.
    const container = map.getCanvasContainer();
    const onWheel = () => onUserMoveRef.current?.();
    map.on('contextmenu', onContextMenu);
    map.on('click', closeMenu);
    map.on('movestart', onMoveStart);
    container.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      map.off('contextmenu', onContextMenu);
      map.off('click', closeMenu);
      map.off('movestart', onMoveStart);
      container.removeEventListener('wheel', onWheel);
    };
  }, [mapLoaded]);

  const buildLocationUrl = (lat: number, lon: number, medium?: ShareMedium): string => {
    const map = mapRef.current;
    const qs = mergeUrlSearchParams(window.location.search, linkUpdate({ lat: MAP_URL.lat, lon: MAP_URL.lon, zoom: MAP_URL.zoom }, urlView(lat, lon, map?.getZoom() ?? zoom)));
    const url = `${window.location.origin}${window.location.pathname}?${qs}`;
    return withShareTags(url, medium);
  };

  const handleCopyLocationUrl = () => {
    if (!mapContextMenu) return;
    const url = buildLocationUrl(mapContextMenu.lat, mapContextMenu.lon, SHARE_UTM_MEDIUM_LINK);
    navigator.clipboard.writeText(url).then(
      () => showMapHint(LOCATION_URL_COPIED),
      () => showMapHint(CLIPBOARD_DENIED, 'error'),
    );
    setMapContextMenu(null);
  };

  const handleReportIssue = () => {
    if (!mapContextMenu) return;
    const url = buildLocationUrl(mapContextMenu.lat, mapContextMenu.lon);
    trackEvent('report_issue_opened', { source: 'map_context_menu' });
    const title = `Map issue near ${mapContextMenu.lat.toFixed(5)}, ${mapContextMenu.lon.toFixed(5)}`;
    const body = `**Location:** ${url}\n\n**What’s wrong:**\n\n`;
    const issueUrl = `https://github.com/Civic-Minds/Atlas/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}&labels=${encodeURIComponent('user-reported')}`;
    window.open(issueUrl, '_blank', 'noopener,noreferrer');
    setMapContextMenu(null);
  };

  return { mapContextMenu, handleCopyLocationUrl, handleReportIssue };
}
