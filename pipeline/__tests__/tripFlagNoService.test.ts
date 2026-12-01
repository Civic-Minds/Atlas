/**
 * CIV-3532 follow-up: trips whose service never runs are left out of the suspicious-trip flags. MBTA publishes
 * "canonical" pattern trips (and shuttle "-sample" trips) timed from 00:00 on a service with no days and no added dates;
 * the large-feed scan raised 89 speed flags on them and none on real service.
 */
import { describe, expect, it } from 'vitest';
import { flagSuspiciousTrips, servicesWithoutRunningDates } from '../tripFlags';
import type { GtfsCalendar, GtfsCalendarDate } from '../../types/gtfs';
import { lineStops, syntheticFeed } from './tripFlagFixtures';

const days = (on: '0' | '1', service_id: string): GtfsCalendar => ({
  service_id, monday: on, tuesday: on, wednesday: on, thursday: on, friday: on, saturday: on, sunday: on, start_date: '20261002', end_date: '20261212',
});

// MBTA's CapeFlyer canonical trip as published: South Station 00:00, Braintree 00:01, 16.4 km apart.
function capeFlyer(serviceId: string) {
  const feed = syntheticFeed([['canonical-CapeFlyer-C1-0', 'CapeFlyer', [['place-sstat', '00:00:00'], ['place-brntn', '00:01:00']]]], lineStops(['place-sstat', 'place-brntn'], 16.4), '2');
  return { ...feed, trips: feed.trips.map(t => ({ ...t, service_id: serviceId })) };
}

describe('trips with no running dates (CIV-3532 follow-up)', () => {
  it("leaves MBTA's canonical template trip out: its service has no days and no added dates", () => {
    const feed = { ...capeFlyer('canonical'), calendar: [days('0', 'canonical')], calendarDates: [] as GtfsCalendarDate[] };
    expect(servicesWithoutRunningDates(feed)).toEqual(new Set(['canonical']));
    expect(flagSuspiciousTrips(feed)).toEqual([]);
  });

  it('still flags the same trip on a service that runs, and says which rule fired', () => {
    const feed = { ...capeFlyer('WK'), calendar: [days('1', 'WK')], calendarDates: [] as GtfsCalendarDate[] };
    expect(flagSuspiciousTrips(feed).map(f => [f.rule, f.tripId])).toEqual([['speed-too-fast', 'canonical-CapeFlyer-C1-0']]);
  });

  it('a service that runs only on added dates (calendar_dates.txt alone) still counts as running', () => {
    const feed = { ...capeFlyer('EXTRA'), calendar: [] as GtfsCalendar[], calendarDates: [{ service_id: 'EXTRA', date: '20261205', exception_type: '1' }] };
    expect(servicesWithoutRunningDates(feed).size).toBe(0);
    expect(flagSuspiciousTrips(feed)).toHaveLength(1);
  });

  it('without the calendar every trip is checked, as before', () => {
    expect(flagSuspiciousTrips(capeFlyer('canonical'))).toHaveLength(1);
  });
});
