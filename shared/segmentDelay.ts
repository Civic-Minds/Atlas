/**
 * "Where vehicles lose time" from archived vehicle positions (local Live POC).
 *
 * Lead metric is identity-free: the actual time from stop A to stop B for
 * whichever vehicle passed, compared with the timetable's A->B time for that
 * time band. Short turns, swaps and holds-for-headway don't change it.
 *
 * Positions arrive about once a minute, so the time a vehicle passed a stop
 * is interpolated between the samples either side of it by distance along
 * the route shape.
 */
export * from './segmentProjection.js';
export * from './segmentStats.js';
export * from './segmentHeadways.js';
export * from './segmentHolds.js';
export * from './segmentTripStatus.js';
