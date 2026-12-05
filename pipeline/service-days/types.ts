// The service-day table types: one row per real date, the table, and its builder input. Split out of serviceDays.ts (CIV-4132).
import type { GtfsCalendar, GtfsCalendarDate } from '../../types/gtfs.js';
import { type DayName } from '../../shared/rules/days.js';

export interface ServiceDay {
  date: string;
  day: DayName;
  /** Every service_id that runs this date, sorted (including any with no trips). */
  services: string[];
  /** Trips per route, `route:n` sorted by route, comma-joined. Empty when nothing with trips runs. */
  signature: string;
}

export interface ServiceDayTable {
  anchor: string;
  /** First and last date any service with trips can run, from the calendar rows (null: none). */
  span: { start: string; end: string } | null;
  /** Dates the table covers (null: no service anywhere). */
  window: { start: string; end: string } | null;
  /**
   * How the window was placed: around the anchor; around the anchor but starting earlier because
   * the feed ends inside the 8 weeks (so it still holds up to 8 weeks of service); the feed's last
   * 8 weeks with service (nothing runs from the anchor on, an archived zip); the first 8 weeks of
   * service after a gap (nothing runs in the 8 weeks from the anchor, but service resumes later);
   * or empty.
   */
  source: 'anchor' | 'anchor-feed-end' | 'last-weeks' | 'first-weeks' | 'empty';
  /** One row per date in the window, in date order. */
  days: ServiceDay[];
  /**
   * Dates from HISTORY_DAYS_BEFORE before the anchor up to the window's start, for a window placed
   * around the anchor (source 'anchor', or 'anchor-feed-end': CIV-3801, TARC's window from Nov 15 to its Jan 9 end
   * left too few clean fall weeks before a winter break swapped in by calendar_dates for the split to see it start).
   * Read by the period split and pickServiceWeek's one-off check.
   */
  history?: ServiceDay[];
  /**
   * #2093: the calendar.txt rows that carry trips and run on some weekday, as day-number ranges. pickServiceWeek keeps
   * its vote to the weeks whose rows are the anchor week's own (anchorBlockWeeks).
   */
  ranges?: Array<{ id: string; start: number; end: number; flags: boolean[] }>;
}

export interface ServiceDayTableInput {
  calendar: readonly GtfsCalendar[];
  calendarDates: readonly GtfsCalendarDate[];
  trips: ReadonlyArray<{ service_id: string; route_id: string }>;
  /** YYYYMMDD, normally serviceAnchor(). */
  anchor: string;
  daysBefore?: number;
  weeksAfter?: number;
}
