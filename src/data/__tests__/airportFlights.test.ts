import { describe, expect, it } from 'vitest';
import { AIRPORT_FLIGHTS, AIRPORT_FLIGHTS_SOURCE, airportFlights, NO_TRANSIT_SHARE_BANDS, shareBandHeadway, TRANSIT_ONLY_AIRPORTS } from '../airportFlights';
import { AIRPORTS } from '../airportHourly';
import { PUBLIC_TIER_MAXES } from '../../../shared/rules/frequency';

// CIV-5013: the flights map's data (BTS On-Time Performance, September 2026, from Transit-Atlas/Atlas-Airports).
describe('airport flights (CIV-5013)', () => {
  it('covers the story’s US airports with flights; the rest show transit only', () => {
    expect(AIRPORT_FLIGHTS_SOURCE.month).toBe('2026-09');
    expect(AIRPORT_FLIGHTS.length + TRANSIT_ONLY_AIRPORTS.length).toBe(AIRPORTS.length);
    expect(AIRPORT_FLIGHTS.every(a => AIRPORTS.some(s => s.code === a.code && s.country === 'US'))).toBe(true);
    expect(TRANSIT_ONLY_AIRPORTS.filter(a => a.country === 'CA').length).toBeGreaterThan(0);
  });
  it('O’Hare matches the hand count (about 1,070 arrivals a weekday) and has transit every hour', () => {
    const ord = airportFlights('ORD')!;
    expect(ord.flightsPerWeek).toBeGreaterThan(14000);
    expect(ord.noTransitShare).toBe(0);
  });
  it('colours each share band like the frequency tier in the same place', () => {
    expect(NO_TRANSIT_SHARE_BANDS.map(shareBandHeadway)).toEqual(PUBLIC_TIER_MAXES.slice(0, NO_TRANSIT_SHARE_BANDS.length));
    expect(shareBandHeadway(0)).toBe(PUBLIC_TIER_MAXES[0]);
    expect(shareBandHeadway(0.9)).toBeGreaterThan(PUBLIC_TIER_MAXES[PUBLIC_TIER_MAXES.length - 1]);
  });
});
