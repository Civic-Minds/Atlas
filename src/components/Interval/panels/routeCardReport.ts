import { isoDate } from '../../../../shared/dateText';
import { formatPeriodRangeLong, TIME_PERIODS } from '../../../../shared/config';
import { earliestFeedExpiry } from '../../../../shared/feedAvailability';
import { MAP_KEY_NIGHT } from '../../../../shared/noticeCopy';
import { reportDetails, REPORT_DETAIL_LABELS } from '../../../utils/reportIssue';
import type { Agency } from '../../../App';
import type { CurrentRouteData } from './RouteCardHeadway';

/** The route card's issue report: the button's title and the details text it carries. */
export function routeCardReport(args: {
  currentRoute: CurrentRouteData;
  routeAgency: Agency | undefined;
  agencySlug: string | undefined;
  agencyDisplayName: string;
  routeTitle: string;
  nightView: boolean;
  selectedPeriod: (typeof TIME_PERIODS)[number] | undefined;
  reportServiceLines: string[];
}) {
  const { currentRoute, routeAgency, agencySlug, agencyDisplayName, routeTitle, nightView, selectedPeriod, reportServiceLines } = args;
  // CIV-1279: the map has no All day. The Night mode reads the card on 'all', so its report names the Night mode instead.
  const reportPeriod = nightView
    ? MAP_KEY_NIGHT
    : selectedPeriod && `${selectedPeriod.label} (${formatPeriodRangeLong(selectedPeriod.startHour, selectedPeriod.endHour)})`;
  const details = reportDetails([
    [REPORT_DETAIL_LABELS.agency, routeAgency?.name ?? agencySlug ?? 'Unknown'],
    ['Route', `${routeTitle || 'Unknown'} (short name: ${currentRoute.routeShortName ?? 'none'}; long name: ${currentRoute.routeLongName ?? 'none'})`],
    ...(reportPeriod ? [['Period', reportPeriod] as const] : []),
    [REPORT_DETAIL_LABELS.scheduleAdded, isoDate(routeAgency?.lastRefreshedAt) ?? 'unknown'],
    [REPORT_DETAIL_LABELS.scheduleCoversUntil, (routeAgency && isoDate(earliestFeedExpiry(routeAgency))) ?? 'unknown'],
    '**Displayed service:**',
    ...(reportServiceLines.length > 0 ? reportServiceLines : ['- No displayed service rows']),
  ]);
  return { title: `${routeAgency?.name ?? agencyDisplayName} ${routeTitle || 'Unknown route'}`, details };
}
