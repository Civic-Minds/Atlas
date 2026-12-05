/**
 * #2190 (CIV-4200): route_frequency counted "some trips" in a part of the day after the route's last boarding. Caltrain
 * Express weekday (published rows, 2026-12-05): last trips leave at 6:20 and 6:22 PM and reach the end-stop counts at 7:2x,
 * so Evening read "some trips (2), but no regular frequency" beside a last trip of 6:22 PM.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { periodFigure, serviceSpan } from './atlasData/figures';
import type { RouteRows } from './atlasData/routes';
import { departuresInPeriodClockHours } from '../../shared/routeRuns';
import { normalizeRouteFilterFeatures } from '../../shared/routeHeadwayFilter';

const FIXTURE = JSON.parse(readFileSync(join(import.meta.dirname, '../../src/utils/__tests__/fixtures/caltrain-express-weekday.json'), 'utf8'));
normalizeRouteFilterFeatures(FIXTURE.features);
const express = { key: 'Express', name: 'Express', shortName: 'Express', longName: null, mode: 'rail', rows: FIXTURE.features.map((f: { properties: unknown }) => f.properties) } as unknown as RouteRows;

describe('route_frequency counts no trips after the last boarding (#2190)', () => {
  it('Caltrain Express weekday: Evening has no service, matching its last trip', () => {
    expect(serviceSpan(express)?.last).toMatch(/6:22/);
    expect(periodFigure(express, 'evening').shown).toBe('no service');
  });

  it('keeps the trips before the last boarding', () => {
    // Midday's 9 AM hour holds the 8:20 AM trips reaching the end stop at 9:22, inside the day's service (break 9:22 AM–3:46 PM).
    expect(periodFigure(express, 'midday').shown).toMatch(/some trips \(2\)/);
    expect(periodFigure(express, 'pmPeak').shown).not.toBe('no service');
  });

  it('departuresInPeriodClockHours drops hours after the last boarding only', () => {
    const rows = [{ departuresByHour: { '18': 1, '19': 2, '25': 1 } }];
    expect(departuresInPeriodClockHours(rows, 'evening')).toBe(2);
    expect(departuresInPeriodClockHours(rows, 'evening', 18 * 60 + 22)).toBe(0);
    expect(departuresInPeriodClockHours(rows, 'evening', 19 * 60 + 5)).toBe(2);
    expect(departuresInPeriodClockHours(rows, 'pmPeak', 18 * 60 + 22)).toBe(1);
  });
});
