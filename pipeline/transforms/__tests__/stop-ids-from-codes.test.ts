import { describe, expect, it } from 'vitest';
import type { GtfsData } from '../../../types/gtfs.js';
import { stopIdsFromCodes } from '../stop-ids-from-codes.js';

const stop = (stop_id: string, stop_code?: string, parent_station?: string) =>
  ({ stop_id, stop_code, stop_name: stop_id, stop_lat: '38.9', stop_lon: '-77.0', parent_station });
const gtfs = (stops: ReturnType<typeof stop>[], stopIds: string[]) =>
  ({ stops, stopTimes: stopIds.map((stop_id, i) => ({ trip_id: 't', stop_id, stop_sequence: String(i), arrival_time: '', departure_time: '' })) }) as unknown as GtfsData;

describe('stopIdsFromCodes (CIV-3976)', () => {
  it('keys WMATA-style stops on their code, in stops and stop times', () => {
    const out = stopIdsFromCodes(gtfs([stop('89', '3000087'), stop('90', '3000088')], ['89', '90', '89']));
    expect(out.rekeyed).toBe(2);
    expect(out.gtfs.stops.map(s => s.stop_id)).toEqual(['3000087', '3000088']);
    expect(out.gtfs.stopTimes.map(s => s.stop_id)).toEqual(['3000087', '3000088', '3000087']);
  });

  it('gives the same ids once the feed itself has switched (no change)', () => {
    const before = stopIdsFromCodes(gtfs([stop('89', '3000087')], ['89'])).gtfs;
    const after = gtfs([stop('3000087', '3000087')], ['3000087']);
    const out = stopIdsFromCodes(after);
    expect(out.rekeyed).toBe(0);
    expect(out.gtfs).toBe(after);
    expect(out.gtfs.stops[0].stop_id).toBe(before.stops[0].stop_id);
  });

  it('keeps the feed id when a stop has no code, a shared code, or a code that is another stop\'s id', () => {
    const out = stopIdsFromCodes(gtfs(
      [stop('1'), stop('2', 'A'), stop('3', 'A'), stop('4', '5'), stop('5', '9')],
      ['1', '2', '3', '4', '5'],
    ));
    expect(out.gtfs.stops.map(s => s.stop_id)).toEqual(['1', '2', '3', '4', '9']);
    expect(out.rekeyed).toBe(1);
    expect(out.kept).toBe(3);
  });

  it('follows a renamed parent station', () => {
    const out = stopIdsFromCodes(gtfs([stop('P', 'P1'), stop('c', undefined, 'P')], ['c']));
    expect(out.gtfs.stops[1].parent_station).toBe('P1');
  });
});
