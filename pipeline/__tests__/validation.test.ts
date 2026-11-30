import { describe, expect, it } from 'vitest';
import { validateGtfs } from '../validation.js';
import type { GtfsData } from '../../types/gtfs.js';

function minimalValidGtfs(): GtfsData {
  return {
    agencies: [{ agency_name: 'Test Transit', agency_timezone: 'America/Toronto' }],
    routes: [{ route_id: 'R1', route_type: '3', route_short_name: '1' }],
    trips: [{ route_id: 'R1', service_id: 'WK', trip_id: 'T1' }],
    stops: [{ stop_id: 'S1', stop_name: 'Main', stop_lat: '43.0', stop_lon: '-79.0' }],
    stopTimes: [
      { trip_id: 'T1', stop_id: 'S1', stop_sequence: '1', arrival_time: '08:00:00', departure_time: '08:00:00' },
    ],
    calendar: [{
      service_id: 'WK',
      monday: '1', tuesday: '1', wednesday: '1', thursday: '1', friday: '1',
      saturday: '0', sunday: '0',
      start_date: '20240101', end_date: '20241231',
    }],
    calendarDates: [],
    shapes: [],
  };
}

describe('validateGtfs', () => {
  it('reports errors for empty required tables', () => {
    const report = validateGtfs({
      agencies: [],
      routes: [],
      trips: [],
      stops: [],
      stopTimes: [],
      calendar: [],
      calendarDates: [],
      shapes: [],
    }, 'empty');
    expect(report.errors).toBeGreaterThan(0);
    const codes = report.issues.filter(i => i.severity === 'error').map(i => i.code);
    expect(codes).toContain('E001');
    expect(codes).toContain('E002');
    expect(codes).toContain('E003');
    expect(codes).toContain('E004');
    expect(codes).toContain('E005');
  });

  it('accepts a minimal structurally valid feed (shapes missing is warning only)', () => {
    const report = validateGtfs(minimalValidGtfs(), 'ok');
    expect(report.errors).toBe(0);
    expect(report.warnings).toBeGreaterThanOrEqual(1); // W001 missing shapes
  });

  it('flags orphan trips as errors', () => {
    const gtfs = minimalValidGtfs();
    gtfs.trips!.push({ route_id: 'MISSING', service_id: 'WK', trip_id: 'T2' });
    const report = validateGtfs(gtfs, 'orphan');
    expect(report.errors).toBeGreaterThan(0);
    expect(report.issues.some(i => i.code === 'E010')).toBe(true);
  });
});

describe('validateGtfs suspicious-trip warnings (CIV-3304)', () => {
  /** The minimal feed plus Siskiyou-style Route 5: 8 daytime weekday trips and one at 02:42. */
  function siskiyouStyle(): GtfsData {
    const gtfs = minimalValidGtfs();
    gtfs.stops!.push({ stop_id: 'S2', stop_name: 'End', stop_lat: '43.05', stop_lon: '-79.0' });
    const starts = ['10:55', '11:50', '12:45', '13:40', '14:35', '15:30', '16:25', '17:20', '02:42'];
    starts.forEach((start, i) => {
      const trip_id = `R5-${i + 1}`;
      gtfs.trips!.push({ route_id: 'R1', service_id: 'WK', trip_id });
      const [h, m] = start.split(':').map(Number);
      const end = `${String(h).padStart(2, '0')}:${String(m + 15).padStart(2, '0')}:00`;
      gtfs.stopTimes!.push(
        { trip_id, stop_id: 'S1', stop_sequence: '1', arrival_time: `${start}:00`, departure_time: `${start}:00` },
        { trip_id, stop_id: 'S2', stop_sequence: '2', arrival_time: end, departure_time: end },
      );
    });
    return gtfs;
  }

  it('reports the Siskiyou-style trip as a warning with its evidence, and adds no error', () => {
    const before = validateGtfs(minimalValidGtfs(), 'ok');
    const report = validateGtfs(siskiyouStyle(), 'siskiyou-style');
    expect(report.errors).toBe(before.errors);
    const flag = report.issues.find(i => i.code === 'W090');
    expect(flag).toMatchObject({ severity: 'warning', file: 'stop_times.txt', count: 1 });
    expect(flag!.message).toContain('Not confirmed');
    expect(flag!.examples![0]).toContain('trip R5-9 on route R1');
    expect(flag!.examples![0]).toContain('runs 02:42-02:57');
    // Nothing anywhere calls a flag confirmed.
    expect(JSON.stringify(report).toLowerCase()).not.toMatch(/"confirmed"|status.*confirmed/);
  });

  it('adds no suspicious-trip warning to a feed without one', () => {
    const report = validateGtfs(minimalValidGtfs(), 'ok');
    expect(report.issues.filter(i => /^W09[0-3]$/.test(i.code))).toEqual([]);
  });
});
