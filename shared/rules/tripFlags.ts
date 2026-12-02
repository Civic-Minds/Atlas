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
  /**
   * CIV-3301: implausible speed between two timed stops of a trip, measured in a straight line (so a real route is
   * longer, which makes "too fast" cautious and "too slow" generous). Stops that share a time are one timing point.
   */
  speed: {
    /** Too fast for a bus, streetcar, subway or ferry, in km/h, even allowing one extra minute for rounded times. */
    tooFastKmh: 130,
    /** Too fast for intercity and commuter rail (GTFS route_type 2 and 100-199), in km/h. */
    tooFastKmhRail: 320,
    /** The minutes added before judging "too fast": feeds round times to the minute. */
    roundingMinutes: 1,
    /** Too slow, in km/h, over a stop-to-stop leg that takes at least `tooSlowMinMinutes`. A layover at one stop is never a leg. */
    tooSlowKmh: 2,
    tooSlowMinMinutes: 60,
  },
  /**
   * CIV-3532 follow-up (Ryan, 2026-11-30, picked "1": a check for "stop far from its agency's area"): a stop a trip uses
   * that sits far outside the area the agency's own stops cover, the wider version of Brownsville's stops at 0,0 (#2042).
   * "Far" comes from the agency's stops, not a radius per agency: the distance from the centre of its stops (median
   * latitude and longitude) within which `spreadShare` of them lie, times `spreadMultiple`, and never under `minKm`.
   */
  farStop: {
    /** The share of the agency's stops whose distance from the centre sets its usual reach. */
    spreadShare: 0.9,
    /** A stop is far beyond this many times that reach... */
    spreadMultiple: 4,
    /**
     * ...and at least this many km from the centre (a compact city's edge stops are never flagged). CIV-3532 tuning
     * (2026-12-01, 572 local feeds): the longest real service sits 234 km out (RABA to Sacramento Valley Station); every
     * feed error found sits over 10,000 km out (Brownsville's 0,0 placeholders and TL-822's lost minus sign). At 50 the
     * check flagged 159 stops in 32 feeds, nearly all real commuter and intercity service; at 300 only the errors are left.
     */
    minKm: 300,
    /** Fewer stops in use than this and there is no usual area to judge a stop against. */
    minStops: 3,
  },
} as const;

export type TripFlagRules = typeof TRIP_FLAG_RULES;
