import { useEffect, useRef } from 'react';
import type { TimePeriod, DayType } from '../../hooks/useIntervalStats';
import type { Agency } from '../../App';
import { splitRouteKey } from '../../../shared/routeKey';
import { trackEvent } from '../../lib/analytics';

export function useSelectionAnalytics({ analyticsApp, selectedRoute, selectedStop }: {
  analyticsApp: string;
  selectedRoute: string | null;
  selectedStop: string | null;
}) {
  useEffect(() => {
    if (!selectedRoute) return;
    const { agencySlug, routeId, routeBranch } = splitRouteKey(selectedRoute);
    trackEvent('route_selected', { app: analyticsApp, agency_slug: agencySlug, route_id: routeId, route_branch: routeBranch });
  }, [analyticsApp, selectedRoute]);

  useEffect(() => {
    if (!selectedStop) return;
    const separator = selectedStop.indexOf('::');
    trackEvent('stop_selected', {
      app: analyticsApp,
      agency_slug: separator >= 0 ? selectedStop.slice(0, separator) : selectedStop,
      stop_id: separator >= 0 ? selectedStop.slice(separator + 2) : selectedStop,
    });
  }, [analyticsApp, selectedStop]);
}

export function useFilterAnalytics({ agencies, analyticsApp, day, hideSpan, livePollingOnly, maxHeadway, period, selectedAgencies, selectedModes }: {
  agencies: Agency[];
  analyticsApp: string;
  day: DayType;
  hideSpan: boolean;
  livePollingOnly: boolean;
  maxHeadway: number;
  period: TimePeriod;
  selectedAgencies: Set<string>;
  selectedModes: Set<number>;
}) {
  const previousAnalyticsFilters = useRef<{
    maxHeadway: number;
    day: DayType;
    period: TimePeriod;
    modes: string;
    hideSpan: boolean;
    livePollingOnly: boolean;
  } | null>(null);
  const previousAgencyFilter = useRef<{ catalogSize: number; selection: string } | null>(null);
  useEffect(() => {
    const next = {
      maxHeadway,
      day,
      period,
      modes: [...selectedModes].sort((a, b) => a - b).join(','),
      hideSpan,
      livePollingOnly,
    };
    const previous = previousAnalyticsFilters.current;
    previousAnalyticsFilters.current = next;
    if (!previous) return;

    const changes: Array<[string, string]> = [];
    if (previous.maxHeadway !== next.maxHeadway) changes.push(['frequency', String(next.maxHeadway === Infinity ? 'all' : next.maxHeadway)]);
    if (previous.day !== next.day) changes.push(['day', next.day]);
    if (previous.period !== next.period) changes.push(['period', next.period]);
    if (previous.modes !== next.modes) changes.push(['mode', next.modes || 'all']);
    if (previous.hideSpan !== next.hideSpan) changes.push(['irregular_routes', String(next.hideSpan)]);
    if (previous.livePollingOnly !== next.livePollingOnly) changes.push(['live_only', String(next.livePollingOnly)]);
    for (const [filterName, filterValue] of changes) {
      trackEvent('filter_changed', { app: analyticsApp, filter_name: filterName, filter_value: filterValue });
    }

    const agencySelection = [...selectedAgencies].sort().join(',');
    const previousAgency = previousAgencyFilter.current;
    previousAgencyFilter.current = { catalogSize: agencies.length, selection: agencySelection };
    if (previousAgency && previousAgency.catalogSize === agencies.length && previousAgency.selection !== agencySelection) {
      const filterValue = selectedAgencies.size === 0
        ? 'none'
        : selectedAgencies.size === agencies.length
          ? 'all'
          : 'custom';
      trackEvent('filter_changed', { app: analyticsApp, filter_name: 'agencies', filter_value: filterValue });
    }
  }, [agencies.length, analyticsApp, day, hideSpan, livePollingOnly, maxHeadway, period, selectedAgencies, selectedModes]);
}
