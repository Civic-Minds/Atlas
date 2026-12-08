/**
 * A row's trips in a period and the hours they run, in the stop card's words ("2 trips from 7–9 PM"). Shared by the route
 * card's kept rows (CIV-3676) and the stop card's rows with no figure in the period (CIV-3966, Ryan 2026-12-04 picked 1).
 */
import type { ShapeProperties, TimePeriod } from './cardTypes';
import { isHourInPeriod, TIME_PERIODS } from './rules/periods';
import { joinList } from './overflowText';
import { totalDepartures } from './combinedService';
import { formatPeriodRangeLong } from './config';
import { stopRunsOnlyText } from './noticeCopy';
import { periodTripRanges } from './periodActiveRanges';
import { readCardAtMapStop } from './routeCardMapStop';

/**
 * The row's own trips in the period, or null where the data has no trips by hour. Counted at the map's stop where the row's
 * stretch is the row's alone (the stretch runs as many trips in the day as the row); on a stretch other rows share, the
 * stretch's count holds their trips too, so the row's own count is used.
 */
function byHourAtMapStop(feature: ShapeProperties): Record<number, number> | undefined {
  const atMap = readCardAtMapStop(feature);
  const ownStretch = atMap.departuresInDay != null && atMap.departuresInDay === feature.departuresInDay;
  return ownStretch ? atMap.departuresByHour : feature.departuresByHour;
}

export function tripsAtMapStop(feature: ShapeProperties, period: TimePeriod): number | null {
  if (period === 'all') return null;
  const byHour = byHourAtMapStop(feature);
  if (!byHour) return null;
  return totalDepartures(Object.entries(byHour).map(([hour, trips]) => (isHourInPeriod(Number(hour), period) ? Number(trips) || 0 : 0)));
}

/**
 * CIV-4437 (#2272): a stop's own trips in a period (stopPeriodEdges: first, last, count) as one run of hours, from its first
 * trip's hour to its last's, for the hour words; the count is the stop's.
 */
function stopHours([first, last]: readonly [number, number, number]): Record<number, number> {
  const out: Record<number, number> = {};
  for (let hour = Math.floor(first / 60); hour <= Math.floor(last / 60); hour++) out[hour] = 1;
  return out;
}

/**
 * What a kept row reads: its trips and the hours they run in, in the stop card's words (CIV-3421, Ryan 2026-11-30: "2 trips
 * from 7-9 but bolded same style as every 29 until 804 etc"), or the card's no-number word where there are none. `atStop`: the
 * row's own trips at the stop card's stop where they differ from the map stop's (CIV-4437).
 */
export function keptRowWords(feature: ShapeProperties, period: TimePeriod, noNumberWord: string, atStop?: readonly [number, number, number]): string {
  const trips = atStop ? atStop[2] : tripsAtMapStop(feature, period);
  const bounds = TIME_PERIODS.find(p => p.key === period);
  if (!trips || !bounds) return noNumberWord;
  const ranges = periodTripRanges([{ departuresByHour: atStop ? stopHours(atStop) : byHourAtMapStop(feature) }], bounds.startHour, bounds.endHour);
  const hours = joinList(ranges.map(([start, end]) => formatPeriodRangeLong(start, end)));
  return hours ? stopRunsOnlyText(hours, trips) : noNumberWord;
}
