// pickRiderWeek: the week the map reads, moved back to the last full listed week when a listing ends. Split out of serviceDays.ts (CIV-4132).
import type { GtfsCalendar } from '../../types/gtfs.js';
import { type DayName } from '../../shared/rules/days.js';
import { DAY_NAMES, dayNumber, ymdOf } from './days.js';
import { type ServiceDayTableInput } from './types.js';
import { buildServiceDayTable } from './table.js';
import { pickServiceWeek, type ServiceWeek } from './serviceWeek.js';
import { findListingEnd, type ListingEnd, type ListingRoutes } from './listingEnd.js';

export interface RiderWeek {
  week: ServiceWeek;
  /** The anchor the week was picked at: the run's, or the last full listed week's (listingEnd). */
  anchor: string;
  listingEnd: ListingEnd | null;
  /**
   * The picked week as calendar.txt rows (each service flagged on the days it runs that week, over
   * a range around `referenceDate`, with no calendar_dates), so every reader of the calendar
   * (getActiveServiceIds, phase 1, corridors, converging origins) reads exactly this week.
   */
  calendar: GtfsCalendar[];
  referenceDate: string;
}

/** Days either side of the picked week's reference date that its calendar rows cover. */
const RIDER_WEEK_RANGE_DAYS = 14;

/**
 * The week the map reads (stage 4): pickServiceWeek at the anchor, or, when most routes stopped
 * being listed (findListingEnd), in the last full listed week before that end. Input: the feed's
 * own calendar.txt (none for a calendar_dates-only feed, never parseGtfs' synthesized rows) and
 * calendar_dates, after the agency's filters.
 */
export function pickRiderWeek(input: Pick<ServiceDayTableInput, 'calendar' | 'calendarDates' | 'trips' | 'anchor'> & { routes?: ListingRoutes; fileDate?: string | null }): RiderWeek {
  const listingEnd = findListingEnd(input);
  const anchor = listingEnd ? ymdOf(dayNumber(listingEnd.date) - 6) : input.anchor;
  const week = pickServiceWeek(buildServiceDayTable({ calendar: input.calendar, calendarDates: input.calendarDates, trips: input.trips, anchor }));
  const dated = DAY_NAMES.map(day => week.dates[day]).filter((d): d is string => d != null);
  const referenceDate = week.dates.Wednesday ?? dated[Math.floor(dated.length / 2)] ?? anchor;
  const ids = [...new Set(DAY_NAMES.flatMap(day => week.services[day]))].sort();
  const flag = (id: string, day: DayName) => (week.services[day].includes(id) ? '1' : '0');
  const ref = dayNumber(referenceDate);
  const calendar: GtfsCalendar[] = ids.map(id => ({
    service_id: id,
    monday: flag(id, 'Monday'), tuesday: flag(id, 'Tuesday'), wednesday: flag(id, 'Wednesday'), thursday: flag(id, 'Thursday'),
    friday: flag(id, 'Friday'), saturday: flag(id, 'Saturday'), sunday: flag(id, 'Sunday'),
    start_date: ymdOf(ref - RIDER_WEEK_RANGE_DAYS),
    end_date: ymdOf(ref + RIDER_WEEK_RANGE_DAYS),
  }));
  return { week, anchor, listingEnd, calendar, referenceDate };
}
