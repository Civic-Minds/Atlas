/**
 * CIV-3312 (Ryan, 2026-11-29, picked 1 on CIV-3311): the weekly feed-accuracy list. Which of MobilityData's GTFS
 * Validator notices it lists, and which Atlas trip warnings they repeat. Step 0 (logged on CIV-3312): the validator
 * flagged real Siskiyou fast-travel trips and missed the TTC 504 and Metro Transit 17 line errors, so only these
 * codes reach the list; the full report is noise (TTC alone: 167,261 missing_timepoint_value).
 */

/** MobilityData's validator release the weekly job runs, and the SHA-256 of its CLI jar (checked before it runs). */
export const GTFS_VALIDATOR_VERSION = '8.0.1';
export const GTFS_VALIDATOR_JAR_SHA256 = '19293ddd9b6f954f216d4f12054bd8a3232921751c4484339e339764a91000e2';

/** The validator notices the weekly list shows, per agency. */
export const VALIDATOR_LIST_CODES: readonly string[] = [
  'fast_travel_between_consecutive_stops',
  'fast_travel_between_far_stops',
  'stop_time_with_arrival_before_previous_departure_time',
];

/** Atlas's trip warnings (pipeline/tripFlags.ts) that repeat a validator notice for the same trip: shown once, as the validator's. */
export const TRIP_WARNINGS_THE_VALIDATOR_REPEATS: Readonly<Record<string, readonly string[]>> = {
  W091: ['fast_travel_between_consecutive_stops', 'fast_travel_between_far_stops'],
  W093: ['stop_time_with_arrival_before_previous_departure_time'],
};

/** A feed counts as changed for the validator run when its timetable changed within this many days. */
export const FEED_ACCURACY_CHANGED_DAYS = 7;
/** Example trips listed per notice or warning. */
export const FEED_ACCURACY_EXAMPLES = 3;
