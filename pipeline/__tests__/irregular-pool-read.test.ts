import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import JSZip from 'jszip';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { processGtfsBuffer } from '../process-core';

// CIV-3928 (#2144): an irregular or span row reads the per-stop pool read-only at its own stops. NJT 40 weekday toward
// North Arlington: the NORTH ARLINGTON row is irregular, so it read only its drawn shape at each stop (2 AM trips at 2240,
// no figure, coverage 90), though the same headsign's shapes that start at 2240 or join mid-route run there too.
// Fixture: NJT bus (mdb-508), route 40 direction 1 on Wednesday 2026-12-09 only.
async function fixtureZip(name: string): Promise<Buffer> {
  const dir = resolve(__dirname, 'fixtures', name);
  const zip = new JSZip();
  for (const file of readdirSync(dir)) zip.file(file, readFileSync(resolve(dir, file)));
  return zip.generateAsync({ type: 'nodebuffer' });
}

const FIXTURE_TIMEOUT_MS = 60_000;

describe('irregular rows read the stop pool read-only (CIV-3928)', () => {
  let rows: any[] = [];
  beforeAll(async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-09T12:00:00') });
    const result = await processGtfsBuffer(await fixtureZip('njt-40-irregular-pool'), undefined, { slug: 'njt' });
    rows = JSON.parse(result.geojson).features.map((f: any) => f.properties)
      .filter((p: any) => p.stopId == null && p.routeShortName === '40' && p.day === 'Weekday' && p.directionId === 1);
  }, FIXTURE_TIMEOUT_MS);
  afterAll(() => { vi.useRealTimers(); });

  it('NORTH ARLINGTON at 2240 reads every trip that boards there: AM every 35 from 6 trips, not its own 2', () => {
    const row = rows.find((p: any) => p.headsign === 'NORTH ARLINGTON');
    expect(row.serviceClass).toBe('irregular');
    expect(row.stopPeriodHeadways['2240'].amPeak).toBe(35);
    expect(row.stopPeriodCoverageHeadways['2240'].amPeak).toBe(52);
  });

  it('NORTH ARLINGTON reads only its own destination\'s buses: TYLER & MARSH trips never join (CIV-918)', () => {
    const row = rows.find((p: any) => p.headsign === 'NORTH ARLINGTON');
    // Pooled with every pattern, the afternoon read 57 (a TYLER & MARSH bus at 3:32 PM, then none until 4:29) and midday 60.
    expect(row.stopPeriodHeadways['2240'].pmPeak).toBe(36);
    expect(row.stopPeriodHeadways['2240'].midday).toBeUndefined();
    expect(row.stopPeriodCoverageHeadways['2240'].midday).toBe(286);
  });

  it('NORTH ARLINGTON\'s row figures stay on its own trips: only its stop values read the pool', () => {
    const row = rows.find((p: any) => p.headsign === 'NORTH ARLINGTON');
    // The pooled stop lists ran to the evening, which once gave the row an evening value (every 47) it does not run.
    expect(row.headwayByPeriod).toEqual({ amPeak: 37, midday: 40, pmPeak: 41, evening: null, late: null, overnight: null });
    expect(row.noOwnServiceByPeriod ?? null).toBeNull();
    expect(row.headwayByHour['9']).toBeNull();
    expect(row.departuresInDay).toBe(14);
    expect(row.periodCoverageHeadway.amPeak).toBe(52);
  });

  it('the regular TYLER & MARSH row keeps its own stop values: the irregular row\'s trips never join what it reads', () => {
    const row = rows.find((p: any) => p.headsign === 'N ARLINGTON TYLER & MARSH');
    expect(row.serviceClass).toBe('regular');
    expect(row.stopPeriodHeadways['2240']).toEqual({ midday: 61, pmPeak: 73, evening: 50 });
    expect(row.stopPeriodCoverageHeadways['2240'].midday).toBe(94);
  });
});
