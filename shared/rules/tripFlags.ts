/**
 * Thresholds for the suspicious-trip flags (CIV-3299): checks that point a person at a GTFS trip worth comparing with
 * the agency's published timetable, like Siskiyou STAGE Route 5's 2:42 PM trip coded 02:42 (CIV-3279, CIV-3285).
 * A flag is never an error and never "confirmed": only the agency's own timetable or notice can confirm a problem.
 *
 * Every value here is an initial guess, not a rule Ryan has set (CIV-3299: "Thresholds and windows are an initial
 * proposal and stay tunable constants"). Change them here only; the checks read nothing else.
 * Imports nothing, so the pipeline, scripts and tests can all read it.
 */
export const TRIP_FLAG_RULES = {
  /**
   * CIV-3300: a trip isolated from the rest of its own route's trips on the same day type, with a big empty gap both
   * before and after it. Ryan, 2026-11-29: "Yes if there were hourly buses all night then it's a different story but
   * this is clearly different." Siskiyou Route 5: 8 weekday trips 10:55 AM to 6:17 PM, and one at 2:42 AM.
   */
  timeOfDay: {
    /** The gap on both sides of the trip, in minutes, before it counts as isolated. */
    isolationGapMinutes: 5 * 60,
    /** ...and that gap must also be at least this many times the route's usual spacing (its median gap between trips). */
    spacingMultiple: 3,
    /** The route needs at least this many other trips that day type to compare with; a 2-trip route is never flagged. */
    minOtherTrips: 4,
  },
} as const;

export type TripFlagRules = typeof TRIP_FLAG_RULES;
