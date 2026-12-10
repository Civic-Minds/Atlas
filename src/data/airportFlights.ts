import flights from './airport-flights.json';
import { AIRPORTS, type AirportDay } from './airportHourly';
import { PUBLIC_TIER_MAXES } from '../../shared/rules/frequency';

/**
 * CIV-5013 (Ryan picked the BTS option, 2026-12-10): each US airport's scheduled domestic flights, from the BTS Reporting
 * Carrier On-Time Performance data for September 2026 (Transit-Atlas/Atlas-Airports, code/flights_bts.py; US government
 * data, cited as the source). Canadian airports have no flight data: the map shows them as transit only.
 */
export interface AirportFlights {
  code: string;
  name: string;
  flightsPerWeek: number;
  /** 0–1: the share of the week's flights that land or leave in an hour with no transit (Atlas-Airports README). */
  noTransitShare: number | null;
  noTransitArrivals: Record<AirportDay, number>;
  noTransitDepartures: Record<AirportDay, number>;
}

export const AIRPORT_FLIGHTS = (flights.airports as AirportFlights[]).filter(a => a.flightsPerWeek > 0);
export const AIRPORT_FLIGHTS_SOURCE = flights.source as { dataset: string; month: string; url: string; retrieved: string };
const BY_CODE = new Map(AIRPORT_FLIGHTS.map(a => [a.code, a]));
export const airportFlights = (code: string): AirportFlights | undefined => BY_CODE.get(code);
/** Airports on the story map with no flight data (Canada, and US airports with no reporting carrier). */
export const TRANSIT_ONLY_AIRPORTS = AIRPORTS.filter(a => !BY_CODE.has(a.code));

/**
 * The share bands the map colours by, best to worst, on Atlas's own frequency colours (CIV-5013): a band's colour is the
 * colour of the frequency tier in the same position, so "few flights with no transit" reads like frequent service.
 */
export const NO_TRANSIT_SHARE_BANDS = [0.05, 0.15, 0.3, 0.5] as const;
export function shareBandHeadway(share: number): number {
  const i = NO_TRANSIT_SHARE_BANDS.findIndex(max => share <= max);
  return i < 0 ? PUBLIC_TIER_MAXES[PUBLIC_TIER_MAXES.length - 1] + 1 : PUBLIC_TIER_MAXES[i];
}
