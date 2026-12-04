import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { joinLiveFeed } from './liveJoin.js';

/** A decoded positions feed (gtfs-realtime-bindings toObject: unset fields are absent). */
function positionsFeed(vehicles: Array<Record<string, unknown>>) {
  return {
    header: { timestamp: 1_000 },
    entity: vehicles.map((v, i) => ({ id: String(i), vehicle: v })),
  };
}

const known = (routeId: string) => (routeId === '7' ? '7' : undefined);

describe('joinLiveFeed: speed, current stop and stop sequence (CIV-4070)', () => {
  it('keeps speed, stop_id and stop_sequence when the feed sends them', () => {
    const { records } = joinLiveFeed(
      positionsFeed([{
        trip: { tripId: 't1', routeId: '7', directionId: 0 },
        vehicle: { id: 'v1', label: '1001' },
        position: { latitude: 43.6, longitude: -79.4, bearing: 90, speed: 4.5 },
        stopId: '1234',
        currentStopSequence: 12,
        currentStatus: 'STOPPED_AT',
        timestamp: 995,
      }]),
      null,
      known,
      1_000,
    );
    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({ spd: 4.5, stopId: '1234', stopSequence: 12, currentStatus: 'STOPPED_AT' });
  });

  it('keeps a speed of 0 (a stopped bus), not just non-zero speeds', () => {
    const { records } = joinLiveFeed(
      positionsFeed([{ trip: { tripId: 't1', routeId: '7' }, position: { latitude: 43.6, longitude: -79.4, speed: 0 } }]),
      null,
      known,
      1_000,
    );
    expect(records[0].spd).toBe(0);
  });

  it('leaves the three fields out, and still records the vehicle, when the feed sends none of them', () => {
    const { records } = joinLiveFeed(
      positionsFeed([{ trip: { tripId: 't1', routeId: '7' }, vehicle: { id: 'v1' }, position: { latitude: 43.6, longitude: -79.4 } }]),
      null,
      known,
      1_000,
    );
    expect(records).toHaveLength(1);
    expect(records[0]).not.toHaveProperty('spd');
    expect(records[0]).not.toHaveProperty('stopId');
    expect(records[0]).not.toHaveProperty('stopSequence');
    expect(records[0]).toMatchObject({ id: 'v1', lat: 43.6, lon: -79.4 });
  });

  it('drops junk values (null, empty, non-numeric) instead of storing them', () => {
    const { records } = joinLiveFeed(
      positionsFeed([{
        trip: { tripId: 't1', routeId: '7' },
        position: { latitude: 43.6, longitude: -79.4, speed: null },
        stopId: '',
        currentStopSequence: 'abc',
      }]),
      null,
      known,
      1_000,
    );
    expect(records[0]).not.toHaveProperty('spd');
    expect(records[0]).not.toHaveProperty('stopId');
    expect(records[0]).not.toHaveProperty('stopSequence');
  });

  it('adds little to a stored snapshot (storage cost per slot, gzip as the recorder writes it)', () => {
    const vehicles = Array.from({ length: 800 }, (_, i) => ({
      trip: { tripId: `t${i}`, routeId: '7', directionId: i % 2 },
      vehicle: { id: `v${i}`, label: `${1000 + i}` },
      position: { latitude: 43.6 + i * 1e-4, longitude: -79.4 - i * 1e-4, bearing: (i * 7) % 360, speed: (i % 15) + 0.25 },
      stopId: `${10_000 + i}`,
      currentStopSequence: i % 40,
      currentStatus: 'IN_TRANSIT_TO',
      timestamp: 990,
    }));
    const strip = (v: Record<string, any>) => {
      const { stopId: _s, currentStopSequence: _q, ...rest } = v;
      const { speed: _p, ...position } = rest.position;
      return { ...rest, position };
    };
    const withFields = joinLiveFeed(positionsFeed(vehicles), null, known, 1_000).records;
    const without = joinLiveFeed(positionsFeed(vehicles.map(strip)), null, known, 1_000).records;
    const size = (records: unknown) => gzipSync(JSON.stringify({ records })).length;
    const perVehicle = (size(withFields) - size(without)) / vehicles.length;
    console.log(`CIV-4070 slot cost, 800 vehicles: ${size(without)} B -> ${size(withFields)} B gzip (+${perVehicle.toFixed(1)} B per vehicle)`);
    // The cost is per vehicle, not a share of the slot: positions-only records with a distinct stop per vehicle are the
    // worst case (about 7 B gzip each); trip-update slots are larger, so the share there is smaller.
    expect(perVehicle).toBeLessThan(10);
  });
});
