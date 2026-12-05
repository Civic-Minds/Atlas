import { useEffect } from 'react';
import { useHistoryMapOverlay } from '../../context/HistoryMapOverlay';
import { useColorMode } from '../../hooks/useColorMode';
import { yearsAvailable } from '../../../shared/historyV2Reader';
import { historyYearRoutes, type HistoryView } from '../../utils/historyYearMap';
import type { useOpenAgency } from './useOpenAgency';
import type { AgencyHistory } from './types';

export function useHistoryMapOverlaySync({ active, openAgencyHistory, openAgencyShapes, selectedRouteShortName, setOverlay, selectedYear, view, membersOf }: {
  active: boolean;
  openAgencyHistory: AgencyHistory | null;
  openAgencyShapes: ReturnType<typeof useOpenAgency>['openAgencyShapes'];
  selectedRouteShortName: string | null;
  setOverlay: ReturnType<typeof useHistoryMapOverlay>['setOverlay'];
  selectedYear: number;
  view: HistoryView;
  membersOf: Map<string, string[]>;
}) {
  // The map draws the selected year's routes (routesForYear: on older data, a route's last number carries into years it
  // didn't change, #1591),
  // coloured by that year's value on History's day (historyYearRoutes; Weekday unless the day picker says otherwise).
  const historyColorMode = useColorMode();
  useEffect(() => {
    if (!active) { setOverlay(null); return; }
    const agency = openAgencyHistory;
    if (!agency) { setOverlay(null); return; }
    const latestYear = yearsAvailable(agency).at(-1);
    const yearRoutes = selectedYear > 0 ? historyYearRoutes(agency, selectedYear, historyColorMode, view, openAgencyShapes, latestYear) : [];
    setOverlay({
      slug: agency.slug,
      slugs: membersOf.get(agency.slug) ?? [agency.slug],
      routeShortName: selectedRouteShortName ?? '',
      agencyCenter: agency.center,
      routeGeometry: yearRoutes.find(r => r.routeShortName === selectedRouteShortName)?.coordinates,
      selectedYear: selectedYear > 0 ? selectedYear : undefined,
      yearRoutes,
      day: view.day,
    });
  }, [active, openAgencyHistory, openAgencyShapes, selectedRouteShortName, setOverlay, selectedYear, historyColorMode, view, membersOf]);
}
